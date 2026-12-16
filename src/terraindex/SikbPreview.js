define(function(require) {
	const Analysis = require("./Analysis");
	const read = Analysis.read;
	const version = "14.9.0";
	const namespaces = {
		imsikb0101: "http://www.sikb.nl/imsikb0101",
		immetingen: "http://www.sikb.nl/immetingen",
		gml: "http://www.opengis.net/gml/3.2",
		sam: "http://www.opengis.net/sampling/2.0",
		spec: "http://www.opengis.net/samplingSpecimen/2.0",
		sams: "http://www.opengis.net/samplingSpatial/2.0",
		om: "http://www.opengis.net/om/2.0",
		xlink: "http://www.w3.org/1999/xlink",
		xsi: "http://www.w3.org/2001/XMLSchema-instance"
	};
	const escape = value => String(value).replace(/[&<>"']/g, char => ({
		"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
	})[char]);
	const tag = (name, body, attrs) => {
		const attributes = Object.entries(attrs || {}).map(([key, val]) => " " + key + '="' + escape(val) + '"').join("");
		return body ? "<" + name + attributes + ">" + body + "</" + name + ">" : "<" + name + attributes + "/>";
	};
	const value = (name, text, attrs) => text === "" ? "" : tag(name, escape(text), attrs);
	const href = (name, uri) => tag(name, "", { "xlink:href": uri });
	const ref = (name, id) => href(name, "#" + id);
	const idPart = value => Array.from(value).map(char => /[a-zA-Z0-9-]/.test(char) ? char :
		"_" + char.codePointAt(0).toString(16) + "_").join("");
	const localId = (prefix, row, key, guid, project) =>
		"TI-" + prefix + "-" + idPart(read(row, guid) || project + ":" + read(row, key));
	const identification = (name, id) => tag(name, tag("immetingen:NEN3610ID",
		value("immetingen:namespace", "TerraIndex") + value("immetingen:lokaalID", id)));
	const feature = (name, id, content) => tag("imsikb0101:featureMember", tag(name, content, { "gml:id": id }));
	const depth = (name, amount) => tag(name, tag("immetingen:Depth",
		value("immetingen:value", amount, { uom: "urn:immetingen:Eenheid:id:19" }) +
		value("immetingen:condition", "urn:immetingen:Hoedanigheid:id:11")));
	const sampling = (role, id) => tag("sam:relatedSamplingFeature", tag("sam:SamplingFeatureComplex",
		tag("sam:role", "", { "xlink:href": "urn:immetingen:RelatedSamplingFeatureRollen:id:" + role }) +
		ref("sam:relatedSamplingFeature", id)));

	function numberOf(text) {
		return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) && Number.isFinite(Number(text)) ? Number(text) : null;
	}

	function duplicateValues(rows, field) {
		const seen = new Set();
		const duplicates = new Set();
		rows.forEach(row => {
			const code = read(row, field);
			if(code && seen.has(code)) duplicates.add(code);
			else if(code) seen.add(code);
		});
		return duplicates;
	}

	const dateTime = text => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/.test(text) &&
		Number.isFinite(Date.parse(text)) ? text : "";
	const instant = (name, date, id) => tag(name, date ? tag("gml:TimeInstant", value("gml:timePosition", date), { "gml:id": id }) : "");
	const domainUrn = (domain, id) => "urn:immetingen:" + domain + ":id:" + id;
	const measuredQuantities = {
		1: 2725, 14: 2720, 58: 2725, 60: 2720, 79: 2720, 131: 2725
	};
	const resultReferences = {
		1: null,
		2: { element: "immetingen:detectionLimit", code: 1 },
		5: { element: "immetingen:reportingLimit", code: 3 }
	};
	const labTable = "tblAnalysisResults";

	function prepareLab(analysis, points, projects, get, report) {
		const tables = analysis.tables;
		const results = tables[labTable] || [];
		const samplesByProject = new Map();
		const filtersByPoint = new Map();
		const features = [];
		const labIssues = [];
		const totals = { samples: 0, results: 0, filters: 0 };
		const group = (map, key, value) => {
			if(!map.has(key)) map.set(key, []);
			map.get(key).push(value);
		};
		const sampleDepth = (row, table, prefix, key, supported) => {
			const from = read(row, prefix + "From");
			const to = read(row, prefix + "To");
			if(!from && !to) return "";
			if(!supported) report(table, key, prefix + "From/To", "unsupportedReference");
			else if(numberOf(from) === null || numberOf(to) === null || Number(to) < Number(from)) {
				report(table, key, prefix + "From/To", "invalidDepth");
			} else return depth("immetingen:lowerDepth", Number(to)) + depth("immetingen:upperDepth", Number(from));
			return "";
		};

		function collect(table, keyField, guidField, prefix, build) {
			const rows = tables[table] || [];
			const duplicateKeys = duplicateValues(rows, keyField);
			const duplicateGuids = duplicateValues(rows, guidField);
			const entries = new Map();
			rows.forEach(row => {
				const key = read(row, keyField);
				if(!key || duplicateKeys.has(key) || duplicateGuids.has(read(row, guidField))) {
					report(table, key, keyField + "/" + guidField, "invalidIdentity");
					return;
				}
				const entry = build(row, key);
				if(!entry) return;
				entry.id = localId(prefix, row, keyField, guidField, entry.project.id);
				entries.set(key, entry);
			});
			return entries;
		}

		const filters = collect("tblFilterTubes", "FtID", "FtGuid", "filter", (row, key) => {
			const point = points.get(read(row, "MpID"));
			if(!point) {
				report("tblFilterTubes", key, "MpID", "invalidLink");
				return null;
			}
			return { row, point, project: point.project };
		});
		filters.forEach(filter => {
			const row = filter.row;
			const from = numberOf(read(row, "FtFilterFrom"));
			const to = numberOf(read(row, "FtFilterTo"));
			const reference = read(row, "FtReferencePointTypeCode");
			let depths = "";
			if(reference === "MA" && from !== null && to !== null && to >= from) {
				depths = depth("imsikb0101:upperDepth", from) + depth("imsikb0101:lowerDepth", to);
			} else if(read(row, "FtFilterFrom") || read(row, "FtFilterTo")) {
				report("tblFilterTubes", read(row, "FtID"), "FtFilterFrom/FtFilterTo", reference === "MA" ? "invalidDepth" : "unsupportedReference");
			}
			group(filtersByPoint, filter.point.id, filter);
			features.push(feature("imsikb0101:Filter", filter.id,
				ref("sam:sampledFeature", filter.point.id) + sampling(4, filter.point.id) + tag("sams:shape") +
				value("immetingen:name", read(row, "FtName")) + identification("immetingen:identification", filter.id) + depths));
			totals.filters++;
		});

		function packageOf(row, table, prefix) {
			const barcode = read(row, prefix + "Barcode");
			const source = read(row, prefix + "PackingTypeCode");
			if(!barcode && !source) return "";
			const type = get(table, prefix + "PackingTypeCode", source);
			if(!type) {
				report(table, read(row, prefix + "ID"), prefix + "PackingTypeCode", "unmapped");
				return "";
			}
			return tag("immetingen:consistsOfPackages", tag("immetingen:Package",
				value("immetingen:name", table === "tblBottles" ? read(row, "BoName") : "") +
				value("immetingen:barcode", barcode) + value("immetingen:packageType", type)));
		}

		const jars = collect("tblJars", "JrID", "JrGuid", "jar", (row, key) => {
			const point = points.get(read(row, "MpID"));
			if(!point) {
				report("tblJars", key, "MpID", "invalidLink");
				return null;
			}
			const code = read(row, "JrMatrixCode");
			const material = code ? get("tblJars", "JrMatrixCode", code) : domainUrn("Compartiment", 1);
			if(!material) {
				report("tblJars", key, "JrMatrixCode", "unmapped");
				return null;
			}
			const atSurface = read(point.row, "MpReferencePointTypeCode") === "MA";
			return { name: read(row, "JrName"), time: dateTime(read(row, "JrDateTime")), material,
				project: point.project, parents: [[6, point.id]], atSurface,
				depths: sampleDepth(row, "tblJars", "Jr", key, atSurface), packages: [packageOf(row, "tblJars", "Jr")], type: 1 };
		});
		const waterWithResults = new Set(results.map(row => read(row, "WsID")).filter(Boolean));
		const waters = collect("tblWaterSamples", "WsID", "WsGuid", "water", (row, key) => {
			const filterKey = read(row, "FtID");
			const pointKey = read(row, "MpID");
			const filter = filters.get(filterKey);
			const point = filter ? filter.point : points.get(pointKey);
			const material = get("tblWaterSamples", "WsMatrixCode", read(row, "WsMatrixCode"));
			if(!point || (filterKey && !filter) || (pointKey && points.get(pointKey) !== point)) {
				report("tblWaterSamples", key, "FtID/MpID", "invalidLink");
				return null;
			}
			if(!material) {
				report("tblWaterSamples", key, "WsMatrixCode", "unmapped");
				return null;
			}
			return { name: read(row, "WsName"), time: dateTime(read(row, "WsDate")), material,
				project: point.project, parents: [filter ? [7, filter.id] : [6, point.id]],
				type: waterWithResults.has(key) ? 10 : 1, packages: [] };
		});
		(tables.tblBottles || []).forEach(row => {
			const sample = waters.get(read(row, "WsID"));
			if(sample) sample.packages.push(packageOf(row, "tblBottles", "Bo"));
			else report("tblBottles", read(row, "BoID"), "WsID", "invalidLink");
		});
		const partsBySample = new Map();
		(tables.tblSampleParts || []).forEach(row => group(partsBySample, read(row, "AnID"), read(row, "JrID")));
		const analysisSamples = collect("tblAnalysisSamples", "AnID", "AnGuid", "sample", (row, key) => {
			const partKeys = Array.from(new Set(partsBySample.get(key) || []));
			const parts = partKeys.map(id => jars.get(id));
			const validParts = parts.filter(Boolean);
			const linkedProjects = new Set(validParts.map(part => part.project));
			const projectKey = read(row, "PrID");
			const project = projectKey ? projects.get(projectKey) : linkedProjects.values().next().value ||
				((tables.tblProjects || []).length === 1 ? projects.values().next().value : undefined);
			const material = get("tblAnalysisSamples", "AnMatrix", read(row, "AnMatrix"));
			if(!project || Array.from(linkedProjects).some(linked => linked !== project)) {
				report("tblAnalysisSamples", key, "PrID/JrID", "invalidLink");
				return null;
			}
			if(!material) {
				report("tblAnalysisSamples", key, "AnMatrix", "unmapped");
				return null;
			}
			if(parts.length !== validParts.length) report("tblAnalysisSamples", key, "JrID", "invalidLink");
			return { name: read(row, "AnName"), time: dateTime(read(row, "AnDatum")), material, project,
				parents: validParts.map(part => [10, part.id]), type: 10,
				depths: sampleDepth(row, "tblAnalysisSamples", "An", key, parts.length > 0 && parts.every(part => part && part.atSurface)) };
		});

		const bySample = new Map();
		const sampleKeys = new Map([
			["AnID", new Set((tables.tblAnalysisSamples || []).map(row => read(row, "AnID")))],
			["WsID", new Set((tables.tblWaterSamples || []).map(row => read(row, "WsID")))]
		]);
		const duplicateResults = duplicateValues(results, "AsID");
		const duplicateGuids = duplicateValues(results, "AsGuid");
		results.forEach((row, index) => {
			const key = read(row, "AsID");
			const problems = [];
			const flag = (field, code, issue, blocking = true) => problems.push({ field, code, issue, blocking });
			const refs = ["AnID", "WsID"].filter(field => read(row, field));
			const refField = refs[0];
			const sampleKey = read(row, refField);
			const sample = refs.length === 1 && (refField === "AnID" ? analysisSamples : waters).get(sampleKey);
			const sampleRefs = refs.map(field => field + "=" + read(row, field)).join(" / ");
			if(refs.length !== 1) flag("AnID/WsID", sampleRefs, refs.length ? "multiple" : "missingSample");
			else if(!sample) flag(refField, sampleKey, sampleKeys.get(refField).has(sampleKey) ? "sampleNotExported" : "dangling");
			if(!key || duplicateResults.has(key) || duplicateGuids.has(read(row, "AsGuid"))) {
				flag("AsID/AsGuid", key, "invalidIdentity");
			}
			const mapping = (field, required, blocking = true) => {
				const code = read(row, field);
				const urn = get(labTable, field, code);
				if(!urn && (code || required)) flag(field, code, "unmapped", blocking);
				return urn;
			};
			const parameter = mapping("AsComponentCode", true);
			const unit = mapping("AsUnitCode", true);
			const condition = mapping("AsConditionCode", false);
			const methodCode = read(row, "AsMethodCode");
			const method = methodCode && methodCode !== "-1" ? mapping("AsMethodCode", false, false) : "";
			if(!methodCode || methodCode === "-1") flag("AsMethodCode", methodCode, "missingMethod", false);
			const unitCode = read(row, "AsUnitCode");
			const quantity = measuredQuantities[unit.split(":").pop()];
			if(unit && !quantity) flag("AsUnitCode", unitCode, "unmappedQuantity");
			const conditions = new Set(condition ? [condition] : []);
			if(["2", "13", "59"].includes(unitCode)) conditions.add(domainUrn("Hoedanigheid", 1));
			const numeric = read(row, "AsMeasureValue");
			const alpha = read(row, "AsAlphanumericValue");
			const reference = read(row, "AsMeasureReference");
			const knownReference = Object.prototype.hasOwnProperty.call(resultReferences, reference);
			const limit = knownReference ? resultReferences[reference] : null;
			if(!knownReference && (reference || /^[<>]/.test(alpha))) flag("AsMeasureReference", reference, "unmapped");
			if((limit && !numeric) || /^>/.test(alpha) || (knownReference && !limit && /^</.test(alpha))) {
				flag("AsMeasureReference", reference, "invalidReference");
			}
			if(numeric && (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(numeric) || !Number.isFinite(Number(numeric))) ||
				(!numeric && !alpha)) flag("AsMeasureValue", numeric, "invalidResultValue");
			const exported = !problems.some(problem => problem.blocking);
			if(problems.length) labIssues.push({ row: key || String(index + 1), sampleRefs, problems, exported });
			if(!exported) return;

			const id = localId("analysis", row, "AsID", "AsGuid", sample.project.id);
			const limitDetails = limit ? tag("immetingen:limits", tag("immetingen:DeterminationLimits",
				value(limit.element, numeric, { uom: unit }) +
				value("immetingen:limitSymbolReferenceCode", domainUrn("LimietsymboolReferentie", limit.code)))) : "";
			const result = tag("om:result",
				value("immetingen:remarks", reference === "5" ? "TerraIndex: verhoogde rapportagegrens" : "") +
				value("immetingen:numericValue", numeric, { uom: unit }) + value("immetingen:limitSymbol", limit ? "<" : "") +
				value("immetingen:alphanumericValue", alpha) + limitDetails, { "xsi:type": "immetingen:AnalyticResultType" });
			const physical = tag("immetingen:physicalProperty", tag("immetingen:PhysicalProperty",
				value("immetingen:quantity", domainUrn("Parameter", quantity)) + value("immetingen:parameter", parameter) +
				Array.from(conditions, code => value("immetingen:condition", code)).join("")));
			const procedure = method ? tag("immetingen:AnalysisProcess",
				identification("immetingen:identification", id + ".method") + value("immetingen:valuationMethod", method),
				{ "gml:id": id + ".method" }) : "";
			features.push(feature("immetingen:Analysis", id,
				(sample.time ? ref("om:phenomenonTime", sample.id + ".time") : tag("om:phenomenonTime")) +
				instant("om:resultTime", dateTime(read(row, "AsDatum")), id + ".time") + tag("om:procedure", procedure) +
				href("om:observedProperty", parameter) + ref("om:featureOfInterest", sample.id) +
				result + identification("immetingen:identification", id) + physical));
			group(bySample, sample.id, id);
			totals.results++;
		});

		[jars, waters, analysisSamples].forEach(entries => entries.forEach(sample => {
			const sampleFeatures = sample.parents.map(([, id]) => ref("sam:sampledFeature", id)).join("") || tag("sam:sampledFeature");
			const links = sample.parents.map(([role, id]) => sampling(role, id)).join("");
			const observations = (bySample.get(sample.id) || []).map(id => ref("sam:relatedObservation", id)).join("");
			features.push(feature("imsikb0101:Sample", sample.id,
				sampleFeatures + observations + links + href("spec:materialClass", sample.material) +
				instant("spec:samplingTime", sample.time, sample.id + ".time") +
				href("spec:specimenType", domainUrn("MonsterType", sample.type)) +
				identification("immetingen:identification", sample.id) + value("immetingen:name", sample.name) +
				value("immetingen:startTime", sample.time) + (sample.depths || "") +
				(sample.packages || []).join("") + ref("imsikb0101:inProject", sample.project.id)));
			group(samplesByProject, sample.project.id, sample.id);
			totals.samples++;
		}));
		return { features, totals, filtersByPoint, samplesByProject, labIssues, labTotal: results.length };
	}

	function prepare(analysis) {
		const tables = analysis.tables;
		const projects = tables.tblProjects || [];
		const points = tables.tblMeasurementPoints || [];
		const layers = tables.tblLayers || [];
		const issues = [];
		const features = [];
		const totals = { projects: 0, points: 0, layers: 0 };
		const report = (table, row, field, issue) => issues.push({ table: table, row: row, field: field, issue: issue });
		const get = (table, field, code) => {
			const mapping = analysis.byKey.get(Analysis.keyOf(table, field, code));
			return mapping && mapping.urn || "";
		};
		const duplicateProjects = duplicateValues(projects, "PrID");
		const duplicatePoints = duplicateValues(points, "MpID");
		const duplicateLayers = duplicateValues(layers, "LaID");
		const usedIds = new Set();
		const claim = id => {
			if(usedIds.has(id)) return false;
			usedIds.add(id);
			return true;
		};
		const projectsByKey = new Map();
		const pointsByKey = new Map();
		const pointsByProject = new Map();
		const layersByPoint = new Map();
		const group = (map, key, row) => {
			if(!map.has(key)) map.set(key, []);
			map.get(key).push(row);
		};
		const projectKeys = new Set(projects.map(row => read(row, "PrID")));
		const pointKeys = new Set(points.map(row => read(row, "MpID")));
		points.forEach(point => {
			const project = read(point, "PrID");
			if(!project || !projectKeys.has(project)) report("tblMeasurementPoints", read(point, "MpID"), "PrID", "invalidLink");
			else group(pointsByProject, project, point);
		});
		layers.forEach(layer => {
			const point = read(layer, "MpID");
			if(!point || !pointKeys.has(point)) report("tblLayers", read(layer, "LaID"), "MpID", "invalidLink");
			else group(layersByPoint, point, layer);
		});

		function renderLayer(row, pointId, point, project) {
			const key = read(row, "LaID");
			const id = localId("layer", row, "LaID", "LaGuid", project);
			const from = numberOf(read(row, "LaFrom"));
			const to = numberOf(read(row, "LaTo"));
			if(!key || duplicateLayers.has(key) || !claim(id)) report("tblLayers", key, "LaID", "invalidIdentity");
			else if(from === null || to === null || to < from) report("tblLayers", key, "LaFrom/LaTo", "invalidDepth");
			else if(read(point, "MpReferencePointTypeCode") !== "MA") report("tblLayers", key, "MpReferencePointTypeCode", "unsupportedReference");
			else {
				const codes = [
					[11, "Bodemsoort", Analysis.soilOf(row)],
					[12, Analysis.medianFieldOf(row), read(row, "LaMedianCode")],
					[4, "LaColourMainCode", read(row, "LaColourMainCode")],
					[5, "LaColourSubCode", read(row, "LaColourSubCode")],
					[6, "LaColourShadeCode", read(row, "LaColourShadeCode")]
				];
				const observations = codes.map(([indicator, field, code]) => {
					const urn = get("tblLayers", field, code);
					if(!urn) {
						if(code || indicator === 11) report("tblLayers", key, field, "unmapped");
						return "";
					}
					const observation = id + "-characteristic-" + indicator;
					features.push(feature("immetingen:Characteristic", observation,
						tag("om:phenomenonTime") + tag("om:resultTime") + tag("om:procedure") +
						tag("om:observedProperty") + ref("om:featureOfInterest", id) +
						tag("om:result", value("immetingen:classifiedResult", urn), { "xsi:type": "immetingen:ClassifiedResultType" }) +
						identification("immetingen:identification", observation) +
						value("immetingen:indicator", "urn:immetingen:KenmerkBodemlaag:id:" + indicator)));
					return ref("sam:relatedObservation", observation);
				}).join("");
				features.push(feature("imsikb0101:Layer", id,
					tag("sam:sampledFeature") + observations + sampling(4, pointId) + tag("sams:shape") +
					depth("imsikb0101:upperDepth", from) + depth("imsikb0101:lowerDepth", to) +
					identification("imsikb0101:identification", id) + value("imsikb0101:remark", read(row, "LaRemark"))));
				totals.layers++;
				return id;
			}
			return "";
		}

		function renderPoint(point, lab, crs) {
			const { row, key, id, project } = point;
			const x = numberOf(read(row, "MpXCoord"));
			const y = numberOf(read(row, "MpYCoord"));
			let geometry = "";
			if(crs === "RD" && x !== null && y !== null) {
				geometry = tag("immetingen:geometry", tag("gml:Point", value("gml:pos", x + " " + y),
					{ "gml:id": id + "-geometry", srsName: "urn:ogc:def:crs:EPSG::28992" }));
			} else if(read(row, "MpXCoord") || read(row, "MpYCoord") || read(row, "MpPointGeometry")) {
				report("tblMeasurementPoints", key, "MpXCoord/MpYCoord", "unsupportedCoordinates");
			}
			const type = get("tblMeasurementPoints", "MpTypeCode", read(row, "MpTypeCode"));
			const groundCode = read(row, "MpGroundLevelTypeCode");
			const ground = get("tblMeasurementPoints", "MpGroundLevelTypeCode", groundCode);
			if(!type) report("tblMeasurementPoints", key, "MpTypeCode", "unmapped");
			if(groundCode && !ground) report("tblMeasurementPoints", key, "MpGroundLevelTypeCode", "unmapped");
			const date = read(row, "MpDate");
			const startTime = dateTime(date);
			if(date && !startTime) report("tblMeasurementPoints", key, "MpDate", "invalidDate");
			const links = (layersByPoint.get(key) || []).map(layer => renderLayer(layer, id, row, project.key))
				.filter(Boolean).map(layerId => sampling(2, layerId)).join("") +
				(lab.filtersByPoint.get(id) || []).map(filter => sampling(5, filter.id)).join("");
			features.push(feature("imsikb0101:Borehole", id,
				tag("sam:sampledFeature") + links + tag("sams:shape") + value("immetingen:name", read(row, "MpName")) +
				identification("immetingen:identification", id) + value("immetingen:measurementObjectType", type) +
				geometry + value("immetingen:startTime", startTime) + ref("imsikb0101:usedInProject", project.id) +
				value("imsikb0101:groundLevelType", ground)));
			totals.points++;
			return id;
		}

		projects.forEach(row => {
			const key = read(row, "PrID");
			const id = localId("project", row, "PrID", "PrGuid", key);
			if(!key || duplicateProjects.has(key) || !claim(id)) {
				report("tblProjects", key, "PrID", "invalidIdentity");
				return;
			}
			const project = { id, key, row, points: [] };
			projectsByKey.set(key, project);
			(pointsByProject.get(key) || []).forEach(row => {
				const pointKey = read(row, "MpID");
				const pointId = localId("point", row, "MpID", "MpGuid", key);
				if(!pointKey || duplicatePoints.has(pointKey) || !claim(pointId)) {
					report("tblMeasurementPoints", pointKey, "MpID", "invalidIdentity");
					return;
				}
				const point = { id: pointId, key: pointKey, row, project };
				pointsByKey.set(pointKey, point);
				project.points.push(point);
			});
		});
		const lab = prepareLab(analysis, pointsByKey, projectsByKey, get, report);
		projectsByKey.forEach(project => {
			const { id, key, row } = project;
			const typeCode = read(row, "PrTypeCode");
			const type = get("tblProjects", "PrTypeCode", typeCode);
			if(typeCode && !type) report("tblProjects", key, "PrTypeCode", "unmapped");
			const crs = read(row, "PrCoordinateSystem");
			const samples = (lab.samplesByProject.get(id) || []).map(sampleId => ref("imsikb0101:samplesInProject", sampleId)).join("");
			const links = project.points.map(point => ref("imsikb0101:measurementObjects", renderPoint(point, lab, crs))).join("");
			features.push(feature("imsikb0101:Project", id,
				identification("imsikb0101:identification", id) + value("imsikb0101:name", read(row, "PrName")) +
				value("imsikb0101:projectCode", read(row, "PrCode")) + value("imsikb0101:projectType", type) + samples + links));
			totals.projects++;
		});

		const metadata = (tables.tblMetaData || [])[0];
		const sourceDate = read(metadata, "DateCreated").slice(0, 10);
		const date = /^\d{4}-\d{2}-\d{2}$/.test(sourceDate) ? sourceDate : "";
		return { features: features.concat(lab.features), totals: Object.assign(totals, lab.totals), issues, date,
			labIssues: lab.labIssues, labTotal: lab.labTotal };
	}

	function write(plan) {
		if(!plan.totals.projects) throw new Error("Missing TerraIndex project");
		const attrs = { "gml:id": "TI-collection" };
		Object.keys(namespaces).forEach(prefix => { attrs["xmlns:" + prefix] = namespaces[prefix]; });
		const meta = tag("imsikb0101:metaData",
			value("imsikb0101:date", plan.date) +
			value("imsikb0101:remarks", "TerraIndex. Proefexport veldwerk, monsters en labresultaten.") +
			value("imsikb0101:version", version) +
			value("imsikb0101:dataflow", "urn:imsikb0101:DatastroomType:id:4"));
		return '<?xml version="1.0" encoding="UTF-8"?>\n' +
			tag("imsikb0101:FeatureCollectionIMSIKB0101", "\n" + [meta].concat(plan.features).join("\n") + "\n", attrs);
	}

	return { version: version, prepare: prepare, write: write };
});
