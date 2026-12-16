define(function(require) {
	const Common = require("../ol/layers/common");
	const DocumentModel = require("../DocumentModel");
	const Geometry = require("../ol/geometry");
	const Profiles = require("../profiles");
	const SampleReport = require("../testing/sample-report");
	const AnalysisReport = require("../testing/analysis-report");
	const BotovaTesting = require("../botova/Testing");
	const lookup = require("../lookup");
	const v202612Sheets = require("json!./bkn-v202612");

	const arrX = Common.arrX;
	const measurementTypes = [
		{ name: "Borehole", group: "boreholes", keys: DocumentModel.TYPE_GROUPS.boreholes },
		{ name: "Trench", group: "trenches", keys: DocumentModel.TYPE_GROUPS.trenches },
		{ name: "Plot", keys: ["imsikb0101:Plot", "Plot"] },
		{ name: "MeasurementObject", keys: ["immetingen:MeasurementObject", "MeasurementObject"] }
	];
	const textOf = Common.textOf;
	const normalizedReference = Common.normalizedReference;
	const collectObjectsForKeys = Common.collectObjectsForKeys;
	const featureNameOf = Common.featureNameOf;
	const idKeysOf = Common.idKeysOf;
	const upperDepthOf = Common.upperDepthOf;
	const lowerDepthOf = Common.lowerDepthOf;
	const xmlOfResult = Common.xmlOfResult;
	const openLayersGeometryFrom = Geometry.openLayersGeometryFrom;
	const get = (path, obj) => typeof js !== "undefined" && js.get ? js.get(path, obj) : undefined;
	const nameOf = value => typeof js !== "undefined" && js.nameOf instanceof Function ? js.nameOf(value) : "";
	const sf = function(format) {
		const args = Array.prototype.slice.call(arguments, 1);
		if(typeof js !== "undefined" && js.sf instanceof Function) {
			return js.sf.apply(js, [format].concat(args));
		}
		let index = 0;
		return String(format).replace(/%[sd]/g, () => args[index++]);
	};

	const sheets = [{
		name: "1001_Veldonderzoek",
		columns: ["Boornaam", "Deellocatie", "X", "Y", "Maaiveldhoogte_NAP_m", "Van_m_mv_wl", "Tot_m_mv_wl", "Van_NAP_m", "Tot_NAP_m", "Grondsoort", "Toevoeging 1", "Toevoeging 2", "Toevoeging 3", "Bzb 1", "Bzb 2", "Bzb 3", "Bzb 4", "Bzb5", "Bzb6", "Bzb7", "Geurwaarneming", "Olie_water_reactie"]
	}, {
		name: "1002_Landbodem",
		columns: ["Boornaam", "Deelmonster", "Van_m_mv_wl", "Tot_m_mv_wl", "Van_NAP_m", "Tot_NAP_m", "Grondsoort", "Mengmonster", "Matrix", "Analysepakket", "T101", "T104", "T129", "T130", "Mengmonster_PFAS", "PFAS_Overig", "SOM_PFOA", "SOM_PFOS"]
	}, {
		name: "1003_Waterbodem",
		columns: ["Boornaam", "Deelmonster", "Van_m_mv_wl", "Tot_m_mv_wl", "Van_NAP_m", "Tot_NAP_m", "Grondsoort", "Mengmonster", "Matrix", "Analysepakket", "T101", "T101B", "T103a", "T105", "T106", "T129", "Mengmonster_PFAS", "PFAS_Overig", "SOM_PFOA", "SOM_PFOS"]
	}, {
		name: "1003a_Waterbodem_vak",
		columns: []
	}, {
		name: "1005_Bouwstoffen",
		columns: ["Boornaam", "Deelmonster", "Van_m_mv_wl", "Tot_m_mv_wl", "Van_NAP_m", "Tot_NAP_m", "Bouwstof", "Mengmonster", "Matrix", "Analysepakket", "T116", "T117"]
	}, {
		name: "1006_Asfalt",
		columns: []
	}, {
		name: "1007_Verontreinigingscontouren",
		columns: ["GIS_VlakNaam", "Mengmonsters", "Boringen", "Grondsoort", "Van_m_mv_wl", "Tot_m_mv_wl", "Van_NAP_m", "Tot_NAP_m", "Matrix", "T101", "T101_Parameter", "T103a", "T103a_Parameter", "T116", "T116_Parameter", "T117", "T117_Parameter", "Mengmonster_PFAS", "PFAS_Overig", "SOM_PFOA", "SOM_PFOS", "Asbest"]
	}, {
		name: "1008_Asbest",
		columns: []
	}];
	const boskalisSheets = [{
		name: "1001_Veldonderzoek op laagnivea",
		columns: ["Boornaam", "X", "Y", "Maaiveldhoogte_NAP", "Van_cm_mv_wl", "Tot_cm_mv_wl", "Van_NAP", "Tot_NAP", "Grondsoort", "Toevoeging 1", "Toevoeging 2", "Toevoeging 3", "Bzb 1", "Bzb 2", "Bzb 3", "Bzb 4", "Geurwaarneming", "Olie_water_reactie", "Rapportkenmerk"]
	}, {
		name: "1002_Boskalis_landbodem_geoweb",
		columns: ["Boornaam", "Deellocatie", "X", "Y", "Maaiveldhoogte_NAP", "Van_cm_mv", "Tot_cm_mv", "Van_NAP", "Tot_NAP", "Grondsoort", "Boka_Hoofdnaam", "Mengmonster", "Matrix", "Analysepakket", "T101", "T104", "T130", "Mengmonster_PFAS", "PFAS_Overig", "SOM_PFOA", "SOM_PFOS", "Rapportkenmerk"]
	}, {
		name: "1003_Boskalis_waterbodem_geoweb",
		columns: ["Boornaam", "Deellocatie", "X", "Y", "Maaiveldhoogte_NAP", "Van_cm_mv", "Tot_cm_mv", "Van_NAP", "Tot_NAP", "Grondsoort", "Boka_Hoofdnaam", "Mengmonster", "Analysepakket", "Matrix", "T101", "T103a", "T105", "T106", "T101B", "T129", "Mengmonster_PFAS", "PFAS_Overig", "SOM_PFOA", "SOM_PFOS", "Rapportkenmerk"]
	}, { name: "1003a_Boskalis_waterbodem_monst", columns: [] }, {
		name: "1005_Boskalis_bouwstoffen_geowe",
		columns: ["Boornaam", "Deellocatie", "X", "Y", "Maaiveldhoogte_NAP", "Van_cm_mv", "Tot_cm_mv", "Van_NAP", "Tot_NAP", "Bouwstof", "Boka_Hoofdnaam", "Mengmonster", "Matrix", "Analysepakket", "T116", "T117", "Rapportkenmerk"]
	}, { name: "1006_Boskalis_asfalt_geoweb", columns: [] }, {
		name: "1007_Verontreinigingscontouren_",
		columns: ["Mengmonster", "GIS_ICONTOUR", "Grondsoort", "Matrix", "Van_cm_mv_wl", "Tot_cm_mv_wl", "Van_NAP", "Tot_NAP", "Landbodem_T130", "Landbodem_T130_Parameter", "Waterbodem_T103a", "Waterbodem_T103a_Parameter", "Gemiddelde dikte", "Rapportkenmerk"]
	}, { name: "1008_Asbestresultaten", columns: [] }];
	const v202612ColumnSources = { "Bzb 5": "Bzb5", "Bzb 6": "Bzb6", "Bzb 7": "Bzb7", "Boringen ": "Boringen" };
	const sheetByName = sheets.reduce((acc, sheet) => {
		acc[sheet.name] = sheet;
		return acc;
	}, {});
	const testingLabelPatterns = Object.create(null);
	const testingColumnCache = typeof WeakMap !== "undefined" ? new WeakMap() : null;
	const constituent = /^(?:(?:zwak|matig|sterk|uiterst) )?(?:siltig|zandig|klei[iï]g|grindig|humeus|venig)$|^met kei(?:en|tjes)$/i;
	const abundance = { 1: "zwak", 4: "matig", 5: "sterk", 6: "uiterst", 7: "volledig" };
	const fractionLevels = ["zwak", "matig", "sterk"];
	const materialDetails = new Set([5, 11, 14, 16, 49, 52, 101, 171]);
	const sampleMatrixFields = ["imsikb0101:matrix", "immetingen:matrix", "matrix",
		"spec:materialClass", "immetingen:materialClass", "imsikb0101:materialClass", "materialClass"];
	const sampleSheetByMatrix = { ground: "1002_Landbodem", sediment: "1003_Waterbodem", building: "1005_Bouwstoffen" };
	const compartmentKinds = { 1: "soilOrSediment", 2: "other", 3: "other", 4: "other", 5: "sediment", 7: "sediment", 8: "building" };
	const sampleMatrixKinds = {
		"grond": "ground", "landbodem": "ground", "as3000 grond": "ground",
		"bodem/sediment": "soilOrSediment", "waterbodem": "sediment", "slib": "sediment",
		"bouwstof": "building", "bouwstoffen": "building"
	};
	const codeCollator = typeof Intl !== "undefined" && Intl.Collator ? new Intl.Collator("nl-NL", { numeric: true, sensitivity: "base" }) : null;

	function compareNaturalCodes(left, right) {
		const a = String(left || "").trim().replace(/\s+/g, " ");
		const b = String(right || "").trim().replace(/\s+/g, " ");
		const result = codeCollator ? codeCollator.compare(a, b) : a.localeCompare(b);
		return result || a.localeCompare(b) || (String(left || "").length - String(right || "").length);
	}
	function unique(values) {
		const result = [];
		const seen = new Set();
		(values || []).forEach(value => {
			if(!value || seen.has(value)) return;
			seen.add(value);
			result.push(value);
		});
		return result;
	}
	function cachedByObject(map, target, create) {
		if(!map || !target || typeof target !== "object") return create();
		if(map.has(target)) return map.get(target);
		const value = create();
		map.set(target, value);
		return value;
	}
	function labelFromValue(value) {
		const text = textOf(value) || normalizedReference(value);
		return String(text || "").replace(new RegExp("^.*[:/#]([^:/#]+)$", "g"), "$1");
	}
	function shortUrnLabelOf(value) {
		const text = String(value || "");
		const tail = text.replace(new RegExp("^.*[:/#]([^:/#]+)$", "g"), "$1");
		return tail && tail !== text ? "urn:" + tail : text;
	}
	function displayLabelOfValue(value) {
		const name = nameOf(value);
		if(name && name !== "[object Object]") return String(name);
		const text = textOf(value);
		const ref = normalizedReference(value);
		const shortRef = shortUrnLabelOf(ref);
		if(text && shortRef && text.indexOf(shortRef) === -1) return sf("%s (%s)", text, shortRef);
		return text || shortRef || "";
	}
	function sourceText(value) {
		return String(normalizedReference(value) || textOf(value) || "").trim();
	}
	function codeOf(value, table) {
		const match = /^urn:(?:immetingen|imsikb0101):([^:]+):id:(\d+)$/i.exec(sourceText(value));
		return match && match[1].toLowerCase() === table ? Number(match[2]) : null;
	}
	function plainLabel(value) {
		const text = sourceText(value);
		if(/^urn:(?:immetingen|imsikb0101):[^:]+:id:\d+$/i.test(text)) {
			const entry = lookup(text);
			return entry && (entry.Omschrijving || entry.Waarde || entry.Code) || "";
		}
		return /^(?:urn:|#)|^(?:undefined|null|\d+)$/i.test(text) ? "" : text;
	}
	function xlinkResolvedTargetsOf(obj) {
		const values = [];
		const pushValue = value => arrX(value).forEach(item => values.push(item));
		pushValue(get("@_xlink:href-resolved", obj));
		pushValue(get("@xlink:href-resolved", obj));
		pushValue(get("xlink:href-resolved", obj));
		return values.filter(Boolean);
	}
	function materialLabelOf(obj) {
		return labelFromValue(
			get("spec:materialClass", obj) ||
			get("immetingen:materialClass", obj) ||
			get("imsikb0101:materialClass", obj) ||
			get("immetingen:soilType", obj) ||
			get("imsikb0101:soilType", obj) ||
			get("soilType", obj) ||
			get("lithology", obj) ||
			get("grondsoort", obj)
		);
	}
	function objectTypeOf(obj, fallback) {
		const name = obj && Object.keys(obj).filter(key => /:(?:Layer|Finishing|Filter|Sample|Borehole|Trench|Characteristic|Analysis)$/.test(key))[0];
		if(name) return name.split(":").pop();
		if(obj && (get("immetingen:indicator", obj) || get("indicator", obj))) return "Characteristic";
		return Common.objectTypeOf ? Common.objectTypeOf(obj, fallback) : fallback;
	}
	function characteristicIndicatorValueOf(characteristic) {
		return get("immetingen:indicator", characteristic) || get("indicator", characteristic);
	}
	function characteristicResultValueOf(characteristic) {
		return get("om:result.immetingen:ClassifiedResult.immetingen:classifiedResult", characteristic) ||
			get("om:result.immetingen:ClassifiedResult.classifiedResult", characteristic) ||
			get("om:result.immetingen:classifiedResult", characteristic) ||
			get("om:result.classifiedResult", characteristic) ||
			get("om:result.immetingen:MeasureResult.immetingen:numericValue", characteristic) ||
			get("om:result.immetingen:MeasureResult.numericValue", characteristic) ||
			get("om:result.immetingen:numericValue", characteristic) ||
			get("om:result.numericValue", characteristic) ||
			get("om:result.immetingen:TextResult.immetingen:textValue", characteristic) ||
			get("om:result.immetingen:TextResult.textValue", characteristic) ||
			get("om:result.textValue", characteristic);
	}
	function characteristicResultDisplayInfoOf(characteristic) {
		const result = characteristicResultValueOf(characteristic);
		const indicator = characteristicIndicatorValueOf(characteristic);
		const indicatorLabel = displayLabelOfValue(xlinkResolvedTargetsOf(indicator)[0] || indicator);
		const resultValue = xlinkResolvedTargetsOf(result)[0] || result;
		const resultLabel = displayLabelOfValue(resultValue);
		return {
			characteristic: characteristic,
			indicatorCode: codeOf(indicator, "kenmerkbodemlaag"),
			indicator: indicatorLabel,
			result: resultLabel,
			sourceResult: sourceText(result) ? result : resultValue,
			label: [indicatorLabel, resultLabel].filter(Boolean).join(": ")
		};
	}
	function specimenTypeOf(sample) {
		const value = get("spec:specimenType", sample) ||
			get("imsikb0101:specimenType", sample) ||
			get("specimenType", sample);
		return textOf(value) || normalizedReference(value);
	}
	function isAnalysisSample(sample) {
		return (/(?:monstertype:)?id:10(?:\b|$)|urn:10|analysemonster/i).test(specimenTypeOf(sample));
	}
	function numberAttr(obj, names) {
		const value = names.map(name => obj && obj[name]).filter(value => value !== undefined && value !== null)[0];
		return value !== undefined ? parseFloat(value) : NaN;
	}
	function coordinateFromXY(obj) {
		const coordinate = [
			numberAttr(obj, ["@_xcoord", "@xcoord", "xcoord", "x", "@_x", "@x"]),
			numberAttr(obj, ["@_ycoord", "@ycoord", "ycoord", "y", "@_y", "@y"])
		];
		return coordinate.every(isFinite) ? coordinate : null;
	}
	function measureM(measure, height) {
		const text = String(measure["#text"] ?? textOf(measure)).trim().replace(",", ".");
		const match = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(m|cm|mm|meter|centimeter|millimeter)?$/i.exec(text);
		if(!match) return null;
		const number = Number(match[1]);
		if(!Number.isFinite(number)) return null;
		const unitOf = obj => obj["@_uom"] ?? obj["@uom"] ?? obj["@_gml:uom"] ?? obj["gml:uom"] ?? obj.uom;
		const unit = String(textOf(unitOf(measure) ?? unitOf(height) ?? match[2]) || "").trim();
		if(/^(?:mm|millimeter)$|:eenheid:id:(?:21|66)$/i.test(unit)) return number / 1000;
		if(/^(?:cm|centimeter)$|:eenheid:id:19$/i.test(unit)) return number / 100;
		return !unit || /^(?:m|meter)$|:eenheid:id:115$/i.test(unit) ? number : null;
	}
	function napHeightM(value, namedForNap, assumeGroundReference) {
		if(value == null) return null;
		const height = value["immetingen:Height"] ?? value["imsikb0101:Height"] ?? value.Height ?? value;
		const condition = height["immetingen:condition"] ?? height["imsikb0101:condition"] ?? height.condition;
		const reference = height["@_referentievlak"] ?? height["@referentievlak"] ?? height.referentievlak;
		if(condition != null) {
			const datum = normalizedReference(condition) || textOf(condition);
			const absolute = /^(?:NAP|urn:(?:immetingen|imsikb0101):Hoedanigheid:id:12)$/i.test(String(datum).trim());
			const assumed = assumeGroundReference && /^(?:urn:(?:immetingen|imsikb0101):Hoedanigheid:id:11)$/i.test(String(datum).trim());
			if(!absolute && !assumed) return null;
			if(assumed && reference != null && !/^(?:2|NAP)$/i.test(String(textOf(reference)).trim())) return null;
		} else if(reference != null) {
			// SIKB 9.1.0 uses Referentietype 2 for NAP.
			if(!/^(?:2|NAP)$/i.test(String(textOf(reference)).trim())) return null;
		} else if(!namedForNap) {
			return null;
		}
		const measure = height["immetingen:value"] ?? height["imsikb0101:value"] ?? height.value ??
			height["@_diepte"] ?? height["@diepte"] ?? height.diepte ?? height;
		return measureM(measure, height);
	}
	function surfaceLevelM(borehole, opts) {
		const surfaceKeys = [
			"imsikb0101:groundLevel", "immetingen:groundLevel", "groundLevel",
			"imsikb0101:surfaceLevel", "immetingen:surfaceLevel", "surfaceLevel",
			"maaiveldhoogte", "maaiveldhoogteNAP", "hoogtemaaiveld"
		];
		const keys = surfaceKeys.slice(0, 6).concat([
			"imsikb0101:altitude", "immetingen:altitude", "altitude"
		], surfaceKeys.slice(6));
		const absolute = keys.map(key => napHeightM(borehole[key], key === "maaiveldhoogteNAP"))
			.find(value => value !== null);
		if(absolute !== undefined || opts && opts.assumeGroundLevelReferenceNap === false) return absolute;
		// Some sources label an absolute ground level as relative to the ground itself.
		return surfaceKeys.map(key => napHeightM(borehole[key], false, true)).find(value => value !== null);
	}
	function depthM(value) {
		return value === null || value === undefined || !isFinite(value) ? "" : Math.round((value / 100) * 1000) / 1000;
	}
	function napDepth(surfaceLevel, depthCm) {
		return surfaceLevel === null || surfaceLevel === undefined || depthCm === null || depthCm === undefined || !isFinite(depthCm) ?
			"" : Math.round((surfaceLevel - depthCm / 100) * 1000) / 1000;
	}
	function projectOf(context) {
		return context && context.objects && (context.objects.projects || [])[0];
	}
	function projectName(context) {
		const project = projectOf(context);
		return project ? featureNameOf(project, "") : "";
	}
	function createExportCache(context, opts) {
		return {
			opts: opts || {},
			context: context,
			projectName: projectName(context),
			coordinates: new WeakMap(),
			surfaceLevels: new WeakMap(),
			characteristicInfos: new WeakMap(),
			characteristicResults: new WeakMap(),
			profileLayers: new WeakMap(),
			containingLayers: new WeakMap(),
			layerDescriptions: new WeakMap(),
			testingSummaries: new WeakMap(),
			contours: null
		};
	}
	function coordinateOf(borehole, cache) {
		return cachedByObject(cache && cache.coordinates, borehole, () => {
			const legacy = coordinateFromXY(borehole && (borehole.point || borehole));
			if(legacy) return legacy;
			const geometry = openLayersGeometryFrom(borehole);
			const coordinate = geometry && typeof geometry.getCoordinates === "function" && geometry.getCoordinates();
			return coordinate && Number.isFinite(coordinate[0]) && Number.isFinite(coordinate[1]) ? coordinate : null;
		});
	}
	function surfaceLevelOf(borehole, cache) {
		return cachedByObject(cache && cache.surfaceLevels, borehole, () => surfaceLevelM(borehole, cache && cache.opts));
	}
	function characteristicInfosFor(target, context, cache) {
		if(!target || !context || context.legacy) return [];
		return cachedByObject(cache && cache.characteristicInfos, target, () =>
			Profiles.resolveCharacteristicTargets(target, context.objectIndex, context)
				.filter(characteristic => objectTypeOf(characteristic, "") === "Characteristic")
				.map(characteristicResultDisplayInfoOf)
				.filter(info => info && (info.indicator || info.result || info.label)));
	}
	function characteristicResults(target, context, matcher, cache) {
		const key = matcher.source + "/" + matcher.flags;
		const resultMap = cachedByObject(cache && cache.characteristicResults, target, () => Object.create(null));
		if(resultMap[key]) return resultMap[key];
		resultMap[key] = unique(characteristicInfosFor(target, context, cache)
			.filter(info => matcher.test([info.indicator, info.label].join(" ")))
			.map(info => info.result || info.label));
		return resultMap[key];
	}
	function soilClassification(label) {
		const compound = /^\S+\s*\(([^()]+)\)/.exec(label);
		const description = compound ? compound[1] : label;
		const parts = /^(Zand|Klei|Veen|Silt|Leem|Grind|Slib|Detrius|Gyttja|Humus)\s+(.*)$/i.exec(description);
		return parts ? {
			soil: parts[1],
			addition: constituent.test(parts[2]) ? parts[2] : ""
		} : { soil: description, addition: "" };
	}
	function observationLinks(info) {
		const object = info.characteristic;
		return arrX(object["om:relatedObservation"] || object.relatedObservation).filter(Boolean).map(link => {
			const entry = link["om:ObservationContext"] || link.ObservationContext || link;
			return normalizedReference(entry["om:relatedObservation"] || entry.relatedObservation || entry);
		}).filter(Boolean);
	}
	function layerDetails(infos) {
		const identifier = key => String(key).replace(/^#?_?/, "");
		const details = infos.filter(info => info.indicatorCode === 1);
		const grades = infos.filter(info => info.indicatorCode === 3);
		const links = new Map(details.concat(grades).map(info => [info, {
			ids: idKeysOf(info.characteristic).map(identifier),
			refs: observationLinks(info).map(identifier)
		}]));
		return details.map(detail => {
			const { ids, refs } = links.get(detail);
			const related = grades.filter(grade => {
				const other = links.get(grade);
				return other.ids.some(id => refs.includes(id)) || other.refs.some(ref => ids.includes(ref));
			});
			const grade = related.length === 1 ? related[0].sourceResult : null;
			const gradeCode = codeOf(grade, "bodemlaagbijzonderhedengradatie") ??
				codeOf(grade, "bodemlaagbodemkenmerkengradatie");
			const kind = codeOf(detail.sourceResult, "bodemlaagbijzonderheden") ??
				codeOf(detail.sourceResult, "bodemlaagbodemkenmerken");
			const material = plainLabel(detail.sourceResult);
			const degree = abundance[gradeCode] || plainLabel(grade);
			const description = material && [degree, material + (abundance[gradeCode] && materialDetails.has(kind) ? "houdend" : "")]
				.filter(Boolean).join(" ");
			return { kind, gradeCode, description };
		});
	}
	function layerAddition(info) {
		const label = plainLabel(info.sourceResult);
		if(!label || /^(?:geen\b|nvt$)/i.test(label)) return "";
		if(info.indicatorCode === 21) {
			const { soil, addition } = soilClassification(label);
			return addition || soil.toLowerCase();
		}
		if(info.indicatorCode === 9 || info.indicatorCode === 10) {
			const fraction = /^(?:g|h)([1-3])\b/i.exec(label);
			if(fraction) return fractionLevels[Number(fraction[1]) - 1] + (info.indicatorCode === 9 ? " grindig" : " humeus");
		}
		return label;
	}
	function layerDescription(layer, context, cache) {
		return cachedByObject(cache && cache.layerDescriptions, layer, () => {
			const infos = characteristicInfosFor(layer, context, cache);
			const soilInfo = infos.find(info => info.indicatorCode === 11 && sourceText(info.sourceResult));
			const material = layer && (layer["imsikb0101:soilType"] || layer["immetingen:soilType"] ||
				layer.soilType || layer.lithology || layer.grondsoort);
			const label = plainLabel(soilInfo && soilInfo.sourceResult) || plainLabel(material);
			const { soil, addition } = soilClassification(label);
			const details = layerDetails(infos);
			// Gradaties 6 en 7 maken puin het hoofdbestanddeel van de laag.
			const dominantRubble = details.some(detail => detail.kind === 16 && [6, 7].includes(detail.gradeCode));
			const additions = [21, 10, 9, 20].flatMap(code =>
				infos.filter(info => info.indicatorCode === code).map(layerAddition));
			return {
				soil: soil || (!soilInfo && !material && dominantRubble ? "Puin" : ""),
				additions: unique([addition].concat(additions)),
				details: unique(details.map(detail => detail.description))
			};
		});
	}
	function sheetRow(columns, values) {
		const row = Object.assign({}, values);
		columns.forEach(column => row[column] = values[column] === undefined || values[column] === null ? "" : values[column]);
		return row;
	}
	function baseIntervalValues(profile, interval, layer, context, cache) {
		const surfaceLevel = surfaceLevelOf(profile.borehole, cache);
		const legacySoil = context && context.legacy && interval.kind === "Laag" ? plainLabel(interval.material) : "";
		return {
			Boornaam: profile.name,
			Deellocatie: cache ? cache.projectName : projectName(context),
			Maaiveldhoogte_NAP_m: surfaceLevel === undefined ? "" : surfaceLevel,
			Van_m_mv_wl: depthM(interval.upper),
			Tot_m_mv_wl: depthM(interval.lower),
			Van_NAP_m: napDepth(surfaceLevel, interval.upper),
			Tot_NAP_m: napDepth(surfaceLevel, interval.lower),
			Grondsoort: layerDescription(layer, context, cache).soil || legacySoil
		};
	}
	function profileLayers(profile, cache) {
		return cachedByObject(cache && cache.profileLayers, profile, () =>
			(profile.intervals || []).filter(candidate => candidate.kind === "Laag"));
	}
	function containingLayer(profile, interval, cache) {
		return cachedByObject(cache && cache.containingLayers, interval, () => {
			const layers = profileLayers(profile, cache);
			let overlap = null;
			for(let i = 0; i < layers.length; ++i) {
				const layer = layers[i];
				if(layer.upper <= interval.upper && layer.lower >= interval.lower) return layer;
				if(!overlap && layer.upper < interval.lower && layer.lower > interval.upper) overlap = layer;
			}
			return overlap;
		});
	}
	function testingRowsBySample(report, externalReport) {
		const map = {};
		const rows = (report && (report.allRows || report.rows) || []).slice();
		(externalReport && externalReport.sampleRows || []).forEach(row => {
			if(row.conclusions.length) rows.push({ sample: row.sourceSample, sampleConclusions: row.conclusions, sampleOrigins: row.origins });
		});
		rows.forEach(row => {
			idKeysOf(row.sample).forEach(key => {
				(map[key] = map[key] || []).push(row);
			});
		});
		return map;
	}
	function testingRowsForSample(sample, context, map) {
		const rows = [];
		const seen = new Set();
		const addRows = target => idKeysOf(target).forEach(key => (map[key] || []).forEach(row => {
			if(seen.has(row)) return;
			seen.add(row);
			rows.push(row);
		}));
		addRows(sample);
		if(context && context.sampleIndex) {
			Profiles.resolveRelationTargets(sample, context.sampleIndex).forEach(addRows);
		}
		return rows;
	}
	function testingConclusionLabel(conclusion) {
		return BotovaTesting.toetsingLabelOfConclusion(conclusion, "");
	}
	function analysisParameterLabel(analysis) {
		const component = get("component", analysis);
		if(component) return component.naam || nameOf(component) || component.xid || "";
		const physicalProperty = get("immetingen:physicalProperty.immetingen:PhysicalProperty", analysis) ||
			get("immetingen:physicalProperty", analysis) ||
			get("physicalProperty", analysis);
		return [
			displayLabelOfValue(get("immetingen:quantity", physicalProperty) || get("quantity", physicalProperty)),
			displayLabelOfValue(get("immetingen:parameter", physicalProperty) || get("parameter", physicalProperty))
		].filter(Boolean).join(" / ");
	}
	function testingColumnsFor(columns) {
		if(testingColumnCache && testingColumnCache.has(columns)) return testingColumnCache.get(columns);
		const info = {
			flags: columns.filter(column => /^T\d/i.test(column) && column.indexOf("_") === -1),
			parameters: columns.filter(column => /^T\d/i.test(column) && column.indexOf("_Parameter") !== -1)
		};
		if(testingColumnCache) testingColumnCache.set(columns, info);
		return info;
	}
	function testingLabelPattern(toets) {
		if(!testingLabelPatterns[toets]) {
			testingLabelPatterns[toets] = new RegExp("(^|[^A-Za-z0-9])" + toets.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^A-Za-z0-9]|$)", "i");
		}
		return testingLabelPatterns[toets];
	}
	function hasTestingLabel(labels, toets) {
		const pattern = testingLabelPattern(toets);
		return labels.some(label => pattern.test(label));
	}
	function createTestingSummary(rows, opts) {
		opts = opts || {};
		const testingLabelOf = opts.testingConclusionLabel || testingConclusionLabel;
		const analysisLabelOf = opts.analysisParameterLabel || analysisParameterLabel;
		const testingLabels = unique(rows.reduce((values, row) =>
			values.concat(row.toetsingen || []).concat((row.conclusions || []).map(testingLabelOf)), []));
		const analysisLabels = unique(rows.reduce((values, row) =>
			values.concat((row.analyses || []).map(analysisLabelOf)), []));
		const analysisGroups = unique(rows.reduce((values, row) =>
			values.concat((row.paramGroups || []).map(group => group.name || group.key)), []));
		const analysisText = analysisLabels.join(", ");
		return {
			rows: rows,
			testingLabels: testingLabels,
			analysisLabels: analysisLabels,
			analysisText: analysisText,
			analysisGroups: analysisGroups,
			mengmonster: unique(rows.map(row => row.name)).join(", "),
			pfas: /pfas/i.test(analysisText),
			pfoa: /pfoa/i.test(analysisText),
			pfos: /pfos/i.test(analysisText)
		};
	}
	function testingSummaryForSample(sample, context, testingMap, cache) {
		return cachedByObject(cache && cache.testingSummaries, sample, () =>
			createTestingSummary(testingRowsForSample(sample, context, testingMap), cache && cache.opts));
	}
	function applyTestingColumns(values, columns, summary) {
		const info = testingColumnsFor(columns);
		info.flags.forEach(column => {
			const judgments = unique(summary.rows.reduce((all, row) => all.concat((row.sampleConclusions || (row.conclusions || [])
				.filter(BotovaTesting.isSampleTestingConclusion))
				.filter(conclusion => {
					const origin = (row.sampleOrigins || []).find(item => item.conclusion === conclusion);
					const code = origin && origin.code ? "T" + String(origin.code).replace(/^T/i, "") : "";
					return hasTestingLabel([testingConclusionLabel(conclusion) || code], column);
				})
				.map(conclusion => BotovaTesting.toetsoordeelOfConclusion(conclusion))
				.filter(Boolean).map(judgment => judgment.Omschrijving || judgment.Waarde || "")), []));
			values[column] = judgments.join(", ");
		});
		info.parameters.forEach(column => {
			const toets = column.replace(/_Parameter$/, "");
			values[column] = hasTestingLabel(summary.testingLabels, toets) ? summary.analysisLabels.join(", ") : "";
		});
	}
	function matrixOf(sample, layer) {
		return displayLabelOfValue(get("imsikb0101:matrix", sample) || get("matrix", sample)) ||
			displayLabelOfValue(get("spec:materialClass", sample) || get("immetingen:materialClass", sample)) ||
			materialLabelOf(sample) ||
			materialLabelOf(layer);
	}
	function sampleMatrixOf(sample) {
		for(const field of sampleMatrixFields) {
			const value = get(field, sample);
			const label = plainLabel(value);
			if(!label) continue;
			const compartment = codeOf(value, "compartiment");
			const kind = compartmentKinds[compartment] ?? sampleMatrixKinds[label.toLowerCase()] ?? "other";
			return { label, kind };
		}
		return null;
	}
	function legacySampleSheetName(sample, layer) {
		const text = [specimenTypeOf(sample), matrixOf(sample, layer), materialLabelOf(layer), materialLabelOf(sample)]
			.join(" ").toLowerCase();
		if(/bouwstof|puin|granulaat|steen|beton|baksteen/.test(text)) return "1005_Bouwstoffen";
		if(/waterbodem|slib|oppervlaktewater|water/.test(text)) return "1003_Waterbodem";
		return "1002_Landbodem";
	}
	function samplePlacement(sample, parts, profile, interval, layer, context, cache) {
		let matrix = sampleMatrixOf(sample);
		const matrices = parts.filter(part => part !== sample).map(sampleMatrixOf);
		if(!matrix || matrix.kind === "soilOrSediment") {
			const specific = matrices.filter(value => value && value.kind !== "soilOrSediment");
			if(specific.length && (specific.length !== matrices.length ||
				specific.some(value => value.kind !== specific[0].kind || value.label !== specific[0].label))) {
				return { reason: "deelmonsters hebben geen eenduidige matrix" };
			}
			matrix = specific[0] || matrix || (matrices.every(Boolean) ? matrices[0] : null);
		}
		if(!matrix) return { reason: "matrix of compartiment ontbreekt of is onbekend" };
		const { kind, label } = matrix;
		if(kind === "other") return { reason: "geen BKN-monsterblad voor " + label };
		if(kind !== "soilOrSediment") return { sheet: sampleSheetByMatrix[kind], matrix: label };

		const hasIdentifiedAsbestosMaterial = [sample].concat(parts).some(target => {
			const properties = target["imsikb0101:asbestos"] ?? target.asbestos;
			return arrX(properties).filter(Boolean).some(value => {
				const composition = value["imsikb0101:AsbestosComposition"] ?? value.AsbestosComposition ?? value;
				return codeOf(composition["imsikb0101:asbestosContainingMaterial"] ?? composition.asbestosContainingMaterial,
					"asbesthoudendmateriaal") !== null;
			});
		});
		if(hasIdentifiedAsbestosMaterial) return { reason: "asbesthoudend materiaal met compartiment Bodem/Sediment" };

		const description = layerDescription(layer && layer.target, context, cache);
		const point = profile && profile.borehole;
		const pointType = codeOf(point && (point["immetingen:measurementObjectType"] ??
			point["imsikb0101:measurementObjectType"] ?? point.measurementObjectType), "meetobjectsoort");
		if(pointType === 9 || /^slib$/i.test(description.soil)) {
			return { sheet: sampleSheetByMatrix.sediment, matrix: "Waterbodem" };
		}
		if(description.soil === "Puin") {
			return layer.upper <= interval.upper && layer.lower >= interval.lower ?
				{ sheet: sampleSheetByMatrix.building, matrix: label, building: description.soil } :
				{ reason: "monstertraject valt slechts deels in een puinlaag" };
		}
		if(pointType === 1 || description.soil) {
			return { sheet: sampleSheetByMatrix.ground, matrix: "Grond" };
		}
		return { reason: "Bodem/Sediment zonder voldoende gegevens voor landbodem of waterbodem" };
	}
	function projectMeasurementReferences(project) {
		return project && (project["imsikb0101:measurementObjects"] ?? project.measurementObjects);
	}
	function resolveMeasurementPoints(references, points, objectIndex) {
		const selected = new Map();
		arrX(references).forEach(reference => {
			const target = objectIndex[normalizedReference(reference)];
			[target, reference].concat(xlinkResolvedTargetsOf(reference)).forEach(value => {
				if(points.has(value)) selected.set(value, points.get(value));
				measurementTypes.forEach(({ name, keys }) => {
					DocumentModel.collectDirectObjectsForKeys(value, keys)
						.forEach(point => selected.set(point, name));
				});
			});
		});
		return selected;
	}
	function projectMeasurementPoints(context) {
		const points = new Map();
		measurementTypes.forEach(({ name, group, keys }) => {
			const objects = group ? context.objects[group] || context[group] || [] :
				context.model ? context.model.collect(keys) : [];
			objects.forEach(point => points.set(point, name));
		});
		const project = projectOf(context);
		const references = projectMeasurementReferences(project);
		if(references != null) return resolveMeasurementPoints(references, points, context.objectIndex);
		if(!project) return points;

		const otherPoints = new Set();
		(context.objects.projects || []).slice(1).forEach(other => {
			resolveMeasurementPoints(projectMeasurementReferences(other), points, context.objectIndex)
				.forEach((_type, point) => otherPoints.add(point));
		});
		const projectIds = idKeysOf(project);
		points.forEach((_type, point) => {
			const owners = arrX(point["imsikb0101:usedInProject"] ?? point.usedInProject).map(normalizedReference).filter(Boolean);
			if(owners.length ? !owners.some(id => projectIds.includes(id)) : otherPoints.has(point)) points.delete(point);
		});
		return points;
	}
	function collectLeanProfiles(result, opts) {
		opts = opts || {};
		const timer = opts.timer;
		const xml = xmlOfResult(result);
		const version = Profiles.sikbVersionOf(result || {}, xml);
		if(Profiles.legacySikbVersionOf(xml) || (!isNaN(version) && version <= 10)) {
			return timer ? timer.measure("collectBoreholeProfiles:legacy", () => Profiles.collectBoreholeProfiles(result)) :
				Profiles.collectBoreholeProfiles(result);
		}
		const context = timer ? timer.measure("createSikbPreviewContext", () => Profiles.createSikbPreviewContext(result)) :
			Profiles.createSikbPreviewContext(result);
		if(!context || !context.xml) return { profiles: [], context: null };
		const profiles = [];
		const collect = () => {
			projectMeasurementPoints(context).forEach((type, point) => {
				const index = profiles.length;
				profiles.push({
					borehole: point,
					name: featureNameOf(point, sf("%s %d", type, index + 1)),
					sortIndex: index,
					intervals: Profiles.collectBoreholeProfileIntervals(point, context.xml, context.objectIndex, context)
				});
			});
		};
		if(timer) timer.measure("collectLeanProfileIntervals", collect);
		else collect();
		profiles.sort((left, right) => compareNaturalCodes(left.name, right.name) || ((left.sortIndex || 0) - (right.sortIndex || 0)));
		return { profiles: profiles, context: context };
	}
	function veldonderzoekRows(profiles, context, cache) {
		const columns = sheetByName["1001_Veldonderzoek"].columns;
		return profiles.reduce((rows, profile) => {
			const coordinate = coordinateOf(profile.borehole, cache);
			(profile.intervals || []).filter(interval => interval.kind === "Laag").forEach(interval => {
				const values = baseIntervalValues(profile, interval, interval.target, context, cache);
				const { additions, details } = layerDescription(interval.target, context, cache);
				values.X = coordinate ? Math.round(coordinate[0] * 1000) / 1000 : "";
				values.Y = coordinate ? Math.round(coordinate[1] * 1000) / 1000 : "";
				values["Toevoeging 1"] = additions[0] || "";
				values["Toevoeging 2"] = additions[1] || "";
				values["Toevoeging 3"] = additions[2] || "";
				values["Bzb 1"] = details[0] || "";
				values["Bzb 2"] = details[1] || "";
				values["Bzb 3"] = details[2] || "";
				values["Bzb 4"] = details[3] || "";
				values.Bzb5 = details[4] || "";
				values.Bzb6 = details[5] || "";
				values.Bzb7 = details[6] || "";
				values.Geurwaarneming = characteristicResults(interval.target, context, /geur/i, cache).join(", ");
				values.Olie_water_reactie = characteristicResults(interval.target, context, /olie|water.*reactie|olie.*water/i, cache).join(", ");
				rows.push(sheetRow(columns, values));
			});
			return rows;
		}, []);
	}
	function addFieldSampleRows(rowsBySheet, profiles, context, testingMap, cache, representedSamples) {
		profiles.forEach(profile => {
			(profile.intervals || []).filter(interval => interval.kind === "Monster").forEach(interval => {
				const sample = interval.target;
				if(representedSamples.has(sample)) return;
				const layer = containingLayer(profile, interval, cache);
				const matrix = sampleMatrixOf(sample) || {};
				const placement = {
					sheet: context && !context.legacy ? sampleSheetByMatrix[matrix.kind] : legacySampleSheetName(sample, layer),
					matrix: matrix.label
				};
				const sheetName = placement.sheet;
				if(!sheetName || (sheetName === "1002_Landbodem" && context && !context.legacy)) return;
				const sheet = sheetByName[sheetName];
				const values = baseIntervalValues(profile, interval, layer && layer.target, context, cache);
				const coordinate = coordinateOf(profile.borehole, cache);
				values.X = coordinate ? Math.round(coordinate[0] * 1000) / 1000 : "";
				values.Y = coordinate ? Math.round(coordinate[1] * 1000) / 1000 : "";
				const summary = testingSummaryForSample(sample, context, testingMap, cache);
				values.Deelmonster = featureNameOf(sample, interval.label || "");
				values.Mengmonster = sheetName === "1002_Landbodem" ? featureNameOf(sample, "") : summary.mengmonster;
				if(sheetName === "1002_Landbodem" && !values.Mengmonster) return;
				values.Matrix = placement.matrix;
				values.Analysepakket = summary.analysisGroups.join(", ");
				if(sheetName === "1005_Bouwstoffen") values.Bouwstof = placement.building || values.Matrix;
				applyTestingColumns(values, sheet.columns, summary);
				values.Mengmonster_PFAS = summary.pfas ? values.Mengmonster || "x" : "";
				values.PFAS_Overig = summary.pfas ? "x" : "";
				values.SOM_PFOA = summary.pfoa ? "x" : "";
				values.SOM_PFOS = summary.pfos ? "x" : "";
				rowsBySheet[sheetName].push(sheetRow(sheet.columns, values));
			});
		});
	}
	function addAnalysisSampleRows(rowsBySheet, profiles, context, report, testingMap, cache, representedSamples) {
		const samples = SampleReport.sourceRows(report);
		if(!samples.length) return;
		const byPoint = new Map(profiles.map(profile => [profile.borehole, profile]));
		// Recognize links outside the project so those samples are not treated
		// as standalone. Only selected points provide exported intervals.
		const points = new Set(context.boreholes.concat(context.objects.trenches || [], Array.from(byPoint.keys())));
		const graph = Profiles.fieldworkGraph(Object.assign({}, context, {
			boreholes: Array.from(points), boreholeIndex: null, fieldworkGraph: null
		}));
		const unplaced = [];
		samples.forEach(row => {
			const sample = row.sample;
			const name = featureNameOf(sample, "");
			if(!name) return;
			representedSamples.add(sample);
			const testingRows = testingRowsForSample(sample, null, testingMap);
			const summary = createTestingSummary(testingRows.length ? testingRows : [row], cache.opts);
			const links = graph.resolve(sample).samplesByBorehole;
			const add = (profile, interval, parts) => {
				const layer = profile && containingLayer(profile, interval, cache);
				const soilLayer = layer && layer.target;
				parts.forEach(part => representedSamples.add(part));
				const placement = samplePlacement(sample, parts, profile, interval, layer, context, cache);
				if(!placement.sheet) {
					unplaced.push({ monster: name, meetpunt: profile ? profile.name : "",
						vanCmMv: interval.upper, totCmMv: interval.lower, reden: placement.reason });
					return;
				}
				const columns = sheetByName[placement.sheet].columns;
				const values = profile ? baseIntervalValues(profile, interval, soilLayer, context, cache) : {
					Van_m_mv_wl: depthM(interval.upper),
					Tot_m_mv_wl: depthM(interval.lower)
				};
				const coordinate = profile && coordinateOf(profile.borehole, cache);
				if(coordinate) {
					values.X = Math.round(coordinate[0] * 1000) / 1000;
					values.Y = Math.round(coordinate[1] * 1000) / 1000;
				}
				values.Deelmonster = unique(parts.map(target => featureNameOf(target, ""))).join(", ");
				values.Mengmonster = name;
				values.Matrix = placement.matrix;
				if(placement.sheet === "1005_Bouwstoffen") values.Bouwstof = placement.building || placement.matrix;
				values.Analysepakket = summary.analysisGroups.join(", ");
				applyTestingColumns(values, columns, summary);
				values.Mengmonster_PFAS = summary.pfas ? name : "";
				values.PFAS_Overig = summary.pfas ? "x" : "";
				values.SOM_PFOA = summary.pfoa ? "x" : "";
				values.SOM_PFOS = summary.pfos ? "x" : "";
				rowsBySheet[placement.sheet].push(sheetRow(columns, values));
			};
			if(!links.size) {
				add(null, { upper: upperDepthOf(sample), lower: lowerDepthOf(sample) }, [sample]);
				return;
			}
			links.forEach((targets, point) => {
				const profile = byPoint.get(point);
				if(!profile) return;
				const parts = targets.filter(target => target !== sample);
				const intervals = new Map();
				(parts.length ? parts : [sample]).forEach(target => {
					const interval = profile.intervals.find(item => item.kind === "Monster" && item.target === target) ||
						{ target: target, upper: upperDepthOf(target), lower: lowerDepthOf(target) };
					const key = [interval.upper, interval.lower].join("/");
					if(!intervals.has(key)) intervals.set(key, { interval: interval, parts: [] });
					intervals.get(key).parts.push(target);
				});
				intervals.forEach(({ interval, parts }) => add(profile, interval, parts));
			});
		});
		if(unplaced.length && typeof cache.opts.warn === "function") {
			cache.opts.warn({
				message: "Geen passend BKN-monsterblad voor " + unplaced.length + " monsterregel(s)",
				monsters: unplaced
			});
		}
	}
	function contourRows(context, testingMap, cache) {
		const sheet = sheetByName["1007_Verontreinigingscontouren"];
		const contours = cache && cache.contours ? cache.contours : collectObjectsForKeys(context && context.xml, [
			"imsikb0101:ContaminationInformation", "ContaminationInformation"
		]);
		if(cache) cache.contours = contours;
		return contours.map(contour => {
			const summary = testingSummaryForSample(contour, context, testingMap, cache);
			const values = {
				GIS_VlakNaam: featureNameOf(contour, ""),
				Mengmonsters: summary.mengmonster,
				Boringen: "",
				Grondsoort: characteristicResults(contour, context, /grondsoort|bodemsoort/i, cache).join(", "),
				Van_m_mv_wl: depthM(upperDepthOf(contour)),
				Tot_m_mv_wl: depthM(lowerDepthOf(contour)),
				Matrix: matrixOf(contour)
			};
			applyTestingColumns(values, sheet.columns.concat(["T130"]), summary);
			values.Asbest = /asbest/i.test([summary.analysisText, displayLabelOfValue(contour)].join(" ")) ? "x" : "";
			return sheetRow(sheet.columns, values);
		});
	}
	function collectReport(result, context, opts) {
		opts = opts || {};
		return SampleReport.collectReport(result, context, {
			compareNaturalCodes: opts.compareNaturalCodes || compareNaturalCodes,
			isAnalysisSample: opts.isAnalysisSample || isAnalysisSample,
			resolveGmlId: opts.resolveGmlId || null,
			warn: opts.warn
		});
	}
	function createRows(result, opts) {
		opts = opts || {};
		const timer = opts.timer;
		const collection = collectLeanProfiles(result, opts);
		const context = collection.context;
		const profiles = collection.profiles || [];
		const cache = createExportCache(context, opts);
		const report = context && !context.legacy ? (timer ?
			timer.measure("collectSikbSampleTestingReport", () => collectReport(result, context, opts)) :
			collectReport(result, context, opts)) : null;
		const externalReport = opts.testingDocs && opts.testingDocs.length ? AnalysisReport.buildReport(result, opts.testingDocs) : null;
		const testingMap = timer ? timer.measure("bknTestingRowsBySample", () => testingRowsBySample(report, externalReport)) : testingRowsBySample(report, externalReport);
		const sampleRows = { "1002_Landbodem": [], "1003_Waterbodem": [], "1005_Bouwstoffen": [] };
		const collectSamples = () => {
			const representedSamples = new Set();
			if(context && !context.legacy) {
				addAnalysisSampleRows(sampleRows, profiles, context, report, testingMap, cache, representedSamples);
			}
			addFieldSampleRows(sampleRows, profiles, context, testingMap, cache, representedSamples);
			Object.values(sampleRows).forEach(rows => rows.sort((left, right) =>
				compareNaturalCodes(left.Boornaam, right.Boornaam) ||
				left.Van_m_mv_wl - right.Van_m_mv_wl || left.Tot_m_mv_wl - right.Tot_m_mv_wl ||
				compareNaturalCodes(left.Mengmonster, right.Mengmonster)));
		};
		if(timer) timer.measure("bknSampleRowsBySheet", collectSamples);
		else collectSamples();
		return {
			"1001_Veldonderzoek": timer ? timer.measure("bknVeldonderzoekRows", () => veldonderzoekRows(profiles, context, cache)) :
				veldonderzoekRows(profiles, context, cache),
			"1002_Landbodem": sampleRows["1002_Landbodem"],
			"1003_Waterbodem": sampleRows["1003_Waterbodem"],
			"1005_Bouwstoffen": sampleRows["1005_Bouwstoffen"],
			"1007_Verontreinigingscontouren": context && !context.legacy ? (timer ?
				timer.measure("bknContourRows", () => contourRows(context, testingMap, cache)) :
				contourRows(context, testingMap, cache)) : []
		};
	}
	function createBoskalisRows(rows) {
		const sourceNames = ["1001_Veldonderzoek", "1002_Landbodem", "1003_Waterbodem", null,
			"1005_Bouwstoffen", null, "1007_Verontreinigingscontouren", null];
		const result = {};
		boskalisSheets.forEach((sheet, index) => {
			result[sheet.name] = (rows[sourceNames[index]] || []).map(row => {
				const values = Object.assign({}, row, {
					Deellocatie: "",
					Maaiveldhoogte_NAP: row.Maaiveldhoogte_NAP_m,
					Van_cm_mv: row.Van_m_mv_wl === "" || row.Van_m_mv_wl == null ? "" : Math.round(row.Van_m_mv_wl * 100000) / 1000,
					Tot_cm_mv: row.Tot_m_mv_wl === "" || row.Tot_m_mv_wl == null ? "" : Math.round(row.Tot_m_mv_wl * 100000) / 1000,
					Van_NAP: row.Van_NAP_m, Tot_NAP: row.Tot_NAP_m,
					GIS_ICONTOUR: row.GIS_VlakNaam, Mengmonster: row.Mengmonster || row.Mengmonsters,
					Landbodem_T130: row.T130, Waterbodem_T103a: row.T103a
				});
				values.Van_cm_mv_wl = values.Van_cm_mv;
				values.Tot_cm_mv_wl = values.Tot_cm_mv;
				["Mengmonster_PFAS", "PFAS_Overig", "SOM_PFOA", "SOM_PFOS"].forEach(key => {
					if(values[key] === "x") values[key] = "";
				});
				return sheetRow(sheet.columns, values);
			});
		});
		return result;
	}
	function createV202612Rows(rows) {
		const result = {};
		v202612Sheets.forEach(sheet => {
			result[sheet.name] = (rows[sheet.name] || []).map(row => {
				const values = {};
				sheet.columns.forEach(column => {
					// The legacy contour rows list all analyses for a test, without identifying the deciding parameters.
					if(!column.endsWith("_Parameter")) values[column] = row[v202612ColumnSources[column] || column];
				});
				["Mengmonster_PFAS", "PFAS_Overig", "SOM_PFOA", "SOM_PFOS", "Asbest"].forEach(column => {
					if(values[column] === "x") values[column] = "";
				});
				return sheetRow(sheet.columns, values);
			});
		});
		return result;
	}
	async function formatV202612Workbook(bytes, rowsBySheet, encodeColumn) {
		// SheetJS Community Edition writes the cell values and widths. Add the template's
		// frozen headers and fills to its OOXML package without importing the example rows.
		const archive = await require("jszip").loadAsync(bytes);
		const stylesPath = "xl/styles.xml";
		let styles = await archive.file(stylesPath).async("string");
		function appendStyles(tag, entries) {
			const pattern = new RegExp(`<${tag} count="(\\d+)">([\\s\\S]*?)</${tag}>`);
			let firstIndex;
			styles = styles.replace(pattern, (_, count, content) => {
				firstIndex = Number(count);
				return `<${tag} count="${firstIndex + entries.length}">${content}${entries.join("")}</${tag}>`;
			});
			if(firstIndex === undefined) throw new Error(`Ontbrekende Excel-opmaak: ${tag}`);
			return firstIndex;
		}
		const palette = new Set(["00FF00", "FFFF00"]);
		v202612Sheets.forEach(sheet => Object.values(sheet.judgmentColors || {}).forEach(colors => {
			Object.values(colors).forEach(color => palette.add(color));
		}));
		const colors = Array.from(palette);
		const font = appendStyles("fonts", ["<font><b/><sz val=\"10\"/><name val=\"Arial\"/></font>"]);
		const firstFill = appendStyles("fills", colors.map(color =>
			`<fill><patternFill patternType="solid"><fgColor rgb="FF${color}"/><bgColor indexed="64"/></patternFill></fill>`));
		const style = (fontId, fillId, formatId = 0) =>
			`<xf numFmtId="${formatId}" fontId="${fontId}" fillId="${fillId}" borderId="0" xfId="0"` +
			`${fontId ? ' applyFont="1"' : ""}${fillId ? ' applyFill="1"' : ""}${formatId ? ' applyNumberFormat="1"' : ""}/>`;
		const firstCellStyle = appendStyles("cellXfs", [style(font, 0), style(0, 0, 2),
			style(font, firstFill), style(font, firstFill + 1)].concat(colors.map((_, index) => style(0, firstFill + index))));
		const judgmentStyles = new Map(colors.map((color, index) => [color, firstCellStyle + 4 + index]));
		archive.file(stylesPath, styles);

		const pane = '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' +
			'<selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews>';
		await Promise.all(v202612Sheets.map(async (sheet, index) => {
			const worksheetPath = `xl/worksheets/sheet${index + 1}.xml`;
			const columns = new Map(sheet.columns.map((column, colIndex) => [encodeColumn(colIndex), column]));
			const yellow = new Set(sheet.yellowHeaders);
			const rows = rowsBySheet[sheet.name];
			const colors = sheet.judgmentColors || {};
			let xml = await archive.file(worksheetPath).async("string");
			if(/<sheetViews\b/.test(xml)) xml = xml.replace(/<sheetViews\b[^>]*>[\s\S]*?<\/sheetViews>/, pane);
			else xml = xml.replace(/(?=<(?:sheetFormatPr|cols|sheetData)\b)/, pane);
			xml = xml.replace(/<c\b([^>]*\br="([A-Z]+)(\d+)"[^>]*?)(\/?)>/g, (cell, attributes, letter, rowNumber, closing) => {
				const column = columns.get(letter);
				let styleIndex;
				if(column && rowNumber === "1") {
					styleIndex = firstCellStyle + (letter === "A" ? 2 : yellow.has(column) ? 3 : 0);
				} else if(column) {
					const value = rows[Number(rowNumber) - 2][column];
					if(typeof value === "number" && sheet.numberFormats && sheet.numberFormats[letter] === "0.00") {
						styleIndex = firstCellStyle + 1;
					} else if(colors[column] && typeof value === "string") {
						styleIndex = judgmentStyles.get(colors[column][value.trim()]);
					}
				}
				return styleIndex === undefined ? cell : `<c${attributes.replace(/\s+s="\d+"/, "")} s="${styleIndex}"${closing}>`;
			});
			archive.file(worksheetPath, xml);
		}));
		return archive.generateAsync({ type: "uint8array", compression: "DEFLATE" });
	}

	return {
		sheets: sheets,
		boskalisSheets: boskalisSheets,
		v202612Sheets: v202612Sheets,
		createBoskalisRows: createBoskalisRows,
		createV202612Rows: createV202612Rows,
		formatV202612Workbook: formatV202612Workbook,
		sheetByName: sheetByName,
		createRows: createRows,
		collectLeanProfiles: collectLeanProfiles,
		createTestingSummary: createTestingSummary,
		applyTestingColumns: applyTestingColumns
	};
});
