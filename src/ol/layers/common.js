define(function(require) {
	const ol = require("ol");
	const DocumentModel = require("../../DocumentModel");
	const Geometry = require("../geometry");

	const arrX = Geometry.arrX;
	const textOf = value => {
		if(value === undefined || value === null) return "";
		if(typeof value === "string" || typeof value === "number") return "" + value;
		for(const key of ["#text", "_Data", "_data", "text", "value"]) {
			const text = value[key];
			if(text !== undefined && text !== null && text !== "") {
				return typeof text === "number" ? String(text) : text;
			}
		}
		return "";
	};
	const modelOfResult = result => DocumentModel.from(result);
	const xmlOfResult = result => modelOfResult(result).root;
	const rawXmlOfResult = result => modelOfResult(result).xml;
	const normalizedReference = value => {
		if(value === undefined || value === null) return "";
		if(typeof value === "string" || typeof value === "number") return String(value).replace(/^#/, "");

		const href = value["@_xlink:href"] || value["@xlink:href"] || value["xlink:href"] || value.href;

		return href ? String(href).replace(/^#/, "") : "";
	};

	const createSeenObjects = () => [];
	const hasSeenObject = (seen, obj) => seen.indexOf(obj) !== -1;
	const addSeenObject = (seen, obj) => seen.push(obj);

	const collectValuesForKeys = (obj, keys, values, seen) => {
		values = values || [];
		seen = seen || new WeakSet();

		if(obj && typeof obj === "object") {
			const weakSeen = seen instanceof WeakSet;
			if(weakSeen ? seen.has(obj) : hasSeenObject(seen, obj)) return values;
			if(weakSeen) seen.add(obj);
			else addSeenObject(seen, obj);
			if(obj instanceof Array) {
				obj.forEach(value => collectValuesForKeys(value, keys, values, seen));
			} else {
				Object.keys(obj).forEach(key => {
					if(keys.indexOf(key) !== -1) values.push(obj[key]);
					collectValuesForKeys(obj[key], keys, values, seen);
				});
			}
		}

		return values;
	};

	const collectObjectsForKeys = (obj, keys, values, seen) => {
		values = values || [];
		seen = seen || new WeakSet();

		if(obj && typeof obj === "object") {
			const weakSeen = seen instanceof WeakSet;
			if(weakSeen ? seen.has(obj) : hasSeenObject(seen, obj)) return values;
			if(weakSeen) seen.add(obj);
			else addSeenObject(seen, obj);
			if(obj instanceof Array) {
				obj.forEach(value => collectObjectsForKeys(value, keys, values, seen));
			} else {
				Object.keys(obj).forEach(key => {
					if(keys.indexOf(key) !== -1) {
						arrX(obj[key]).forEach(value => values.indexOf(value) === -1 && values.push(value));
					}
					collectObjectsForKeys(obj[key], keys, values, seen);
				});
			}
		}

		return values;
	};
	const collectDirectObjectsForKeys = (obj, keys, values) => {
		return DocumentModel.collectDirectObjectsForKeys(obj, keys, values);
	};

	const get = (path, obj) => typeof js !== "undefined" && js.get ? js.get(path, obj) : undefined;

	const idKeysOf = obj => {
		if(!obj || typeof obj !== "object") return [];

		const measurementIdentification = obj["immetingen:identification"];
		const sikbIdentification = obj["imsikb0101:identification"];
		const measurementId = measurementIdentification == null ? undefined :
			measurementIdentification["immetingen:NEN3610ID"];
		const sikbId = sikbIdentification == null ? undefined : sikbIdentification["immetingen:NEN3610ID"];
		const directId = obj["immetingen:NEN3610ID"];

		const keys = [
			obj["@_gml:id"],
			obj["@gml:id"],
			obj["gml:id"],
			obj.gml_id,
			textOf(measurementIdentification),
			textOf(sikbIdentification),
			textOf(measurementId == null ? undefined : measurementId["immetingen:lokaalID"]),
			textOf(sikbId == null ? undefined : sikbId["immetingen:lokaalID"]),
			textOf(directId == null ? undefined : directId["immetingen:lokaalID"]),
			textOf(obj["immetingen:lokaalID"]),
			textOf(obj["lokaalID"]),
			textOf(obj["immetingen:name"]),
			textOf(obj["imsikb0101:name"]),
			textOf(obj["name"]),
			obj["@_id"],
			obj["@id"],
			obj.id
		].map(textOf).filter(Boolean);

		return keys.concat(keys.map(key => "#" + key));
	};

	const objectKeyOf = obj => idKeysOf(obj)[0] || "";

	const indexObjects = objects => {
		const index = {};

		objects.forEach(obj => {
			idKeysOf(obj).forEach(id => {
				if(index[id] === undefined) index[id] = obj;
			});
		});

		return index;
	};

	const firstValueForKeys = (obj, keys) => {
		const seen = new WeakSet();
		let found;
		const visit = value => {
			if(!value || typeof value !== "object" || seen.has(value)) return false;
			seen.add(value);
			if(value instanceof Array) return value.some(visit);
			return Object.keys(value).some(key => {
				const child = value[key];
				if(keys.indexOf(key) !== -1) {
					const candidate = arrX(child)[0];
					if(candidate !== undefined && candidate !== null) {
						found = candidate;
						return true;
					}
				}
				return visit(child);
			});
		};
		visit(obj);
		return found;
	};

	const relationEntriesOf = obj => collectObjectsForKeys(obj, [
		"immetingen:relatedObservation",
		"imsikb0101:relatedObservation",
		"relatedObservation",
		"immetingen:sampledFeature",
		"imsikb0101:sampledFeature",
		"sampledFeature",
		"immetingen:featureOfInterest",
		"imsikb0101:featureOfInterest",
		"featureOfInterest",
		"immetingen:relatedSamplingFeature",
		"imsikb0101:relatedSamplingFeature",
		"relatedSamplingFeature"
	]);

	const relationTargetsOf = obj => relationEntriesOf(obj).map(entry => normalizedReference(entry))
		.filter(Boolean);

	const xlinkResolvedTargetsOf = (obj, lookup) => relationTargetsOf(obj)
		.map(id => lookup[id])
		.filter(Boolean);

	const objectTypeOf = (obj, fallback) => {
		if(!obj || typeof obj !== "object") return fallback || "Object";

		const keys = Object.keys(obj);
		const typedKey = keys.filter(key => !/^@|#/.test(key) && /:/.test(key))[0];

		return typedKey ? typedKey.replace(/^.*:/, "") : (fallback || "Object");
	};

	const featureNameOf = (obj, fallback) => {
		const name = firstValueForKeys(obj, [
			"immetingen:name",
			"imsikb0101:name",
			"immetingen:naam",
			"imsikb0101:naam",
			"name",
			"naam",
			"gml:name",
			"brocommon:name",
			"brocommon:identification"
		]);

		return textOf(name) || textOf(get("code", obj)) || obj.gml_id || objectKeyOf(obj) || fallback || "";
	};

	const featureMembersOf = xml => {
		return DocumentModel.featureMembersOf(xml);
	};
	const featureMemberIndexForContext = context => {
		if(context.featureMemberIndex) return context.featureMemberIndex;

		const index = {};
		const members = featureMembersOf(context && context.xml);

		members.forEach(member => {
			if(!member || typeof member !== "object") return;
			Object.keys(member).forEach(key => {
				if(/^@|#/.test(key)) return;
				arrX(member[key]).forEach(value => {
					if(value && typeof value === "object") {
						(index[key] || (index[key] = [])).push(value);
					}
				});
			});
		});

		context.featureMemberIndex = index;
		return index;
	};
	const collectObjectsFromFeatureMemberIndex = (context, keys) => {
		const index = featureMemberIndexForContext(context);
		const values = [];

		(keys || []).forEach(key => {
			arrX(index[key]).forEach(value => {
				if(values.indexOf(value) === -1) values.push(value);
			});
		});

		return values;
	};
	const collectObjectsForSpec = (result, spec, context) => {
		context = context || createLayerContext(result);

		return context.model.collect(spec.keys || []);
	};

	const createLayerContext = result => {
		const model = modelOfResult(result);

		return {
			model: model,
			xml: model.root,
			rawXml: model.xml,
			objects: null,
			objectIndex: null,
			featureMemberIndex: null,
			geometryCache: model.geometryCache || Geometry.createGeometryCache()
		};
	};

	const collectIndexedObjects = (context, extraObjects) => {
		context.objects = context.objects || [];
		context.objectIndex = context.objectIndex || {};

		arrX(extraObjects).forEach(obj => {
			if(context.objects.indexOf(obj) === -1) context.objects.push(obj);
		});

		const index = indexObjects(context.objects);
		Object.keys(index).forEach(key => {
			context.objectIndex[key] = index[key];
		});

		return context.objects;
	};

	const resolveRelationTargets = (context, obj, fallbackObjects) => {
		if(!context.objectIndex) {
			collectIndexedObjects(context, fallbackObjects || []);
		}

		return relationTargetsOf(obj).map(id => context.objectIndex[id]).filter(Boolean);
	};

	const createFeature = (obj, type, index, geometry, context) => {
		geometry = geometry || Geometry.cachedOpenLayersGeometryFrom(context, obj);
		if(!geometry) return null;

		const name = featureNameOf(obj, type + " " + (index + 1));
		const feature = new ol.Feature({ geometry });

		feature.set("name", name);
		feature.set("sikb:type", type);
		feature.set("sikb:name", name);
		feature.set("sikb:id", objectKeyOf(obj));
		feature.set("sikb:object", obj);
		feature.set("hint", typeof js !== "undefined" && js.sf ?
			js.sf("<b>%H</b><br><span class='muted'>%H</span>", name, type) :
			"<b>" + name + "</b><br><span class='muted'>" + type + "</span>");

		return feature;
	};

	const collectFeaturesForSpec = (result, spec, opts) => {
		const context = opts && opts.context || createLayerContext(result);
		const objects = collectObjectsForSpec(result, spec, context);

		collectIndexedObjects(context, objects);

		return objects.map((obj, index) => {
			const feature = (spec.createFeature || createFeature)(obj, spec.name, index, Geometry.cachedOpenLayersGeometryFrom(context, obj), context);

			if(feature) {
				feature.set("sikb:layerKey", spec.key || spec.name);
				feature.set("sikb:spec", spec);
				(spec.keys || []).concat([spec.key]).filter(Boolean).forEach(key => feature.set(key, obj));
			}

			return feature;
		}).filter(Boolean);
	};

	const styleWith = (fillColor, strokeColor, radius) => new ol.style.Style({
		image: new ol.style.Circle({
			radius: radius || 6,
			fill: new ol.style.Fill({ color: fillColor }),
			stroke: new ol.style.Stroke({ color: strokeColor || "#ffffff", width: 2 })
		}),
		fill: new ol.style.Fill({ color: fillColor.replace(/,\s*[\d.]+\)$/, ", 0.16)") }),
		stroke: new ol.style.Stroke({ color: strokeColor || fillColor, width: 2 })
	});

	const textLabelOfNode = node => {
		try {
			const text = node && node.getText ? node.getText() : "";
			if(typeof text === "string") {
				return text.replace(/\s*\(\d+\)\s*$/, "");
			}
		} catch(e) {
			// Best-effort bridge for optional VCL layer tree integration.
		}
		return "";
	};

	const countNodeOf = layerNode => layerNode && layerNode.getControls ? layerNode.getControls().filter(control => textLabelOfNode(control) === "Aantal")[0] : null;
	const countOfLayerNode = layerNode => {
		const node = countNodeOf(layerNode);
		const text = node && node.getText ? node.getText() : "";
		const match = text && String(text).match(/\((\d+)\)/);

		return match ? parseInt(match[1], 10) : 0;
	};
	const updateDocumentLayerCount = (layerNode, increment) => {
		const node = countNodeOf(layerNode);

		if(node && node.setText) {
			node.setText("Aantal (" + (countOfLayerNode(layerNode) + increment) + ")");
		}
	};

	const findDocumentLayerNode = (OL, info, label) => {
		const layersNode = OL && OL.scope && OL.scope().layers;
		const sourceText = info && info.node && info.node.getText ? info.node.getText() : "";

		if(!layersNode || !layersNode.getControls) return null;

		return layersNode.getControls().filter(node => textLabelOfNode(node) === sourceText)[0] || null;
	};

	const layerKeyForInfo = (info, suffix) => (info && info.node && info.node.hashCode ? info.node.hashCode() : "document") + ":" + suffix;

	const createVectorLayer = (name, title, features, style, legend) => new ol.layer.Vector({
		name,
		source: new ol.source.Vector({ features }),
		style,
		title,
		legend
	});

	const addFeatureLayerToMap = (OL, info, layerInfo, features, style, legend) => {
		if(!features || features.length === 0) return null;

		const layer = createVectorLayer(layerInfo.name, layerInfo.title, features, style, legend);

		layer.set("veldapps:key", layerInfo.key);
		if(OL && OL.getMap) {
			OL.getMap().addLayer(layer);
		}

		const documentNode = findDocumentLayerNode(OL, info, layerInfo.title);
		updateDocumentLayerCount(documentNode, features.length);

		return {
			layer,
			features,
			title: layerInfo.title,
			key: layerInfo.key,
			node: documentNode
		};
	};

	const addSpecToMap = (OL, info, result, spec, opts) => {
		opts = opts || {};

		const features = opts.features || collectFeaturesForSpec(result, spec, opts);

		return addFeatureLayerToMap(OL, info, {
			key: layerKeyForInfo(info, spec.key || spec.name),
			name: spec.name,
			title: spec.title || spec.name
		}, features, spec.style, spec.legend);
	};

	const layerApi = spec => ({
		spec,
		collectObjects: result => collectObjectsForSpec(result, spec),
		collectFeatures: (result, opts) => collectFeaturesForSpec(result, spec, opts || {}),
		addToMap: (OL, info, result, opts) => addSpecToMap(OL, info, result, spec, opts || {}),
		createFeature: (obj, index, context) => (spec.createFeature || createFeature)(obj, spec.name, index || 0, Geometry.cachedOpenLayersGeometryFrom(context, obj), context)
	});

	const directValueForKeys = (obj, keys) => {
		if(!obj || typeof obj !== "object") return undefined;

		for(let i = 0; i < keys.length; i++) {
			if(obj[keys[i]] !== undefined && obj[keys[i]] !== null) {
				return arrX(obj[keys[i]])[0];
			}
		}
		return undefined;
	};

	const depthValueFor = (obj, keys) => {
		const value = firstValueForKeys(obj, keys);

		return value !== undefined && value !== null && (typeof value === "object" || textOf(value) !== "") ? value : null;
	};
	const parseDepthCm = value => {
		if(value === undefined || value === null || value === "") return null;
		if(typeof value === "number") return value;

		let text = textOf(value) || normalizedReference(value);
		let uom = "";

		if(value && typeof value === "object") {
			const depth = directValueForKeys(value, ["immetingen:Depth", "imsikb0101:Depth", "Depth"]) ||
				get("immetingen:Depth", value) ||
				get("imsikb0101:Depth", value) ||
				get("Depth", value) ||
				value;
			const measure = directValueForKeys(depth, ["immetingen:value", "imsikb0101:value", "value"]) ||
				get("immetingen:value", depth) ||
				get("imsikb0101:value", depth) ||
				get("value", depth);

			text = textOf(measure) || textOf(depth) || text;
			uom = textOf(directValueForKeys(measure, ["@_uom", "@uom", "uom"])) ||
				textOf(get("@_uom", measure)) ||
				textOf(get("@uom", measure)) ||
				textOf(get("uom", measure)) ||
				textOf(directValueForKeys(depth, ["@_uom", "@uom", "uom"])) ||
				textOf(get("@_uom", depth)) ||
				textOf(get("@uom", depth)) ||
				textOf(get("uom", depth));
		}

		const match = String(text).replace(",", ".").match(/-?\d+(?:\.\d+)?/);
		if(!match) return null;

		const number = parseFloat(match[0]);
		if(!isFinite(number)) return null;
		if(/\bmm\b/i.test(text) || /Eenheid:id:(?:21|66)\b|eenheid:id:(?:21|66)\b/.test(uom)) return number / 10;
		if(/\bcm\b/i.test(text) || /Eenheid:id:19\b|eenheid:id:19\b/.test(uom)) return number;
		if(/\bm(?:eter)?(?:\b|-mv)/i.test(text) || /Eenheid:id:115\b|eenheid:id:115\b/.test(uom)) return number * 100;
		return number;
	};
	const upperDepthOf = obj => parseDepthCm(depthValueFor(obj, ["immetingen:upperDepth", "imsikb0101:upperDepth", "upperDepth", "upperdepth", "topDepth", "bemonsterdeLaagBovenkant", "bovengrens"]));
	const lowerDepthOf = obj => parseDepthCm(depthValueFor(obj, ["immetingen:lowerDepth", "imsikb0101:lowerDepth", "lowerDepth", "lowerdepth", "bottomDepth", "bemonsterdeLaagOnderkant", "ondergrens"]));
	const depthOf = obj => parseDepthCm(depthValueFor(obj, ["imsikb0101:depth", "immetingen:depth", "depth", "diepte"]));

	return {
		arrX,
		modelOfResult,
		textOf,
		xmlOfResult,
		rawXmlOfResult,
		normalizedReference,
		createSeenObjects,
		hasSeenObject,
		addSeenObject,
		collectValuesForKeys,
		collectObjectsForKeys,
		collectDirectObjectsForKeys,
		idKeysOf,
		objectKeyOf,
		indexObjects,
		firstValueForKeys,
		relationEntriesOf,
		relationTargetsOf,
		xlinkResolvedTargetsOf,
		objectTypeOf,
		featureNameOf,
		collectObjectsForSpec,
		createLayerContext,
		collectIndexedObjects,
		resolveRelationTargets,
		createFeature,
		collectFeaturesForSpec,
		styleWith,
		textLabelOfNode,
		countNodeOf,
		countOfLayerNode,
		updateDocumentLayerCount,
		findDocumentLayerNode,
		layerKeyForInfo,
		createVectorLayer,
		addFeatureLayerToMap,
		addSpecToMap,
		layerApi,
		directValueForKeys,
		depthValueFor,
		parseDepthCm,
		upperDepthOf,
		lowerDepthOf,
		depthOf
	};
});
