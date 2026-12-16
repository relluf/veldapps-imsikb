define(function(require) {
	const Xml = require("veldapps-xml/index");
	const catalog = require("../urns");
	const Document = require("./Document");
	const read = (row, field) => Xml.textOf(row && row[field]).trim();
	const keyOf = (table, field, code) => JSON.stringify([table, field, code]);

	// Confirmed against the archived TI labels and active SIKB labels, or the
	// Veldoffice SIKB135 export mapping for the same TI ID and description.
	const verifiedParameters = [
		4, 26, 32, 35, 44, 47, 54, 299, 301, 310, 333, 342, 345, 346, 351, 353, 391, 401, 441,
		476, 508, 518, 520, 527, 607, 692, 728, 746, 775, 882, 971, 1097, 1116, 1118, 1243, 1246,
		1259, 1262, 1267, 1270, 1273, 1319, 1352, 1365, 1372, 1374, 1376, 1377, 1380, 1381, 1382,
		1398, 1476, 1496, 1508, 1536, 1564, 1568, 1595, 1598, 1642, 1654, 1686, 1693, 2719, 3895,
		3931, 3932, 4437, 4438, 4439, 4440, 4441, 4442, 4443, 4445, 4446, 4448, 4449, 4450, 4451,
		5517, 5518, 5577, 5735, 5736, 5744, 5830, 5831, 5935, 5937, 5996, 5998, 6001, 6039, 6040
	];
	const parameterIds = Object.fromEntries(verifiedParameters.map(id => [id, id]));
	parameterIds[1207] = 1200; // C10–C40 mineral oil in Veldoffice's SIKB135 export.

	// The TI codes in these entries have been compared with the field-specific TI
	// documentation and the SIKB domain. Numeric equality alone is a candidate.
	const rules = {
		"tblProjects.PrTypeCode": ["imsikb0101", "OnderzoekType", { AA: 15 }, true],
		"tblMeasurementPoints.MpTypeCode": ["immetingen", "MeetObjectSoort", { B: 1, P: 6 }, true],
		"tblMeasurementPoints.MpGroundLevelTypeCode": ["imsikb0101", "MaaiveldType", { BE: 5 }, true],
		"tblLayers.Bodemsoort": ["immetingen", "Bodemsoort", {
			ZS1: 1, ZS2: 2, ZS3: 3, ZS4: 4, ZK: 5,
			KS1: 6, KS2: 7, KS3: 8, KS4: 9, KZ1: 10, KZ2: 11, KZ3: 12
		}, true],
		"tblLayers.LaMedianCode": ["immetingen", "BodemsoortMediaan", null, true],
		"tblLayers.LaMedianCode (zand)": ["immetingen", "BodemsoortMediaan", { 1: 3, 2: 4, 3: 5, 4: 9, 5: 8, 6: 7 }, true],
		"tblLayers.LaColourMainCode": ["immetingen", "Kleur", { WI: 1, GR: 2, ZW: 3, RO: 4, OR: 5, GE: 6, GN: 7, BL: 8, PA: 9, BR: 10, BE: 12, CR: 13, KL: 14, OL: 15 }, true],
		"tblLayers.LaColourSubCode": ["immetingen", "Kleur", { WI: 1, GR: 2, ZW: 3, RO: 4, OR: 5, GE: 6, GN: 7, BL: 8, PA: 9, BR: 10, BE: 12, CR: 13, KL: 14, OL: 15 }, true],
		"tblLayers.LaColourShadeCode": ["immetingen", "Kleursterkte", { NE: 3, DR: 4 }, true],
		"tblLayers.LaSc1TypeCode": ["immetingen", "BodemlaagBodemkenmerken", { HO: 5 }],
		"tblLayers.LaSc1GradationCode": ["immetingen", "BodemlaagBodemkenmerkenGradatie", { 7: 9 }],
		"tblLayers.LaDrillingSystemTypeCode": ["immetingen", "Bemonsteringsapparaat", { ED: 1, ZU: 41 }],
		"tblWaterSamples.WsMatrixCode": ["immetingen", "Compartiment", { GW: 2 }, true],
		"tblBottles.BoPackingTypeCode": ["immetingen", "MonsterVerpakking", { FL: 1, BF: 1 }, true],
		"tblJars.JrPackingTypeCode": ["immetingen", "MonsterVerpakking", { PO: 2 }, true],
		"tblJars.JrMatrixCode": ["immetingen", "Compartiment", { GR: 1 }, true],
		"tblAnalysisSamples.AnMatrix": ["immetingen", "Compartiment", { 1: 1 }, true],
		"tblAnalysisResults.AsComponentCode": ["immetingen", "Parameter", parameterIds, true],
		"tblAnalysisResults.AsUnitCode": ["immetingen", "Eenheid", {
			1: 1, 2: 1, 13: 131, 14: 14, 59: 58, 60: 60, 64: 64, 79: 79, 119: 119
		}, true],
		"tblAnalysisResults.AsConditionCode": ["immetingen", "Hoedanigheid", { 1: 1, 2: 2, 8: 8, 9: 9 }, true],
		"tblAnalysisResults.AsMethodCode": ["immetingen", "Waardebepalingsmethode", null, true]
	};
	const excludedFields = new Set(["PrCode", "PrLocZipPostalCode", "LcZipCode", "MpDrillingMasterCode", "WsSampleTakerCode", "AppCode"]);
	const codedFields = new Set(["AnMatrix", "ObObservationType", "ObMeasurementUnit", "AsMeasureReference", "AsStandardisedReference", "SubFrameworkId", "SymbolId"]);
	const writtenTables = new Set([
		"tblProjects", "tblMeasurementPoints", "tblLayers", "tblMetaData", "tblFilterTubes",
		"tblJars", "tblWaterSamples", "tblBottles", "tblAnalysisSamples", "tblSampleParts", "tblAnalysisResults"
	]);
	const relationRules = [
		["tblMeasurementPoints", ["PrID"], [["tblProjects", "PrID"]]],
		["tblLayers", ["MpID"], [["tblMeasurementPoints", "MpID"]]],
		["tblFilterTubes", ["MpID"], [["tblMeasurementPoints", "MpID"]]],
		["tblFinishings", ["MpID"], [["tblMeasurementPoints", "MpID"]]],
		["tblJars", ["MpID"], [["tblMeasurementPoints", "MpID"]]],
		["tblWaterSamples", ["FtID", "MpID"], [["tblFilterTubes", "FtID"], ["tblMeasurementPoints", "MpID"]]],
		["tblBottles", ["WsID"], [["tblWaterSamples", "WsID"]]],
		["tblWaterSampleMeasurements", ["WsID"], [["tblWaterSamples", "WsID"]]],
		["tblObservation", ["WsID"], [["tblWaterSamples", "WsID"]]],
		["tblSampleParts", ["AnID"], [["tblAnalysisSamples", "AnID"]]],
		["tblSampleParts", ["JrID"], [["tblJars", "JrID"]]],
		["tblAnalysisResults", ["AnID", "WsID"], [["tblAnalysisSamples", "AnID"], ["tblWaterSamples", "WsID"]]],
		["tblAssessmentResults", ["AsGuid"], [["tblAnalysisResults", "AsGuid"]]],
		["tblAssessmentProperties", ["AnGuid", "WsGuid"], [["tblAnalysisSamples", "AnGuid"], ["tblWaterSamples", "WsGuid"]]]
	];
	const rowIds = {
		tblProjects: "PrID", tblMeasurementPoints: "MpID", tblLayers: "LaID", tblFilterTubes: "FtID",
		tblFinishings: "FiID", tblJars: "JrID", tblWaterSamples: "WsID", tblBottles: "BoID",
		tblWaterSampleMeasurements: "WmID", tblObservation: "ObID", tblAnalysisSamples: "AnID",
		tblAnalysisResults: "AsID", tblAssessmentResults: "AssessmentResultId",
		tblAssessmentProperties: "AssessmentPropertyId"
	};

	function soilOf(row) {
		const soil = read(row, "LaSoilTypeCode");
		const structural = [1, 2, 3].map(i => {
			const type = read(row, "LaAd" + i + "TypeCode");
			const grade = read(row, "LaAd" + i + "GradationCode");
			return /^[SKZG]$/.test(type) ? type + grade : "";
		}).filter(Boolean);
		if(!soil) return "";
		if(structural.length === 1) {
			return soil + (/^ZK[1-4]$/.test(soil + structural[0]) ? "K" : structural[0]);
		}
		return [soil].concat(structural).join("+");
	}

	function medianFieldOf(row) {
		return read(row, "LaSoilTypeCode") === "Z" ? "LaMedianCode (zand)" : "LaMedianCode";
	}

	function domainFor(rule) {
		return rule && catalog[rule[0]][rule[1].toLowerCase()] || {};
	}

	function describe(table, field, code, count, choices) {
		const key = keyOf(table, field, code);
		const rule = rules[table + "." + field];
		const domain = domainFor(rule);
		const known = rule && rule[2] && Object.prototype.hasOwnProperty.call(rule[2], code) ? rule[2][code] : "";
		const unknownMethod = field === "AsMethodCode" && code === "-1";
		const explicit = !unknownMethod && Object.prototype.hasOwnProperty.call(choices, key);
		const direct = /^[0-9]+$/.test(code) && domain[code];
		const selected = explicit ? choices[key] : known;
		const item = /^[0-9]+$/.test(String(selected)) && domain[selected];
		const active = row => row && row["@_status"] !== "Vervallen" && !row.IsDeleted && !row.TimestampInactive;
		const status = active(item) ? (explicit ? "chosen" : "mapped") :
			item || direct ? (active(item || direct) ? "candidate" : "expired") :
			rule ? "unresolved" : "unclassified";
		return {
			key: key, table: table, field: field, code: code, count: count,
			domain: !unknownMethod && rule && rule[1] || "", inPreview: Boolean(rule && rule[3]),
			selectedId: active(item) ? String(selected) : "",
			candidateId: direct && String(direct.ID) || "",
			label: (item || direct || {}).Omschrijving || "",
			status: status,
			urn: active(item) ? ["urn", rule[0], rule[1], "id", selected].join(":") : ""
		};
	}

	function optionsFor(mapping) {
		if(!mapping.domain) return [];
		const rule = rules[mapping.table + "." + mapping.field];
		return Object.values(domainFor(rule)).filter(row =>
			row["@_status"] !== "Vervallen" && !row.IsDeleted && !row.TimestampInactive
		).map(row => ({ id: String(row.ID), label: row.Omschrijving || row.Waarde || row.Code || String(row.ID) }));
	}

	function analyse(xml, choices) {
		choices = choices || {};
		const tables = Document.tablesOf(xml);
		const codes = new Map();
		const addCode = (table, field, code) => {
			if(!code) return;
			const key = keyOf(table, field, code);
			const item = codes.get(key);
			if(item) item.count++;
			else codes.set(key, { table: table, field: field, code: code, count: 1 });
		};
		Object.entries(tables).forEach(([table, rows]) => rows.forEach(row => {
			Object.keys(row).forEach(field => {
				if((field.endsWith("Code") || codedFields.has(field)) && !excludedFields.has(field)) {
					const mappingField = table === "tblLayers" && field === "LaMedianCode" ? medianFieldOf(row) : field;
					addCode(table, mappingField, read(row, field));
				}
			});
			if(table === "tblLayers") addCode(table, "Bodemsoort", soilOf(row));
		}));
		const mappings = Array.from(codes.values(), row => describe(row.table, row.field, row.code, row.count, choices));
		mappings.sort((a, b) => a.table.localeCompare(b.table) || a.field.localeCompare(b.field) || a.code.localeCompare(b.code));
		const byKey = new Map(mappings.map(row => [row.key, row]));
		const relations = relationRules.map(([table, fields, parents]) => {
			const indexes = parents.map(([parent, field]) => {
				const index = new Map();
				(tables[parent] || []).forEach(row => {
					const id = read(row, field);
					if(id) index.set(id, (index.get(id) || 0) + 1);
				});
				return index;
			});
			const issues = [];
			(tables[table] || []).forEach((row, index) => {
				const refs = fields.map((field, fieldIndex) => ({
					value: read(row, field), field: field, index: indexes[fieldIndex]
				})).filter(ref => ref.value);
				const incomplete = refs.filter(ref => ref.index.get(ref.value) !== 1);
				if(!refs.length || refs.length > 1 || incomplete.length) {
					issues.push({
						row: read(row, rowIds[table]) || String(index + 1),
						references: refs.map(ref => ref.field + "=" + ref.value).join(", "),
						status: !refs.length ? "missing" : refs.length > 1 ? "multiple" :
							incomplete[0].index.has(incomplete[0].value) ? "ambiguous" : "dangling"
					});
				}
			});
			return { table: table, fields: fields, rows: (tables[table] || []).length, issues: issues };
		}).filter(group => group.rows);
		const sampleParts = new Set((tables.tblSampleParts || []).map(row => read(row, "AnID")));
		const unlinkedSamples = (tables.tblAnalysisSamples || []).filter(row => !sampleParts.has(read(row, "AnID"))).length;
		return {
			tables: tables,
			mappings: mappings,
			byKey: byKey,
			relations: relations,
			unlinkedSamples: unlinkedSamples,
			coverage: Object.entries(tables).map(([table, rows]) => ({
				table: table, count: rows.length, inPreview: writtenTables.has(table)
			}))
		};
	}

	return { analyse: analyse, optionsFor: optionsFor, keyOf: keyOf, soilOf: soilOf, medianFieldOf: medianFieldOf, read: read };
});
