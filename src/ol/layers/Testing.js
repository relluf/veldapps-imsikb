define(function(require) {
	const ol = require("ol");
	const Common = require("./common");
	const Sample = require("./Sample");
	const BotovaTesting = require("../../botova/Testing");

	const featureNameOf = Common.featureNameOf;
	const objectKeyOf = Common.objectKeyOf;
	const sourceSamplesCache = new WeakMap();

	const sourceSampleEntriesOf = doc => {
		const xml = Common.xmlOfResult(doc && doc.result || doc);
		if(!xml) return [];
		const cacheable = typeof xml === "object" || typeof xml === "function";
		let entries = cacheable && sourceSamplesCache.get(xml);
		if(!entries) {
			entries = Sample.collectAnalysisSampleLayers(xml);
			if(cacheable) sourceSamplesCache.set(xml, entries);
		}
		return entries.map(entry => Object.assign({}, entry, { document: doc }));
	};
	const sourceSampleEntriesForDocs = docs => (docs || [])
		.map(sourceSampleEntriesOf)
		.reduce((all, entries) => all.concat(entries), []);
	const testingEntriesForDocs = docs => (docs || [])
		.map(BotovaTesting.testingEntriesOf)
		.reduce((all, entries) => all.concat(entries), []);
	const matchTestingItems = (testDocs, sourceDocs) => BotovaTesting.matchTestingEntries(
		testingEntriesForDocs(testDocs),
		sourceSampleEntriesForDocs(sourceDocs)
	);

	const testingLegendForFeatures = features => {
		const byColor = {};

		features.forEach(feature => (feature.get("toetsoordelen") || []).forEach(toetsoordeel => {
			const color = toetsoordeel.Kleur || "transparent";
			const title = toetsoordeelHintLabel(toetsoordeel) || color;

			byColor[color + "/" + title] = { color, title };
		}));

		return Object.keys(byColor).sort().map(key => byColor[key]);
	};
	const toetsoordeelHintLabel = toetsoordeel => {
		const abbreviation = toetsoordeel && toetsoordeel.Afkorting;
		const description = toetsoordeel && toetsoordeel.Omschrijving;

		return abbreviation && description && abbreviation !== description ?
			js.sf("[%s] %s", abbreviation, description) :
			description || abbreviation || "";
	};
	const toetsoordeelSeverity = toetsoordeel => {
		const color = String(toetsoordeel && toetsoordeel.Kleur || "").toLowerCase();
		const text = [
			toetsoordeel && toetsoordeel.Afkorting,
			toetsoordeel && toetsoordeel.Omschrijving,
			toetsoordeel && toetsoordeel.Waarde
		].join(" ").toLowerCase();

		if(/\bgtm\b/.test(text) || /geen\s+toetsoordeel\s+mogelijk/.test(text)) return 0;

		const volgorde = toetsoordeel && parseFloat(toetsoordeel.Volgorde);
		if(isFinite(volgorde)) return volgorde;

		if(/ff00ff|magenta/.test(color) || /interventie|industrie|>\s*i|oi\b/.test(text)) return 40;
		if(/ff0000|red/.test(color)) return 35;
		if(/ffff00|yellow/.test(color) || /wonen|achtergrondwaarde|streefwaarde|oa\b|os\b|>\s*s/.test(text)) return 20;
		if(/00ff33|00ff00|green/.test(color) || /voldoet|<=|\u2264|saw|vaa|<s/.test(text)) return 10;
		return 0;
	};
	const representativeToetsoordeel = toetsoordelen => (toetsoordelen || []).slice()
		.sort((left, right) => toetsoordeelSeverity(right) - toetsoordeelSeverity(left))[0];
	const featureToetsoordeelSeverity = feature => Math.max.apply(Math, (feature.get("toetsoordelen") || [])
		.map(toetsoordeelSeverity)
		.concat([0]));
	const paramGroupToetsoordeelSeverity = paramGroup => Math.max.apply(Math, (paramGroup.features || [])
		.map(featureToetsoordeelSeverity)
		.concat([0]));
	const toetsoordeelColorPriority = toetsoordeel => {
		const color = String(toetsoordeel && toetsoordeel.Kleur || "").toLowerCase();
		if(/ff00ff|magenta/.test(color)) return 4;
		if(/ff0000|ff3333|red/.test(color)) return 3;
		if(/ffff00|yellow/.test(color)) return 2;
		if(/00ff33|00ff00|green/.test(color)) return 1;
		return 0;
	};
	const paramGroupColorPriority = (paramGroup, severity) => (paramGroup.features || [])
		.reduce((highest, feature) => (feature.get("toetsoordelen") || [])
			.reduce((priority, toetsoordeel) => toetsoordeelSeverity(toetsoordeel) === severity ?
				Math.max(priority, toetsoordeelColorPriority(toetsoordeel)) : priority, highest), 0);
	const defaultParamGroupForDepth = depth => (depth.paramGroups || []).reduce((best, paramGroup) => {
		if(!best) return paramGroup;
		const severity = paramGroupToetsoordeelSeverity(paramGroup);
		const bestSeverity = paramGroupToetsoordeelSeverity(best);
		if(severity !== bestSeverity) return severity > bestSeverity ? paramGroup : best;
		return paramGroupColorPriority(paramGroup, severity) > paramGroupColorPriority(best, severity) ? paramGroup : best;
	}, null);
	const testingFeatureStyle = (feature, resolution) => {
		const color = feature.get("toetsoordeel_kleur") || "#ffcc33";
		const radius = Math.min(Math.max(Math.round(0.5 / resolution) + 3, 5), 12);
		const key = color + "/" + radius;

		testingFeatureStyle.cache = testingFeatureStyle.cache || {};

		return testingFeatureStyle.cache[key] || (testingFeatureStyle.cache[key] = new ol.style.Style({
			image: new ol.style.Circle({
				radius,
				fill: new ol.style.Fill({ color }),
				stroke: new ol.style.Stroke({ color: "black", width: 1.5 })
			})
		}));
	};

	const cloneGeometry = geometry => geometry && geometry.clone instanceof Function ? geometry.clone() : geometry;
	const uniquePush = (arr, value) => {
		if(value && arr.indexOf(value) === -1) arr.push(value);
	};
	const uniqueConcat = (arr, values) => (values || []).forEach(value => uniquePush(arr, value));
	const measurementOfSourceFeature = sourceFeature => sourceFeature && sourceFeature.get && sourceFeature.get("imsikb0101:Measurement");
	const sourceFeatureKeyOf = sourceFeature => {
		const measurement = measurementOfSourceFeature(sourceFeature);
		const sample = sourceFeature.get("imsikb0101:Sample");
		const geometry = sourceFeature.getGeometry && sourceFeature.getGeometry();
		const coordinates = geometry && geometry.getCoordinates && geometry.getCoordinates();

		return objectKeyOf(measurement) ||
			objectKeyOf(sample) ||
			sourceFeature.get("sikb:id") ||
			featureNameOf(measurement, "") ||
			sourceFeature.get("name") ||
			(coordinates && coordinates.join && coordinates.join(",")) ||
			"feature";
	};
	const measureNameOfSourceFeature = sourceFeature => {
		const measurement = measurementOfSourceFeature(sourceFeature);

		return featureNameOf(measurement, sourceFeature.get("name") || "Meetpunt");
	};
	const testingFeatureGroupsForItems = items => {
		const groups = {};

		(items || []).forEach(item => {
			const toetsoordelen = item.toetsoordelen || [];
			if(!toetsoordelen.length) return;

			(item.sourceEntry.features || []).forEach(sourceFeature => {
				const geometry = sourceFeature.getGeometry && sourceFeature.getGeometry();
				if(!geometry) return;

				const key = sourceFeatureKeyOf(sourceFeature);
				const group = groups[key] || (groups[key] = {
					key,
					sourceFeature,
					geometry,
					measureName: measureNameOfSourceFeature(sourceFeature),
					items: [],
					sampleNames: [],
					toetsoordelen: [],
					toetsmeldingen: [],
					toetsingen: [],
					calculatedAnalyses: [],
					sourceSamples: [],
					testingSamples: []
				});

				uniquePush(group.items, item);
				uniquePush(group.sampleNames, item.testingEntry.name || item.sourceEntry.name);
				uniqueConcat(group.toetsoordelen, toetsoordelen);
				uniqueConcat(group.toetsmeldingen, item.toetsmeldingen || []);
				uniqueConcat(group.toetsingen, item.toetsingen || []);
				uniqueConcat(group.calculatedAnalyses, item.calculatedAnalyses || []);
				uniquePush(group.sourceSamples, item.sourceEntry.sample);
				uniquePush(group.testingSamples, item.testingEntry.sample);
			});
		});

		return Object.keys(groups).map(key => groups[key]);
	};
	const testingFeatureForGroup = (group, subtitle) => {
		const feature = new ol.Feature({ geometry: cloneGeometry(group.geometry) });
		const toetsoordeel = representativeToetsoordeel(group.toetsoordelen);
		const label = group.toetsoordelen
			.map(_ => _.Afkorting || _.Omschrijving)
			.filter((value, index, arr) => value && arr.indexOf(value) === index)
			.join(", ");
		const oordeelHint = group.toetsoordelen.map(toetsoordeel => js.sf(
			"<span class='swatch' style='background-color:%s'></span>%H",
			toetsoordeel.Kleur,
			toetsoordeelHintLabel(toetsoordeel)
		)).join("<br>");
		const meldingHint = group.toetsmeldingen
			.map(melding => js.sf("%H", melding.Omschrijving || js.nameOf(melding)))
			.filter((value, index, arr) => value && arr.indexOf(value) === index)
			.join("<br>");
		const toetsing = group.toetsingen.join(", ");
		const analysesHint = group.calculatedAnalyses
			.map(analysis => featureNameOf(analysis, "CalculatedAnalysis"))
			.filter((name, index, arr) => name && arr.indexOf(name) === index)
			.join(", ");

		feature.set("name", js.sf("%s: %s", group.measureName, label));
		feature.set("sikb:testing-location-key", group.key);
		feature.set("toetsoordelen", group.toetsoordelen);
		feature.set("toetsmeldingen", group.toetsmeldingen);
		feature.set("toetsoordeel_kleur", toetsoordeel && toetsoordeel.Kleur);
		feature.set("imsikb0101:Sample", group.sourceSamples[0]);
		feature.set("imsikb0101:Samples", group.sourceSamples);
		feature.set("imsikb0101:TestingSample", group.testingSamples);
		feature.set("immetingen:CalculatedAnalysis", group.calculatedAnalyses);
		feature.set("hint", js.sf("<b>Toetsing %H</b>%s<br>%s%s<br><span class='muted'>%H</span>%s",
			group.measureName,
			subtitle ? js.sf("<br><span class='muted'>%H</span>", subtitle) : "",
			oordeelHint,
			meldingHint ? js.sf("<br><span class='muted'>%s</span>", meldingHint) : "",
			[toetsing, group.sampleNames.join(", ")].filter(Boolean).join(" / "),
			analysesHint ? js.sf("<br><span class='muted'>%H</span>", analysesHint) : ""));

		return feature;
	};
	const testingFeaturesForItems = (items, subtitle) => testingFeatureGroupsForItems(items)
		.map(group => testingFeatureForGroup(group, subtitle))
		.filter(feature => feature.getGeometry());

	const createDepthItemsForItems = items => {
		const depthGroups = {};

		items.forEach(item => item.depthGroups.forEach(depth => {
			const depthGroup = depthGroups[depth.key] || (depthGroups[depth.key] = {
				key: depth.key,
				name: depth.name,
				sort: depth.sort,
				items: [],
				paramGroups: {}
			});

			if(depthGroup.items.indexOf(item) === -1) depthGroup.items.push(item);
			item.paramGroups.forEach(paramGroup => {
				const group = depthGroup.paramGroups[paramGroup.key] || (depthGroup.paramGroups[paramGroup.key] = {
					key: paramGroup.key,
					name: paramGroup.name,
					items: []
				});

				if(group.items.indexOf(item) === -1) group.items.push(item);
			});
		}));

		return Object.keys(depthGroups).map(key => depthGroups[key])
			.sort((left, right) => left.sort - right.sort)
			.map(depth => {
				depth.paramGroups = Object.keys(depth.paramGroups)
					.map(key => depth.paramGroups[key])
					.sort((left, right) => left.name < right.name ? -1 : 1);
				depth.paramGroups.forEach(paramGroup => {
					paramGroup.features = testingFeaturesForItems(paramGroup.items, depth.name + " / " + paramGroup.name);
					paramGroup.source = new ol.source.Vector({ features: paramGroup.features });
					paramGroup.layer = ol.create(["ol:layer.Vector", {
						name: paramGroup.name,
						source: paramGroup.source,
						style: testingFeatureStyle
					}]);
				});
				depth.features = testingFeaturesForItems(depth.items, depth.name);
				depth.source = new ol.source.Vector({ features: depth.features });
				depth.layer = ol.create(["ol:layer.Group", {
					name: depth.name,
					layers: depth.paramGroups.map(paramGroup => paramGroup.layer)
				}]);
				return depth;
			});
	};

	const createLayerForItems = items => {
		const rootFeatures = testingFeaturesForItems(items);
		const rootSource = new ol.source.Vector({ features: rootFeatures });
		const depthItems = createDepthItemsForItems(items);
		const layer = ol.create(["ol:layer.Group", {
			name: "Toetsing",
			layers: depthItems.map(depth => depth.layer)
		}]);

		return {
			layer,
			rootFeatures,
			rootSource,
			depthItems
		};
	};

	const layerKeyForInfo = info => "extra-layers/document-sikb/" + (info && (info.id || info.uri || info.name) || "current");
	const documentPathForInfo = info => [{
		key: layerKeyForInfo(info),
		name: info && (info.name || info.uri) || "SIKB document",
		index: info && info.mapDocumentIndex,
		expanded: true,
		runtime: true,
		closeable: true,
		document: info
	}];
	const testingLayerKeyForItems = (info, items) => {
		const keys = {};

		(items || []).forEach(item => {
			const doc = item && item.testingEntry && item.testingEntry.document || {};
			const docInfo = doc.info || {};
			const key = docInfo.id || docInfo.uri || docInfo.name ||
				doc.result && (doc.result.id || doc.result.uri || doc.result.name) ||
				doc.root && doc.root.hashCode && doc.root.hashCode();

			if(key) keys[key] = true;
		});

		return layerKeyForInfo(info) + "/toetsing/" + (Object.keys(keys).sort().join("+") || "current");
	};
	const testingDocumentUrisForItems = (items) => {
		const uris = {};
		(items || []).forEach(item => {
			const doc = item && item.testingEntry && item.testingEntry.document || {};
			const info = doc.info || {};
			const uri = info.uri || info.id || doc.result && (doc.result.uri || doc.result.id);
			if(uri) uris[uri] = true;
		});
		return Object.keys(uris).sort();
	};
	const removeLayerFromCollection = (collection, layer) => {
		if(!collection || !layer) return false;
		const items = collection.getArray instanceof Function ? collection.getArray().slice() : [];
		let removed = false;

		items.forEach(item => {
			if(item === layer) {
				collection.remove(layer);
				removed = true;
			}
		});

		return removed;
	};
	const cleanupLegacyTestingNodes = (parent, map, key) => {
		const controls = parent && parent.getControls && parent.getControls();
		const legacyPrefix = key + "/";

		if(!controls || !key) return;
		controls.slice().forEach(node => {
			const layerConfig = node.vars && node.vars("layer");
			const layerKey = layerConfig && (layerConfig.persistKey || layerConfig.key);

			if(layerConfig && layerConfig.name === "Toetsing" && layerKey && layerKey.indexOf(legacyPrefix) === 0) {
				removeLayerFromCollection(map && map.getLayers && map.getLayers(), node.vars && node.vars("ol"));
				node.destroy();
			}
		});
	};
	const testingVisibilityClick = ({ node, event, isChecked, setChecked }) => {
		const parent = node.getParent();
		const siblings = parent && parent.getControls ? parent.getControls().filter(sibling => {
			const config = sibling.vars && sibling.vars("layer");
			return config && config.workspace && config.workspace.layerType === "testing";
		}) : [node];
		const states = new Map(siblings.map(sibling => [sibling, isChecked(sibling)]));
		const selectOnly = !states.get(node) || siblings.some(sibling => sibling !== node && states.get(sibling));
		siblings.forEach(sibling => {
			const current = states.get(sibling);
			const checked = event.altKey ? (sibling === node ? current : !current) :
				event.shiftKey ? (sibling === node ? !current : current) : sibling === node && selectOnly;
			if(sibling === node || checked !== current) setChecked(sibling, checked);
		});
	};
	const worstTestingAssessment = assessments => (assessments || [])
		.filter(item => item && item.Kleur && item.Kleur !== "transparent" &&
			toetsoordeelSeverity(Object.assign({}, item, { Kleur: "" })) > 0)
		.slice().sort((left, right) => toetsoordeelSeverity(right) - toetsoordeelSeverity(left) ||
			toetsoordeelColorPriority(right) - toetsoordeelColorPriority(left))[0] || null;
	const worstAssessmentForParamGroup = paramGroup => {
		const source = paramGroup.source;
		const features = source && source.getFeatures instanceof Function ? source.getFeatures() : paramGroup.features || [];
		return worstTestingAssessment(features.reduce((all, feature) =>
			all.concat(feature.get("toetsoordelen") || []), []));
	};
	const updateTestingLegendSummaries = (testingNode, depths) => {
		const assessments = depths.map(({ depthNode, paramGroupNodes }) => {
			const depthConfig = depthNode.vars("layer") || {};
			const saved = depthNode.vars("layer.group.checkedStates") || {};
			const selected = paramGroupNodes.find(entry => entry.node.vars("layer").checked === true) ||
				(depthConfig.checked === false && paramGroupNodes.find(entry => saved[entry.paramGroup.name] === true));
			const worst = selected && worstAssessmentForParamGroup(selected.paramGroup);
			depthConfig.summaryLegend = worst ? { color: worst.Kleur, title: toetsoordeelHintLabel(worst) } : null;
			if(depthConfig.refreshSummaryLegend) depthConfig.refreshSummaryLegend();
			return worst;
		});
		const worst = worstTestingAssessment(assessments);
		const config = testingNode.vars("layer") || {};
		config.summaryLegend = worst ? { color: worst.Kleur, title: toetsoordeelHintLabel(worst) } : null;
		if(config.refreshSummaryLegend) config.refreshSummaryLegend();
	};
	const renderedTestingCounts = (map, testingLayer, testingNode, depths, selectionMemory) => {
		const layers = map && map.getLayers && map.getLayers();
		const included = layers && layers.getArray ? layers.getArray().includes(testingLayer) :
			(testingNode.vars("layer") || {}).checked !== false;
		const active = included && (!(testingLayer.getVisible instanceof Function) || testingLayer.getVisible());
		const all = new Set();
		const depthCounts = new Map();
		const saved = testingNode.vars("layer.group.checkedStates") || {};
		depths.forEach(({ depth, depthNode, paramGroupNodes }) => {
			const selected = new Set();
			const remembered = selectionMemory && selectionMemory.get(depth);
			const depthVisible = depth.layer.getVisible();
			const depthSelected = active ? depthVisible : depthVisible || (remembered ? remembered.selected :
				(saved[depth.name] !== undefined ? saved[depth.name] : depth.checked === true));
			const depthSaved = depthNode.vars("layer.group.checkedStates") || {};
			const anyVisible = paramGroupNodes.some(({ paramGroup }) => paramGroup.layer.getVisible());
			if(depthSelected) paramGroupNodes.forEach(({ paramGroup }) => {
				const selectedGroup = active || anyVisible ? paramGroup.layer.getVisible() :
					remembered ? remembered.groups.has(paramGroup) :
					depthSaved[paramGroup.name] !== undefined ? depthSaved[paramGroup.name] :
					saved[paramGroup.name] !== undefined ? saved[paramGroup.name] : paramGroup.checked === true;
				if(!selectedGroup) return;
				const features = paramGroup.source && paramGroup.source.getFeatures ?
					paramGroup.source.getFeatures() : paramGroup.features || [];
				features.forEach(feature => {
					if(feature.getGeometry instanceof Function && !feature.getGeometry()) return;
					const key = feature.get("sikb:testing-location-key");
					selected.add(key === undefined || key === null ? feature : key);
				});
			});
			selected.forEach(key => all.add(key));
			depthCounts.set(depth, active ? selected.size : 0);
		});
		return { total: active ? all.size : 0, available: all.size, depths: depthCounts };
	};
	const addToMap = (OL, layerInfo, items, opts) => {
		const layerNeeded = OL && OL.qs && OL.qs("#ol-layer-needed");
		const map = OL && OL.vars && OL.vars("map");

		if(!items || !items.length || !layerNeeded || !map) return 0;

		opts = opts || {};
		layerInfo = layerInfo || {};

		const created = createLayerForItems(items);
		const parent = opts.parent;
		const hasTestingSibling = parent && parent.getControls && parent.getControls().some(node => {
			const config = node.vars && node.vars("layer");
			return config && config.workspace && config.workspace.layerType === "testing";
		});
		const initialChecked = opts.checked !== undefined ? opts.checked : !hasTestingSibling;
		let ancestorEnabled = true;
		for(let node = parent; node; node = node.getParent && node.getParent()) {
			if(node.vars && node.vars("layer.group.checked") === false) ancestorEnabled = false;
		}
		const key = opts.key || testingLayerKeyForItems(layerInfo, items);
		const documentUris = testingDocumentUrisForItems(items);
		const defaultDepth = created.depthItems.filter(depth => depth.key === "bovengrond")[0] || created.depthItems[0];
		const defaultParamGroups = new Map();
		const summaryDepths = [];
		const selectionMemory = new Map();
		const countListeners = [];
		let summaryPending = false;
		let summaryDisposed = false;
		const scheduleSummary = () => {
			if(summaryPending || summaryDisposed) return;
			summaryPending = true;
			Promise.resolve().then(() => {
				summaryPending = false;
				if(summaryDisposed) return;
				updateTestingLegendSummaries(toetsingNode, summaryDepths);
				const counts = renderedTestingCounts(map, created.layer, toetsingNode, summaryDepths, selectionMemory);
				const text = toetsingNode._node && toetsingNode.getNode("text");
				const count = text && text.querySelector("a.legend-count");
				if(count) count.textContent = "(" + counts.total + "/" + counts.available + ")";
				summaryDepths.forEach(({ depthNode }) => {
					const config = depthNode.vars("layer");
					if(config && config.refreshCount) config.refreshCount();
				});
			});
		};
		const watchCount = (target, event) => {
			if(target && target.on instanceof Function && target.un instanceof Function) {
				target.on(event, scheduleSummary);
				countListeners.push({ target, event });
			}
		};
		const mapLayers = map.getLayers && map.getLayers();
		watchCount(mapLayers, "add");
		watchCount(mapLayers, "remove");
		watchCount(created.layer, "change:visible");

		cleanupLegacyTestingNodes(parent, map, key);

		created.depthItems.forEach(depth => {
			watchCount(depth.layer, "change:visible");
			const defaultParamGroup = defaultParamGroupForDepth(depth);
			defaultParamGroups.set(depth, defaultParamGroup);

			depth.checked = depth === defaultDepth;
			depth.layer.setVisible(depth.checked);
			depth.paramGroups.forEach(paramGroup => {
				watchCount(paramGroup.layer, "change:visible");
				paramGroup.checked = paramGroup === defaultParamGroup;
				paramGroup.layer.setVisible(paramGroup.checked);
			});
		});
		const toetsingNode = layerNeeded.execute({
			wantsNode: true,
			parent,
			layer: {
				key,
				name: "Toetsing",
				layer: created.layer,
				source: created.rootSource,
				count: created.rootFeatures.length,
				runtime: true,
				closeable: false,
				expandable: true,
				expanded: opts.expanded !== undefined ? opts.expanded : initialChecked && ancestorEnabled,
				checked: initialChecked,
				onVisibilityClick: testingVisibilityClick,
				onLayerChecked: ({ checked }) => {
					const layers = map.getLayers && map.getLayers();
					if(!checked && layers && layers.getArray().includes(created.layer)) {
						summaryDepths.forEach(({ depth, paramGroupNodes }) => selectionMemory.set(depth, {
							selected: depth.layer.getVisible(),
							groups: new Set(paramGroupNodes.filter(({ paramGroup }) => paramGroup.layer.getVisible())
								.map(({ paramGroup }) => paramGroup))
						}));
					}
					scheduleSummary();
				},
				dynamicSummaryLegend: true,
				root: parent ? undefined : { key: "Documenten", name: "Documenten", expanded: true },
				path: parent ? undefined : documentPathForInfo(layerInfo),
				document: layerInfo,
				workspace: {
					layerType: "testing",
					documentUris: documentUris,
					botovaInputUri: opts.botovaInputUri,
					botovaSignature: opts.botovaSignature,
					botovaRestored: opts.restored === true
				}
			}
		});

		created.depthItems.forEach(depth => {
			const defaultParamGroup = defaultParamGroups.get(depth);
			const depthNode = layerNeeded.execute({
				wantsNode: true,
				parent: toetsingNode,
				layer: {
					name: depth.name,
					layer: depth.layer,
					source: depth.source,
					count: depth.features.length,
					countCurrent: () => renderedTestingCounts(map, created.layer, toetsingNode, summaryDepths, selectionMemory).depths.get(depth) || 0,
					runtime: true,
					fixed: true,
					closeable: false,
					expandable: true,
					expanded: depth.checked,
					checked: depth.checked,
					onLayerChecked: scheduleSummary,
					dynamicSummaryLegend: true,
					document: layerInfo
				}
			});

			const paramGroupNodes = depth.paramGroups.map(paramGroup => ({
				paramGroup,
				node: layerNeeded.execute({
					wantsNode: true,
					parent: depthNode,
					layer: {
						name: paramGroup.name,
						layer: paramGroup.layer,
						source: paramGroup.source,
						count: paramGroup.features.length,
						legend: testingLegendForFeatures(paramGroup.features),
						exclusive: key + "/" + depth.key,
						runtime: true,
						fixed: true,
						closeable: false,
						checked: paramGroup.checked,
						onLayerChecked: scheduleSummary,
						document: layerInfo
					}
				})
			}));
			summaryDepths.push({ depth, depthNode, paramGroupNodes });
			if(depthNode && depthNode.on instanceof Function) depthNode.on("render", scheduleSummary, true);
			paramGroupNodes.forEach(({ paramGroup }) => {
				if(paramGroup.source && paramGroup.source.on) {
					["changefeature", "addfeature", "removefeature", "clear"].forEach(event =>
						paramGroup.source.on(event, scheduleSummary));
				}
			});
			if(!opts.restored) paramGroupNodes.forEach(({ paramGroup, node }) => {
				const checked = paramGroup === defaultParamGroup;
				const layerConfig = node && node.vars && node.vars("layer");
				const element = node && node.getNode && node.getNode();
				const input = element && element.qs && element.qs("input");
				if(layerConfig) layerConfig.checked = checked;
				if(input) input.checked = checked;
				paramGroup.layer.setVisible(checked);
			});
		});
		if(toetsingNode && toetsingNode.on instanceof Function) toetsingNode.on("render", scheduleSummary, true);
		if(toetsingNode && toetsingNode.on instanceof Function) toetsingNode.on("destroy", () => {
			summaryDisposed = true;
			countListeners.forEach(({ target, event }) => target.un(event, scheduleSummary));
			summaryDepths.forEach(({ paramGroupNodes }) => paramGroupNodes.forEach(({ paramGroup }) => {
				if(paramGroup.source && paramGroup.source.un) {
					["changefeature", "addfeature", "removefeature", "clear"].forEach(event =>
						paramGroup.source.un(event, scheduleSummary));
				}
			}));
		});
		scheduleSummary();

		return created.rootFeatures.length;
	};

	return {
		sourceSampleEntriesOf,
		sourceSampleEntriesForDocs,
		testingEntriesForDocs,
		matchTestingItems,
		testingLegendForFeatures,
		testingFeatureStyle,
		testingFeaturesForItems,
		createDepthItemsForItems,
		createLayerForItems,
		testingVisibilityClick,
		worstTestingAssessment,
		updateTestingLegendSummaries,
		addToMap
	};
});
