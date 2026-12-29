"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { performance } = require("perf_hooks");
const source = fs.readFileSync(path.resolve(__dirname,
	"../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const testingLayerSource = fs.readFileSync(path.resolve(__dirname,
	"../src/ol/layers/Testing.js"), "utf8");

{
	const start = testingLayerSource.indexOf("const toetsoordeelSeverity =");
	const end = testingLayerSource.indexOf("const testingFeatureStyle =", start);
	assert(start >= 0 && end > start);
	const chooseLayer = new Function(testingLayerSource.slice(start, end) +
		"; return defaultParamGroupForDepth;")();
	const group = (name, oordeel) => ({
		name,
		features: [{ get(key) {
			assert.equal(key, "toetsoordelen");
			return [oordeel];
		} }]
	});
	const toetsoordelen = require("../src/current/imsikb0101/Toetsoordelen.json");
	const oordeel = id => toetsoordelen.find(item => item.ID === id);
	const red = group("Metalen", oordeel(69));
	const purple = group("Overige verontreinigingen", oordeel(56));
	assert.equal(chooseLayer({ paramGroups: [red, purple] }), purple,
		"at equal severity the purple testing layer should be selected, even if listed last");
	assert.equal(chooseLayer({ paramGroups: [purple, red] }), purple,
		"the selection should not depend on param-group order");
	const mildPurple = group("Mild", oordeel(55));
	assert.equal(chooseLayer({ paramGroups: [mildPurple, red] }), red,
		"the actual assessment level takes precedence over color");
	const visibility = {};
	[red, purple].forEach(paramGroup => {
		paramGroup.layer = { setVisible(value) { visibility[paramGroup.name] = value; } };
		paramGroup.source = {};
	});
	const depth = {
		key: "bovengrond", name: "Grond - bovengrond", features: [], source: {},
		layer: { setVisible() {} }, paramGroups: [red, purple]
	};
	const nodes = {};
	const layerNeeded = { execute({ layer }) {
		const config = Object.assign({}, layer);
		const input = { checked: config.checked };
		if(layer.exclusive) {
			config.checked = !config.checked;
			input.checked = config.checked;
			layer.layer.setVisible(config.checked);
		}
		const node = {
			vars(name) { return name === "layer" ? config : null; },
			getNode() { return { qs() { return input; } }; }
		};
		nodes[layer.name] = { config, input };
		return node;
	} };
	const addStart = testingLayerSource.indexOf("const addToMap =");
	const addEnd = testingLayerSource.indexOf("\n\treturn {", addStart);
	assert(addStart >= 0 && addEnd > addStart);
	const addToMap = new Function("createLayerForItems", "testingLayerKeyForItems",
		"testingDocumentUrisForItems", "defaultParamGroupForDepth",
		"cleanupLegacyTestingNodes", "documentPathForInfo", "testingLegendForFeatures",
		"testingVisibilityClick", "updateTestingLegendSummaries", "renderedTestingCounts",
		testingLayerSource.slice(addStart, addEnd) + "; return addToMap;")(
		() => ({ layer: {}, rootSource: {}, rootFeatures: [{}], depthItems: [depth] }),
		() => "test-layer", () => [], chooseLayer, () => {}, () => [], () => [], () => {}, () => {},
		() => ({ total: 0, depths: new Map() })
	);
	const OL = { qs() { return layerNeeded; }, vars() { return {}; } };
	assert.equal(addToMap(OL, { name: "bron.xml" }, [{}]), 1);
	assert.equal(nodes.Toetsing.config.workspace.botovaRestored, false,
		"a user-added layer remains distinguishable from an in-flight restoration");
	assert.equal(nodes[red.name].input.checked, false);
	assert.equal(nodes[purple.name].input.checked, true);
	assert.equal(nodes[red.name].config.checked, false);
	assert.equal(nodes[purple.name].config.checked, true);
	assert.equal(visibility[red.name], false);
	assert.equal(visibility[purple.name], true,
		"the map action overrides restored layer state with the worst assessment");
	assert.equal(addToMap(OL, { name: "bron.xml" }, [{}], { restored: true }), 1);
	assert.equal(nodes.Toetsing.config.workspace.botovaRestored, true);
	assert.equal(nodes[red.name].input.checked, true);
	assert.equal(nodes[purple.name].input.checked, false,
		"restoration preserves saved param-group visibility instead of resetting to the worst result");

}

{
	const start = source.indexOf("function setBotovaTestingNodeLoading(node, active)");
	const end = source.indexOf("function markBotovaNodeExpandable(node)", start);
	assert(start >= 0 && end > start);
	const setLoading = new Function("const botovaLoadingNodeCounts = new WeakMap();\n" +
		source.slice(start, end) + "\nreturn setBotovaTestingNodeLoading;")();
	const classes = new Set();
	const node = {
		addClass(name) { classes.add(name); },
		removeClass(name) { classes.delete(name); },
		getVar() { throw Error("testing must not open the form-wide loading overlay"); }
	};
	setLoading(node, true);
	setLoading(node, true);
	assert(classes.has("loading"), "the document node keeps its progress indicator");
	setLoading(node, false);
	assert(classes.has("loading"), "parallel tests keep the indicator until all are done");
	setLoading(node, false);
	assert(!classes.has("loading"), "the indicator clears after the final test");
}

(async () => {
	const start = source.indexOf("async function addSikbTestingLayersToMap(");
	const end = source.indexOf("/* Facet activation and action dispatch */", start);
	assert(start >= 0 && end > start);
	const sourceNode = { getParent: () => null };
	const inputNode = { getParent: () => sourceNode,
		vars: key => Array.isArray(key) && key[0] === "resource" ? { uri: "stable-input" } : undefined };
	const resultNode = { getParent: () => inputNode };
	const siblingNode = { getParent: () => inputNode };
	const docs = [
		{ node: sourceNode, root: { name: "source" }, result: { name: "source" }, info: { name: "source.xml" } },
		{ node: inputNode, root: { name: "input" }, result: { name: "input" }, info: { name: "BoToVa-heen.xml", uri: "stable-input" } },
		{ node: resultNode, root: { name: "result" }, result: { testing: true }, info: { name: "T101.xml" } },
		{ node: siblingNode, root: { name: "sibling" }, result: { testing: true }, info: { name: "T104.xml" } }
	];
	let currentNode = resultNode;
	let visibleDocs = docs;
	let inputLoaded = true;
	let matched;
	let mapOptions;
	let signature = "T101";
	let existingLayer = null, layerCalls = 0;
    let simulatedParent = null, parentLog = null, groupSignatures = null;
	const dependencies = {
		nodeForComponent: () => currentNode,
		parsedSikbDocumentsFor: () => visibleDocs,
		parsedSikbDocumentForNode: node => !inputLoaded && node === inputNode ? null :
			docs.find(doc => doc.node === node) || null,
		parsedSikbDocumentForNodeReady: async node => docs.find(doc => doc.node === node) || null,
		isSikbTestingResult: result => !!result.testing,
		nodeContains(parent, node) {
			while(node) {
				if(node === parent) return true;
				node = node.getParent();
			}
			return false;
		},
		linkSikbTestingDocsForMap: () => ({ links: 0, externalXlinks: 0 }),
		SikbTestingLayers: {
			matchTestingItems(testDocs, sourceDocs) {
				matched = { testDocs, sourceDocs };
				return sourceDocs.length ? [{}] : [];
			},
			addToMap: (OL, info, items, options) => {
                layerCalls++; mapOptions = options;
                if(parentLog) { parentLog.push(options.parent); simulatedParent ||= { getControls: () => [] }; }
                return 1;
            }
		},
		enrichSikbTestingItemsWithParentDepthGroups: () => ({ enriched: 0 }),
		prepareSikbTestingAnalysisLabels: () => ({ named: 0 }),
		splitSikbTestingItemsByParamGroup: items => items,
		orderSikbTestingItemsByCodeList: items => items,
		findDocumentLayerNode: () => simulatedParent,
        findSikbLayerNodeByKey: () => existingLayer,
        botovaChildUri: node => node && node.uri || "",
		sikbTestingItemGroupsBySignature: items => (groupSignatures || [signature]).map(code =>
            ({ signature: code, name: code, items })),
		testingLayerKeyForDocs: () => "test-layer",
		testingLayerKeyForInput: (root, key) => key,
		renameSikbTestingLayerNode: () => {},
		yieldSikbPreviewPaint: () => Promise.resolve()
	};
	const add = new Function(...Object.keys(dependencies),
		source.slice(start, end) + "\nreturn addSikbTestingLayersToMap;")(...Object.values(dependencies));
	const action = { up: () => docs.find(doc => doc.node === currentNode).root };
	const OL = { qs: () => ({}), vars: () => ({}), udown: () => null };
	assert.deepEqual(await add(OL, action, docs[2].result, docs[2].info),
		{ count: 1, info: docs[0].info });
	assert.deepEqual(matched.testDocs, docs.slice(2), "both result nodes remain available for mapping");
	assert.deepEqual(matched.sourceDocs, [docs[0]], "nested result nodes use the original XML geometry source");
	inputLoaded = false;
	visibleDocs = docs.filter(doc => doc.node !== inputNode);
	await add(OL, action, docs[2].result, docs[2].info);
	assert.equal(mapOptions.botovaInputUri, "stable-input",
		"a mapped result keeps its input identity when BoToVa-heen.xml has no loaded form");
	inputLoaded = true;
	visibleDocs = docs;
	currentNode = inputNode;
	assert.deepEqual(await add(OL, action, docs[1].result, docs[1].info),
		{ count: 1, info: docs[0].info });
	assert.deepEqual(matched.sourceDocs, [docs[0]], "the BoToVa-heen node also uses its original source");
	assert.equal(mapOptions.botovaInputUri, "stable-input", "mapped results identify their durable prepared input");
	assert.equal(mapOptions.botovaSignature, "T101");
	assert.equal((await add(OL, action, docs[1].result, docs[1].info,
		{ restored: true, botovaMapSignatures: ["T104"] })).count, 0,
		"restoration does not map a test that was never on the map");
	assert.equal((await add(OL, action, docs[1].result, docs[1].info,
		{ restored: true, botovaMapSignatures: ["T101"] })).count, 1);
	assert.equal(mapOptions.restored, true);
	assert.equal((await add(OL, action, docs[1].result, docs[1].info, { botovaMapToets: "104" })).count, 0,
		"a single test button does not map unrelated signatures");
	signature = "T101+T104";
	assert.equal((await add(OL, action, docs[1].result, docs[1].info, { botovaMapToets: "104" })).count, 1,
		"a test button includes combined signatures containing its code");
	assert.equal((await add(OL, action, docs[1].result, docs[1].info, { botovaMapToets: "101" })).count, 1);
	signature = "T101";
	visibleDocs = docs.slice(0, 2);
	assert.equal((await add(OL, action, docs[1].result, docs[1].info, {
		restored: true, sourceDocument: docs[0], testingDocuments: docs.slice(2),
		botovaMapSignatures: ["T101"]
	})).count, 1, "restoration maps result forms even when the app query does not find their roots");
	assert.deepEqual(matched.testDocs, docs.slice(2), "all explicitly loaded results are matched");
	visibleDocs = docs;

    currentNode = inputNode;
    docs[2].info.uri = "result-a.xml";
    dependencies.SikbTestingLayers.matchTestingItems = (testDocs, sourceDocs) => {
        matched = { testDocs, sourceDocs };
        return testDocs.map(document => ({ testingEntry: { document } }));
    };
    const existingConfig = { count: 1, checked: true, workspace: { documentUris: ["result-a.xml"] } };
    existingLayer = { vars: key => key === "layer" ? existingConfig : null, isExpanded: () => false };
    const beforeReuse = layerCalls;
    await add(OL, action, docs[1].result, docs[1].info, {
        sourceDocument: docs[0], inputNode, testingDocuments: [docs[2]], exactTestingDocuments: true
    });
    assert.equal(layerCalls, beforeReuse, "an existing layer for the same result resource is reused");
    visibleDocs = docs.slice(0, 3);
    await add(OL, action, docs[1].result, docs[1].info, { sourceDocument: docs[0] });
    assert.equal(layerCalls, beforeReuse, "the individual result action also preserves an existing selection");
    visibleDocs = docs;
    let destroyed = 0;
    existingLayer.destroy = () => { destroyed++; };
    docs[3].info.uri = "result-b.xml";
    await add(OL, action, docs[1].result, docs[1].info, {
        sourceDocument: docs[0], inputNode, testingDocuments: docs.slice(2), exactTestingDocuments: true
    });
    assert.equal(destroyed, 1, "an existing signature is replaced when a new result joins it");
    assert.equal(layerCalls, beforeReuse + 1, "the replacement contains the combined results once");
    assert.equal(mapOptions.expanded, false, "a replacement preserves the user's collapsed state");
    existingLayer = null;
    parentLog = [];
    groupSignatures = ["T101", "T104"];
    await add(OL, action, docs[1].result, docs[1].info, { sourceDocument: docs[0] });
    assert.equal(parentLog[0], null, "the first testing layer may create the source document group");
    assert.equal(parentLog[1], simulatedParent, "the next signature reuses the newly created document group");
    parentLog = null; groupSignatures = null; simulatedParent = null;
    dependencies.SikbTestingLayers.matchTestingItems = testDocs =>
        [{ testingEntry: { document: testDocs[0] } }];
    const partial = await add(OL, action, docs[1].result, docs[1].info, {
        sourceDocument: docs[0], inputNode, testingDocuments: docs.slice(2), exactTestingDocuments: true
    });
    assert.deepEqual(partial.unmatchedDocuments, [docs[3]],
        "a result without matching geometry is reported even if a sibling did map");
    dependencies.SikbTestingLayers.matchTestingItems = (testDocs, sourceDocs) => {
        matched = { testDocs, sourceDocs };
        return sourceDocs.length ? [{}] : [];
    };

	currentNode = resultNode;
	const withoutSource = docs.shift();
	assert.equal((await add(OL, action, docs[1].result, docs[1].info)).count, 0,
		"a loaded BoToVa input is never substituted for the original geometry source");
	assert.deepEqual(matched.sourceDocs, [],
		"nested testing results cannot fall back to unrelated open documents");

	assert.equal((await add(OL, action, docs[1].result, docs[1].info, {
		sourceDocument: withoutSource, restored: true, botovaMapSignatures: ["T101"]
	})).count, 1, "a re-dropped source can restore layers before its document form is loaded");
	docs.unshift(withoutSource);
})().catch(error => { console.error(error); process.exitCode = 1; });

{
	const start = source.indexOf("async function restoreSikbBotovaMap(");
	const end = source.indexOf('[["Tabs<Document.xml>"]', start);
	assert(start >= 0 && end > start);
	const sourceDocument = { info: { uri: "source" } };
	let options;
	const restore = new Function("showSikbOnMap", source.slice(start, end) +
		"; return restoreSikbBotovaMap;")((action, mode, opts) => {
		assert.equal(mode, "testing");
		options = opts;
		return 17;
	});
	const pending = restore({ down: () => ({}) }, ["T12"], sourceDocument);
	assert(options, "replay delegates immediately to the result-aware map action");
	pending.then(count => {
		assert.equal(count, 17);
		assert.equal(options.testingDocuments, undefined,
			"replay does not preload result, log or error children outside the map action");
		assert.deepEqual(options.botovaMapSignatures, ["T12"]);
		assert.equal(options.sourceDocument, sourceDocument);
	}).catch(error => { console.error(error); process.exitCode = 1; });
}

{
	const start = source.indexOf("async function parsedSikbDocumentForNodeReady(");
	const end = source.indexOf("function parsedSikbDocumentsFor(", start);
	assert(start >= 0 && end > start);
	let parsed = null;
	let loaded = 0;
	let loadingScope;
	const form = { vars(name) { return name === "parser-document-ready" ? Promise.resolve() : null; } };
	const control = {
		vars(key, value) { if(key === "document.loading.scope") loadingScope = value; },
		forceLoad() {
			assert.equal(loadingScope, "local", "background map preparation marks the container before forcing its form");
			loaded++; parsed = { result: { source: true } };
		},
		getForm() { return form; }
	};
	const node = { vars() { return control; } };
	const ready = new Function("parsedSikbDocumentForNode", source.slice(start, end) +
		"; return parsedSikbDocumentForNodeReady;")(() => parsed);
	ready(node, { loadingScope: "local" }).then(doc => {
		assert.equal(loaded, 1, "the original SIKB form loads before matching geometries");
		assert.equal(doc, parsed);
	}).catch(error => { console.error(error); process.exitCode = 1; });
}

{
	const start = source.indexOf("async function parsedSikbDocumentForNodeReady(");
	const end = source.indexOf("function parsedSikbDocumentsFor(", start);
	let parsed = null;
	let parserReady;
	let resolveParser;
	const form = { vars(name) { return name === "parser-document-ready" ? parserReady : null; } };
	const control = { forceLoad() {}, getForm() { return form; } };
	const node = { vars() { return control; } };
	const ready = new Function("parsedSikbDocumentForNode", source.slice(start, end) +
		"; return parsedSikbDocumentForNodeReady;")(() => parsed);
	let completed = false;
	const pending = ready(node).then(doc => { completed = true; return doc; });
	setTimeout(() => {
		parserReady = new Promise(resolve => { resolveParser = resolve; });
	}, 5);
	setTimeout(() => {
		assert.equal(completed, false, "an instantiated form does not mean its parser is ready");
		parsed = { result: { testing: true } };
		resolveParser();
	}, 60);
	pending.then(doc => assert.equal(doc, parsed, "the delayed result is available before mapping"))
		.catch(error => { console.error(error); process.exitCode = 1; });
}

{
	const start = source.indexOf("async function showSikbOnMap(");
	const end = source.indexOf("let botovaResultSequence", start);
	assert(start >= 0 && end > start);
	let activated = 0;
	let added = 0;
	let navigation = 0;
	let navigationKeys;
	let captures = 0;
	const toasts = [];
	let displayName = "Toetsingsresultaat-T130.xml";
	const OL = {
		vars() { return {}; },
		ud() { return { execute(options) { navigation++; navigationKeys = options.keys; } }; }
	};
	const menubar = { udr() { return activated ? OL : null; } };
	const action = {
		vars() { return { testing: true }; },
		ud() { return menubar; },
		app() { return { toast(options) { toasts.push(options.content); } }; }
	};
	const dependencies = {
		yieldSikbPreviewPaint: async () => {}, sikbModelOfResult: () => {},
        isSikbTestingResult: result => !!result.testing,
		isAltEvent: () => false, activateSikbMapSection: () => { activated++; },
		documentMapInfoFor: () => ({ name: displayName }),
		addSikbTestingLayersToMap: async () => { added++; return { count: 1, info: { name: "source.xml" } }; },
		sikbMapLayerKeysForMode: info => [info.name],
		MapState: { scheduleCapture() { captures++; } },
		documentUriFor: () => "/Toetsingsresultaat-T130-run.xml",
		js: { sf: (template, value) => template.replace("%H", value) }
	};
	const show = new Function(...Object.keys(dependencies), source.slice(start, end) +
		"; return showSikbOnMap;")(...Object.values(dependencies));
	show(action, "testing").then(async () => {
		assert.equal(activated, 1, "the context action opens the map section");
		assert.equal(added, 1, "the context action adds the testing layer after opening the map");
		assert.equal(navigation, 1, "the map focuses the newly added layer");
		assert.equal(captures, 1, "mapping explicitly schedules saving the mapped-test association");
		assert.deepEqual(navigationKeys, ["source.xml"],
			"map navigation targets the source-owned testing layer");
		assert.equal(toasts.at(-1), "<b>Klaar</b><br>Toetsingsresultaat-T130.xml geladen",
			"the completion toast shows the result filename rather than its internal URI");
		displayName = "";
		await show(action, "testing");
		assert.equal(toasts.at(-1), "<b>Klaar</b><br>Toetsingsresultaat-T130-run.xml geladen",
			"a URI fallback also omits the internal leading slash");
	}).catch(error => { console.error(error); process.exitCode = 1; });
}

assert.match(source,
	/\[\("#popup-document-actions"\), \[[\s\S]*\("import-sikb-onderzoek-menu-item"\)[\s\S]*action: "import-sikb-onderzoek"/,
	"SIKB should add its import action to the shared document actions menu");
assert.match(source,
	/action\.ud\("#import-sikb-onderzoek-menu-item"\)\.setVisible\(onderzoekImportVisible\)/,
	"SIKB 9 should control the visibility of its shared menu item");
assert.doesNotMatch(source, /sikb-document-actions|popup-sikb-document-actions/,
	"SIKB should not introduce a second Actions menu");
assert.doesNotMatch(source, /documentActionsMenu[^\n]*setVisible\(false\)|#document-actions-menu[^\n]*setVisible\(false\)/,
	"SIKB should keep the shared document Actions menu visible");
assert.match(source,
	/show-sikb-document-on-map" \}\],[\s\S]*show-sikb-document-on-map-seperator[\s\S]*show-sikb-project-on-map/,
	"Document (alles) should be followed by a separator before version-specific map choices");
assert.match(source,
	/show-sikb-meetpunt-on-map" \}\],[\s\S]*show-sikb-testing-on-map-seperator[\s\S]*show-sikb-testing-on-map" \}\]/,
	"Toetsing should remain the final map choice and have its own preceding separator");
{
	const start = source.indexOf("function sikbMapMenuVisibility(result, context)");
	const end = source.indexOf("function enableSikbFollowEditorByDefault", start);
	const controls = {};
	const action = {
		ud(selector) {
			return controls[selector] || (controls[selector] = {
				setVisible(value) { this.visible = value; }
			});
		}
	};
	const layer = name => ({
		collectObjects(result) { return result.present.indexOf(name) === -1 ? [] : [{}]; }
	});
	const nodeValues = { resource: { uri: "result.xml" } };
	const documentNode = { vars(key, value) {
		if(arguments.length > 1) nodeValues[key] = value;
		return nodeValues[key];
	} };
	const helpers = new Function("collectLegacySikbObjects", "sikbModelOfResult", "nodeForComponent", "rememberSikbTestingNode",
		"SikbProjectLayer", "SikbBoreholeLayer", "SikbSoilLocationLayer", "SikbTrenchLayer",
		"isSikbTestingResult", source.slice(start, end) +
		"; return { visibility: sikbMapMenuVisibility, sync: syncSikbMapMenu };")(
		xml => xml.legacy,
		result => ({ collectType() { return result.present.indexOf("sample") === -1 ? [] : [{}]; } }),
		() => documentNode,
		(node, testing) => node.vars("sikb.map.testingResult", { testing }),
		layer("project"), layer("borehole"), layer("soillocation"), layer("trench"),
		result => result.testing === true
	);
	const modern = helpers.sync(action, {
		present: ["project", "trench", "sample"],
		testing: true
	}, { isValidationResult: false, isLegacySikb: false });
	assert.deepEqual(modern, {
		document: true,
		project: true,
		borehole: false,
		soillocation: false,
		trench: true,
		sample: true,
		testing: true,
		location: false,
		onderzoek: false,
		meetpunt: false
	}, "modern SIKB map choices should follow feature types actually present in the parsed source");
	assert.equal(controls["#show-sikb-document-on-map-seperator"].visible, true);
	assert.equal(controls["#show-sikb-testing-on-map-seperator"].visible, true);
	assert.equal(nodeValues["sikb.map.testingResult"].testing, true,
		"ordinary facet activation publishes its existing result classification on the node");
	const legacy = helpers.sync(action, { present: [], testing: false }, {
		isValidationResult: false,
		isLegacySikb: true,
		xml: {
			legacy: { Locatie: [{}], Onderzoek: [], Meetpunt: [{}] }
		}
	});
	assert.equal(legacy.location, true);
	assert.equal(legacy.onderzoek, false);
	assert.equal(legacy.meetpunt, true);
	assert.equal(legacy.testing, false,
		"Toetsing should be hidden when the document has no testing conclusions");
	assert.equal(nodeValues["sikb.map.testingResult"].testing, false);
	assert.equal(controls["#show-sikb-testing-on-map-seperator"].visible, false,
		"the Toetsing separator should follow the Toetsing action visibility");
}
assert.match(source,
	/function refreshSikbPreview\([\s\S]*cancelSikbPreview\(component\)[\s\S]*renderSikbPreviewOnce\(component\)[\s\S]*refreshPreview: refreshSikbPreview/,
	"SIKB should explicitly invalidate and rebuild its preview after a shared source refresh");
assert.match(source,
	/function renderSikbValidationPreview\([\s\S]*SIKB-validatieresultaat[\s\S]*<pre tabindex='0'>%s<\/pre>[\s\S]*text: "Weergave", visible: true, selected: true/,
	"SIKB validation results should open a readable Weergave tab");
assert.match(source,
	/sikb-validation-source-link[\s\S]*data-line[\s\S]*data-column[\s\S]*editor\.gotoLine\(line, Math\.max\(0, column - 1\), true\)/,
	"a clickable SIKB rule/position location should select the source document and navigate its Ace editor");
assert.match(source,
	/data-search[\s\S]*editor\.find\(search, \{ wrap: true, caseSensitive: false, wholeWord: false, regExp: false \}\)[\s\S]*editor\.execCommand\("find"\)/,
	"a clickable validation GUID should open Ace search for every occurrence in the source document");
{
	const start = source.indexOf("function sikbValidationMessageHtml(message)");
	const end = source.indexOf("function openSikbValidationSource", start);
	const renderMessage = new Function("sikbValidationMessageText",
		source.slice(start, end) + "; return sikbValidationMessageHtml;")(
		message => typeof message === "string" ? message : message.message
	);
	const html = renderMessage("Error · XSD: Ongeldig <Package>. (regel 681, positie 7)");
	assert.match(html, /class='sikb-validation-source-link' href='#' data-line='681' data-column='7' data-message='[^']*'>regel 681, positie 7<\/a>/,
		"the rendered SIKB source location should link to its one-based line and position");
	assert.match(html, /data-message='Error · XSD: Ongeldig &lt;Package&gt;\. \(regel 681, positie 7\)'/,
		"each source link should retain the full escaped validation message for its toast");
	assert.match(html, /&lt;Package&gt;/,
		"SIKB validation messages should remain HTML-escaped when a source-position link is rendered");
	const guidHtml = renderMessage("PhysicalProperty (_fd0b70cd-7ca5-de79-c309-ef8d8407924c) en 48b22983-4d52-a145-d2bc-d138f52a679c");
	assert.match(guidHtml,
		/class='sikb-validation-source-link' href='#' data-search='fd0b70cd-7ca5-de79-c309-ef8d8407924c' data-message='[^']*'>_fd0b70cd-7ca5-de79-c309-ef8d8407924c<\/a>/,
		"the optional XML id underscore should remain visible but stay outside the Ace search term");
	assert.match(guidHtml,
		/data-search='48b22983-4d52-a145-d2bc-d138f52a679c' data-message='[^']*'>48b22983-4d52-a145-d2bc-d138f52a679c<\/a>/,
		"every GUID in one validation message should be clickable");
}
{
	const start = source.indexOf("function installSikbValidationSourceLinks(root, preview)");
	const end = source.indexOf("function renderSikbValidationPreview", start);
	const renderStart = source.indexOf("function sikbValidationMessageHtml(message)");
	const renderEnd = source.indexOf("function materializeSikbProfileBookmark", renderStart);
	const renderMessage = new Function("sikbValidationMessageText", source.slice(renderStart, renderEnd) +
		"; return sikbValidationMessageHtml;")(message => message);
	const opened = [];
	const install = new Function("openSikbValidationSource", "sikbValidationMessageHtml",
		source.slice(start, end) + "; return installSikbValidationSourceLinks;")(
		(...args) => opened.push(args), renderMessage);
	let click;
	const node = { addEventListener(name, handler) { assert.equal(name, "click"); click = handler; } };
	const toasts = [];
	const state = {};
	const root = {
		vars(path, value) {
			if(arguments.length === 2) state[path] = value;
			return state[Array.isArray(path) ? path[0] : path];
		},
		app() {
			return { toast(options) {
				const toast = {
					options,
					element: {
						getNode() { return { style: toast.style }; },
						on(name, handler) { assert.equal(name, "click"); toast.click = handler; }
					},
					style: {}, close() { toast.closed = true; }
				};
				toasts.push(toast);
				return toast;
			} };
		}
	};
	install(root, { getNode() { return node; } });
	const previewClick = click;
	install(root, { getNode() { return node; } });
	assert.strictEqual(click, previewClick, "the same DOM node is only wired once");
	const dataNode = { addEventListener(name, handler) { assert.equal(name, "click"); click = handler; } };
	install(root, { getNode() { return dataNode; } });
	assert.notStrictEqual(click, previewClick, "Data and Weergave both get working source links");
	click({ target: dataNode, preventDefault() { throw Error("plain cells must retain normal selection"); } });
	const target = {
		classList: { contains(name) { return name === "sikb-validation-source-link"; } },
		getAttribute(name) {
			return { "data-message": "Fout <regel> & tekst _fd0b70cd-7ca5-de79-c309-ef8d8407924c (regel 681, positie 7)", "data-line": "681",
				"data-column": "7", "data-search": "abc" }[name];
		}
	};
	let prevented = 0;
	click({ target, preventDefault() { prevented++; }, stopPropagation() {} });
	click({ target, preventDefault() { prevented++; }, stopPropagation() {} });
	assert.equal(prevented, 2);
	assert.equal(opened.length, 2, "both links should still navigate to the source");
	assert.equal(toasts.length, 2, "validation messages should stack as separate toasts");
	assert.equal(toasts[0].options.timeout, false);
	assert.equal(toasts[0].style.maxWidth, "350px");
	assert.match(toasts[0].options.content, /Fout &lt;regel&gt; &amp; tekst/);
	assert.match(toasts[0].options.content, /data-search='fd0b70cd-7ca5-de79-c309-ef8d8407924c'/,
		"the XML validation toast preserves its GUID link");
	assert.match(toasts[0].options.content, /data-line='681' data-column='7'/,
		"the XML validation toast preserves its source-position link");
	let toastLinkPrevented = false;
	toasts[0].click({
		target: { classList: { contains(name) { return name === "sikb-validation-source-link"; } },
			getAttribute(name) { return { "data-line": "681", "data-column": "7", "data-search": null }[name]; } },
		preventDefault() { toastLinkPrevented = true; }
	});
	assert.equal(toastLinkPrevented, true);
	assert.deepEqual(opened[2].slice(1), [681, 7, null],
		"a toast position link repeats source navigation without creating a new toast");
	toasts[0].click({
		target: { classList: { contains(name) { return name === "sikb-validation-source-link"; } },
			getAttribute(name) { return { "data-line": null, "data-column": null,
				"data-search": "fd0b70cd-7ca5-de79-c309-ef8d8407924c" }[name]; } },
		preventDefault() {}
	});
	assert.deepEqual(opened[3].slice(1), [0, 0, "fd0b70cd-7ca5-de79-c309-ef8d8407924c"],
		"a toast GUID link repeats its source search");
	assert.equal(toasts.length, 2);
	assert.equal(toasts[0].closed, undefined);
	toasts[0].click({ target: { classList: { contains(name) {
		return name === "sikb-validation-toast-close";
	} } } });
	assert.equal(toasts[0].closed, true);
	assert.equal(toasts[1].closed, undefined, "closing one bookmark should preserve the others");
}
{
	const start = source.indexOf("function openSikbValidationSource(root, line, column, search)");
	const end = source.indexOf("function installSikbValidationSourceLinks", start);
	const profileGuids = [];
	const openSource = new Function("window", "focusSikbProfileSource", source.slice(start, end) +
		"; return openSikbValidationSource;")({ setTimeout(callback) { callback(); } },
		(form, guid) => profileGuids.push([form, guid]));
	const calls = [];
	const definitionRange = { start: { row: 10, column: 24 }, end: { row: 10, column: 77 } };
	let hasDefinition = true;
	const editor = {
		selection: { setRange(range) { calls.push(["setRange", range]); } },
		find(search, options) {
			calls.push(["find", search, options]);
			return options.regExp && hasDefinition ? definitionRange : null;
		},
		execCommand(command) { calls.push(["execCommand", command]); },
		revealRange(range) { calls.push(["revealRange", range]); }
	};
	const ace = { show() { calls.push(["show"]); }, getEditor() { return editor; } };
	const toggle = { getState() { return false; }, execute() { calls.push(["toggle"]); } };
	const formVars = {};
	const sourceForm = {
		qs(selector) { return selector === "#ace" ? ace : toggle; },
		vars(name, value) {
			if(arguments.length === 2) formVars[name] = value;
			return formVars[name];
		}
	};
	const root = {
		vars(path) {
			return path[0] === "sikb.validation.sourceForm" ? sourceForm : null;
		}
	};
	assert.equal(openSource(root, 0, 0, "fd0b70cd-7ca5-de79-c309-ef8d8407924c"), true);
	const guid = "fd0b70cd-7ca5-de79-c309-ef8d8407924c";
	assert.deepEqual(calls.slice(0, 2), [["toggle"], ["show"]]);
	assert.equal(calls[2][0], "find");
	assert.equal(calls[2][2].regExp, true);
	assert.equal(calls[2][2].preventScroll, true);
	const definitionPattern = new RegExp(calls[2][1], "i");
	assert(definitionPattern.test("<Filter gml:id=\"_" + guid + "\">"),
		"een gml:id-definitie heeft voorrang op een verwijzing");
	assert(definitionPattern.test("<Filter id='" + guid + "'>"),
		"een id zonder namespace of underscore blijft een definitie");
	assert(!definitionPattern.test("<ref xlink:href=\"#_" + guid + "\"/>"),
		"een xlink:href is geen ID-definitie");
	assert.deepEqual(calls.slice(3), [
		["find", guid, { wrap: true, caseSensitive: false, wholeWord: false, regExp: false }],
		["execCommand", "find"], ["setRange", definitionRange], ["revealRange", definitionRange]
	], "de GUID blijft in de zoekbalk terwijl de editor de definitie selecteert en toont");
	assert.deepEqual(profileGuids, [[sourceForm, guid]],
		"the validation GUID should drive profile navigation independently from the Ace match position");
	hasDefinition = false;
	calls.length = 0;
	assert.equal(openSource(root, 0, 0, guid), true);
	assert.equal(calls.filter(call => call[0] === "revealRange").length, 0,
		"zonder ID-definitie blijft de gewone GUID-zoektreffer de fallback");
	assert.equal(calls.filter(call => call[0] === "setRange").length, 0,
		"zonder ID-definitie blijft de gewone GUID-zoektreffer geselecteerd");
}
{
	const outer = "11111111-1111-1111-1111-111111111111";
	const child = "22222222-2222-2222-2222-222222222222";
	const sibling = "33333333-3333-3333-3333-333333333333";
	const xml = "<root><feature gml:id='_" + outer + "'><value>outer</value><nested gml:id='_" +
		child + "'><value>child match</value></nested><value>outer tail</value></feature>" +
		"<feature gml:id='_" + sibling + "'><value>sibling</value></feature></root>";
	const cursorStart = source.indexOf("function compareSikbAcePositions(left, right)");
	const cursorEnd = source.indexOf("function resolveSikbSourceIdentity", cursorStart);
	const guidAtAce = new Function("sikbGuidOf", "SIKB_GUID_CURSOR_SCAN_MAX_CHARS_PER_DIRECTION",
		"SIKB_GUID_CURSOR_SCAN_MAX_LINES_PER_DIRECTION", "SIKB_GUID_CURSOR_LINE_MAX_CHARS_PER_DIRECTION",
		"performance", source.slice(cursorStart, cursorEnd) +
		"; return sikbGuidAtAceSelection;")(
		value => (String(value).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i) || [""])[0].toLowerCase(),
		64 * 1024, 64, 4 * 1024, performance);
	let activeOffset = xml.indexOf("child match");
	const aceVars = {};
	const ace = {
		getEditor() {
			return {
				session: {
					doc: {},
					getLine() { return xml; },
					getLength() { return 1; }
				},
				getSelectionRange() { return { start: { row: 0, column: xml.indexOf("outer") } }; },
				getCursorPosition() { return { row: 0, column: activeOffset }; }
			};
		},
		getValue() { return xml; },
		vars(name, value) {
			if(arguments.length === 2) aceVars[name] = value;
			return aceVars[name];
		}
	};
	assert.equal(guidAtAce(ace), child,
		"a nearby nested GUID wins over the enclosing root-feature identity");
	activeOffset = xml.indexOf("sibling");
	assert.equal(guidAtAce(ace), sibling,
		"moving the active cursor across features resolves the nearest GUID again");
	assert.ok(aceVars["sikb.guid-local-metrics"].maxBytes <= 128 * 1024 &&
		aceVars["sikb.guid-local-metrics"].maxLines <= 129,
		"nearby GUIDs resolve within the initial 64 KiB and 64-line window");

	const minifiedGuid = "12121212-1212-1212-1212-121212121212";
	const minifiedLine = "<root>" + "x".repeat(1024 * 1024) +
		"<ref xlink:href='#_" + minifiedGuid + "'/></root>";
	const minifiedCursor = minifiedLine.indexOf(minifiedGuid) + 8;
	const minifiedVars = {};
	const minifiedAce = {
		getEditor() {
			return {
				session: { doc: {}, getLine() { return minifiedLine; }, getLength() { return 1; } },
				getSelectionRange() { return { start: { row: 0, column: minifiedCursor } }; },
				getCursorPosition() { return { row: 0, column: minifiedCursor }; }
			};
		},
		vars(name, value) {
			if(arguments.length === 2) minifiedVars[name] = value;
			return minifiedVars[name];
		}
	};
	assert.equal(guidAtAce(minifiedAce), minifiedGuid,
		"a GUID on one megabyte-long minified XML line resolves from the capped cursor fragment");
	assert.ok(minifiedVars["sikb.guid-local-metrics"].maxBytes <= 8 * 1024,
		"the current-line fast path never scans the full minified megaregel");

	const movementGuid = "23232323-2323-2323-2323-232323232323";
	const movementLines = ["<gml:featureMember>", "<Borehole gml:id='_" + movementGuid + "'>"]
		.concat(Array.from({ length: 40 }, (_, index) => "  <value>ordinary content " + index + "</value>"))
		.concat(["</Borehole>", "</gml:featureMember>"]);
	let movementColumn = 0;
	const movementVars = {};
	const movementAce = {
		getEditor() {
			return {
				session: {
					doc: {}, getLine(row) { return movementLines[row]; }, getLength() { return movementLines.length; }
				},
				getSelectionRange() { return { start: { row: 31, column: movementColumn } }; },
				getCursorPosition() { return { row: 31, column: movementColumn }; }
			};
		},
		vars(name, value) {
			if(arguments.length === 2) movementVars[name] = value;
			return movementVars[name];
		}
	};
	[0, 8, movementLines[31].length].forEach(column => {
		movementColumn = column;
		assert.equal(guidAtAce(movementAce), movementGuid,
			"horizontal movement across an ordinary line keeps the enclosing Borehole identity");
	});

	const nearbyXlink = "24242424-2424-2424-2424-242424242424";
	const nearbyLines = ["<root>", "<relation xlink:href='#_" + nearbyXlink + "'/>",
		"<value>one</value>", "<value>cursor line</value>", "</root>"];
	const nearbyVars = {};
	const nearbyAce = {
		getEditor() {
			return {
				session: { doc: {}, getLine(row) { return nearbyLines[row]; }, getLength() { return nearbyLines.length; } },
				getSelectionRange() { return { start: { row: 3, column: 6 } }; },
				getCursorPosition() { return { row: 3, column: 6 }; }
			};
		},
		vars(name, value) {
			if(arguments.length === 2) nearbyVars[name] = value;
			return nearbyVars[name];
		}
	};
	assert.equal(guidAtAce(nearbyAce), nearbyXlink,
		"a nearby xlink supplies the deterministic fallback when no identified enclosing feature exists");

	const outsideGuid = "34343434-3434-3434-3434-343434343434";
	const outsideLines = ["<gml:featureMember>", "<Borehole gml:id='_" + outsideGuid + "'>"]
		.concat(Array.from({ length: 66 }, (_, index) => "<value>" + index + "</value>"))
		.concat(["</Borehole>", "</gml:featureMember>"]);
	const outsideRow = 67;
	const outsideVars = {};
	const outsideAce = {
		getEditor() {
			return {
				session: {
					doc: {},
					getLine(row) { return outsideLines[row]; },
					getLength() { return outsideLines.length; }
				},
				getSelectionRange() { return { start: { row: outsideRow, column: 8 } }; },
				getCursorPosition() { return { row: outsideRow, column: 8 }; }
			};
		},
		vars(name, value) {
			if(arguments.length === 2) outsideVars[name] = value;
			return outsideVars[name];
		}
	};
	assert.equal(guidAtAce(outsideAce), outsideGuid,
		"the scan widens when the initial window contains no GUID");

	const foldedA = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
	const foldedB = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
	const foldedLines = [
		"<gml:featureMember>",
		"  <imsikb0101:Borehole gml:id='_" + foldedA + "'><gml:Point gml:id='_cccccccc-cccc-cccc-cccc-cccccccccccc'/></imsikb0101:Borehole>",
		"</gml:featureMember>",
		"<gml:featureMember>",
		"  <imsikb0101:Borehole gml:id='_" + foldedB + "'><gml:Point gml:id='_dddddddd-dddd-dddd-dddd-dddddddddddd'/></imsikb0101:Borehole>",
		"</gml:featureMember>"
	];
	let foldedRow = 0;
	const foldedVars = {};
	const foldedAce = {
		getEditor() {
			return {
				session: {
					doc: {},
					getLine(row) { return foldedLines[row]; },
					getLength() { return foldedLines.length; },
					getFoldLine(row) {
						if(row !== 0 && row !== 3) return null;
						return { folds: [{ placeholder: "...", range: {
							start: { row: row, column: 0 }, end: { row: row + 2, column: 20 }
						} }] };
					}
				},
				getSelectionRange() { return { start: { row: foldedRow, column: 0 } }; },
				getCursorPosition() { return { row: foldedRow, column: 0 }; }
			};
		},
		vars(name, value) {
			if(arguments.length === 2) foldedVars[name] = value;
			return foldedVars[name];
		}
	};
	assert.equal(guidAtAce(foldedAce), foldedA,
		"a cursor on a folded featureMember opener should use its first direct child feature GUID");
	foldedRow = 3;
	assert.equal(guidAtAce(foldedAce), foldedB,
		"moving across consecutive folded featureMembers should resolve each sibling independently");
	assert.notEqual(guidAtAce(foldedAce), "dddddddd-dddd-dddd-dddd-dddddddddddd",
		"fold lookahead should not select a nested geometry GUID");

	const measurementA = "79aa79aa-1111-2222-3333-444444444444";
	const measurementB = "eeae5a5b-1111-2222-3333-444444444444";
	const measurementLines = [
		"<gml:featureMember>",
		"  <immetingen:measurementObject gml:id='_" + measurementA + "'/>",
		"  <immetingen:measurementObject gml:id='_" + measurementB + "'/>",
		"</gml:featureMember>"
	];
	let measurementRow = 2;
	const measurementVars = {};
	const measurementAce = {
		getEditor() {
			return {
				session: {
					doc: {}, getLine(row) { return measurementLines[row]; },
					getLength() { return measurementLines.length; },
					getFoldLine() { return { folds: [{ placeholder: "..." }] }; }
				},
				getSelectionRange() { return { start: { row: measurementRow, column: 35 } }; },
				getCursorPosition() { return { row: measurementRow, column: 35 }; }
			};
		},
		vars(name, value) {
			if(arguments.length === 2) measurementVars[name] = value;
			return measurementVars[name];
		}
	};
	assert.equal(guidAtAce(measurementAce), measurementB,
		"the line 80 measurementObject resolves the eeae5a5b GUID under folds");
	measurementRow = 1;
	assert.equal(guidAtAce(measurementAce), measurementA,
		"moving one physical line to line 79 immediately resolves the other measurementObject");
	const freeTextGuid = "c2f893df-79ad-df2c-4e91-e1fe4ef23c05";
	measurementLines[1] = "<note>" + measurementA + "</note>";
	measurementLines[2] = "<note>" + freeTextGuid + "</note>";
	measurementVars["sikb.guid-local-range"] = null;
	measurementVars["sikb.feature-member-range"] = null;
	measurementRow = 2;
	assert.equal(guidAtAce(measurementAce), freeTextGuid,
		"a Characteristic GUID in ordinary XML text resolves without an id or href attribute");

	const boreholeA = "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee";
	const boreholeB = "ffffffff-ffff-ffff-ffff-ffffffffffff";
	const geometry = "99999999-9999-9999-9999-999999999999";
	const featureLines = [
		"<gml:FeatureCollection>",
		"<gml:featureMember>",
		"  <imsikb0101:Borehole gml:id=\"_" + boreholeA + "\">",
		"    <imsikb0101:related xlink:href=\"#_" + boreholeB + "\"/>",
		"    <gml:Point gml:id=\"_" + geometry + "\"><gml:pos>1 2</gml:pos></gml:Point>",
		"    <imsikb0101:name>Borehole A</imsikb0101:name>",
		"  </imsikb0101:Borehole>",
		"</gml:featureMember>",
		"<gml:featureMember>",
		"  <imsikb0101:Borehole gml:id=\"_" + boreholeB + "\">",
		"    <imsikb0101:name>Borehole B</imsikb0101:name>",
		"  </imsikb0101:Borehole>",
		"</gml:featureMember>",
		"</gml:FeatureCollection>"
	];
	let featureCursor = { row: 2, column: 0 };
	let foldedFeatureMember = false;
	const featureVars = {};
	const featureAce = {
		getEditor() {
			return {
				session: {
					doc: {}, getLine(row) { return featureLines[row]; }, getLength() { return featureLines.length; },
					getFoldLine(row) {
						return foldedFeatureMember && row === 1 ? { folds: [{ placeholder: "...", range: {
							start: { row: 1, column: 0 }, end: { row: 7, column: featureLines[7].length }
						} }] } : null;
					}
				},
				getSelectionRange() { return { start: featureCursor }; },
				getCursorPosition() { return featureCursor; }
			};
		},
		vars(name, value) {
			if(arguments.length === 2) featureVars[name] = value;
			return featureVars[name];
		}
	};
	const expectFeatureGuid = (row, column, guid, message) => {
		featureCursor = { row: row, column: column };
		assert.equal(guidAtAce(featureAce), guid, message);
	};
	const idLine = featureLines[2];
	const idAttribute = idLine.indexOf("gml:id");
	const idEquals = idLine.indexOf("=", idAttribute);
	const idQuote = idLine.indexOf("\"", idEquals);
	const idValue = idLine.indexOf(boreholeA);
	expectFeatureGuid(2, idAttribute + 2, boreholeA, "cursor on the gml:id attribute name should use that identity");
	expectFeatureGuid(2, idEquals, boreholeA, "cursor on the gml:id equals sign should use that identity");
	expectFeatureGuid(2, idQuote, boreholeA, "cursor on the gml:id quote should use that identity");
	expectFeatureGuid(2, idValue + 10, boreholeA, "cursor in the middle of a gml:id value should use that identity");
	expectFeatureGuid(2, idLine.indexOf("Borehole") + 2, boreholeA,
		"cursor elsewhere in the same start tag should prefer its gml:id");
	const hrefLine = featureLines[3];
	const hrefAttribute = hrefLine.indexOf("xlink:href");
	const hrefEquals = hrefLine.indexOf("=", hrefAttribute);
	const hrefQuote = hrefLine.indexOf("\"", hrefEquals);
	const hrefValue = hrefLine.indexOf(boreholeB);
	[hrefAttribute + 2, hrefEquals, hrefQuote, hrefValue + 10].forEach(column =>
		expectFeatureGuid(3, column, boreholeB,
			"cursor on any part of xlink:href should use its normalized target GUID"));
	const layerGuid = "abababab-abab-abab-abab-abababababab";
	featureLines.splice(5, 0, "    <imsikb0101:Layer gml:id=\"_" + layerGuid + "\"/>");
	featureVars["sikb.guid-local-range"] = null;
	featureVars["sikb.feature-member-range"] = null;
	expectFeatureGuid(5, featureLines[5].indexOf(layerGuid) + 8, layerGuid,
		"a cursor on a Layer gml:id resolves the specific layer identity");
	featureLines.splice(5, 1);
	const localIdGuid = "db09775c-1111-2222-3333-444444444444";
	featureLines.splice(5, 0, "    <immetingen:lokaalID>#-" + localIdGuid + "</immetingen:lokaalID>");
	featureVars["sikb.guid-local-range"] = null;
	featureVars["sikb.feature-member-range"] = null;
	expectFeatureGuid(5, featureLines[5].indexOf("lokaalID") + 3, localIdGuid,
		"a cursor on a lokaalID element tag should resolve the GUID in its text content");
	featureVars["sikb.guid-local-range"] = null;
	expectFeatureGuid(5, featureLines[5].indexOf(localIdGuid) + 8, localIdGuid,
		"a cursor inside lokaalID element content should resolve its normalized GUID");
	featureLines.splice(5, 1);
	expectFeatureGuid(4, featureLines[4].indexOf("gml:pos") + 2, geometry,
		"the nearby geometry GUID wins without checking XML element type");
	expectFeatureGuid(5, featureLines[5].indexOf("Borehole"), boreholeA,
		"an ordinary line stays with the containing featureMember's feature");
	expectFeatureGuid(6, featureLines[6].indexOf("Borehole"), boreholeA,
		"a closing tag cannot jump to a GUID in the next sibling featureMember");
	expectFeatureGuid(9, featureLines[9].indexOf("Borehole"), boreholeB,
		"find-next in the second Borehole should immediately select the second profile");
	foldedFeatureMember = true;
	featureVars["sikb.guid-local-range"] = null;
	expectFeatureGuid(1, 0, boreholeA,
		"the same XML should resolve identically when its featureMember is folded");

	const resolveStart = source.indexOf("function resolveSikbSourceIdentity");
	const resolveEnd = source.indexOf("function focusSikbPreviewIdentity", resolveStart);
	let synchronousBuilds = 0;
	const resolveSourceIdentity = new Function("sikbGuidAtAceSelection", "buildSikbProfileGuidMap",
		source.slice(resolveStart, resolveEnd) + "; return resolveSikbSourceIdentity;")(
		() => "abababab-abab-abab-abab-abababababab",
		() => { synchronousBuilds++; throw new Error("cursor resolution must not build a global GUID map"); });
	const previewState = { profiles: [{ guids: [boreholeA] }], context: {} };
	const projectGeometryIdentity = resolveSourceIdentity({
		ace: featureAce,
		root: {
			vars() { return null; },
			qs() { return { vars() { return previewState; } }; }
		}
	});
	assert.equal(projectGeometryIdentity, "abababab-abab-abab-abab-abababababab",
		"source detection reports its nearest GUID even before the preview has rendered");
	assert.equal(synchronousBuilds, 0,
		"a cursor identity lookup never synchronously builds the full profile relation index");
}
{
	const start = source.indexOf("function sikbGuidOf(value)");
	const end = source.indexOf("function resolveSampleBoreholes", start);
	const analysisTarget = { ids: ["_66666666-6666-6666-6666-666666666666"] };
	const fieldSample = { ids: ["_77777777-7777-7777-7777-777777777777"] };
	let sampleResolutions = 0;
	const ensureProfileGuids = new Function("uniqueObjects", "resolveCharacteristicTargets",
		"ensureAnalysesByTargetIndex", "collectByReferenceKeys",
		"cachedIdKeysOf", "featureOfInterestTargetsOf", "resolveSampleBoreholes", "cachedIdentifiedObjects", "SikbProfiles", source.slice(start, end) +
		"; return ensureSikbProfileGuids;")(
		values => values.filter((value, index, all) => value && all.indexOf(value) === index),
		object => object === boreholeA ? [characteristic] : [],
		context => context.analysesByTargetKey = context.analysesByTargetKey || {},
		(context, map, targets) => map.get(targets[0]) || [],
		(context, object) => object.ids || [],
		() => [analysisTarget], () => {
			sampleResolutions++;
			return [{ sample: fieldSample, borehole: boreholeA }];
		},
		(context, object) => [object],
		{ sampleProfileTargets: value => [value] }
	);
	const boreholeA = { ids: ["_11111111-1111-1111-1111-111111111111"] };
	const boreholeB = { ids: ["_22222222-2222-2222-2222-222222222222"] };
	const characteristic = { ids: ["_c2f893df-79ad-df2c-4e91-e1fe4ef23c05"] };
	const analysis = { ids: ["_55555555-5555-5555-5555-555555555555"] };
	const analysesByTargetKey = new Map([[boreholeA, [analysis]]]);
	const context = { analysesByTargetKey: analysesByTargetKey, objectIndex: {} };
	assert.ok(ensureProfileGuids(context, { borehole: boreholeA, intervals: [] })
		.includes("55555555-5555-5555-5555-555555555555"),
		"the GUID of a relationally linked analysis should select its owning borehole profile");
	assert.ok(ensureProfileGuids(context, { borehole: boreholeA, intervals: [] })
		.includes("c2f893df-79ad-df2c-4e91-e1fe4ef23c05"),
		"an immetingen:Characteristic GUID belongs to its measurement profile even without its own shape");
	const ownerProfile = { borehole: boreholeA, intervals: [] };
	ensureProfileGuids(context, ownerProfile);
	assert.strictEqual(ownerProfile.guidPriorities["c2f893df-79ad-df2c-4e91-e1fe4ef23c05"], 3,
		"a Characteristic reached from the profile's own layer has stronger ownership than an indirect reference");
	assert.ok(ensureProfileGuids(context, { borehole: boreholeA, intervals: [] })
		.includes("66666666-6666-6666-6666-666666666666"),
		"an xlink target from featureOfInterest should resolve through the profile relation index");
	assert.ok(!ensureProfileGuids(context, { borehole: boreholeB, intervals: [] })
		.includes("55555555-5555-5555-5555-555555555555"),
		"an analysis GUID should not select a different nearby profile");
	const anotherAnalysis = { ids: ["_88888888-8888-8888-8888-888888888888"] };
	analysesByTargetKey.set(boreholeA, [analysis, anotherAnalysis]);
	ensureProfileGuids(context, { borehole: boreholeA, intervals: [] });
	assert.strictEqual(sampleResolutions, 1,
		"GUID preparation reuses sample-to-borehole pairs across different analyses");
	assert.deepEqual(ensureProfileGuids({ legacy: true }, {
		borehole: boreholeA, intervals: [{ target: fieldSample }]
	}), ["11111111-1111-1111-1111-111111111111", "77777777-7777-7777-7777-777777777777"],
	"legacy Meetpunt profiles publish their own and nested interval GUIDs without modern relation indexes");
	const assignStart = source.indexOf("function assignSikbProfileSourceGuids");
	const assignEnd = source.indexOf("function resolveSampleBoreholes", assignStart);
	const assignSourceGuids = new Function("ensureSikbProfileGuids", source.slice(assignStart, assignEnd) +
		"; return assignSikbProfileSourceGuids;")((unused, profile) => profile.guids);
	const profiles = [
		{ guids: ["shared", "first-only"] },
		{ guids: ["shared", "second-only"] }
	];
	assignSourceGuids(profiles, {});
	assert.deepEqual(profiles.map(profile => profile.sourceGuids), [["first-only"], ["second-only"]],
		"ambiguous source GUIDs are omitted so native DOM lookup has one owning SVG marker");
	const layerGuid = "c2f893df-79ad-df2c-4e91-e1fe4ef23c05";
	const relatedProfiles = [
		{ name: "114", guids: [layerGuid], guidPriorities: { [layerGuid]: 4 } },
		{ name: "124", guids: [layerGuid], guidPriorities: { [layerGuid]: 1 } }
	];
	assignSourceGuids(relatedProfiles, {});
	assert.deepEqual(relatedProfiles.map(profile => profile.sourceGuids), [[layerGuid], []],
		"a layer or Characteristic owned directly by 114 beats an indirect reference from 124");
}
{
	const start = source.indexOf("function collectIdentifiedObjects(obj, values, seen)");
	const end = source.indexOf("function objectKeyOf", start);
	const collect = new Function("idKeysOf", source.slice(start, end) +
		"; return collectIdentifiedObjects;")(object => object.ids || []);
	const foreign = { ids: ["foreign"] };
	const owner = { ids: ["owner"], child: { ids: ["child"] },
		"@_xlink:href-resolved": foreign };
	assert.deepEqual(collect(owner).map(object => object.ids[0]), ["owner", "child"],
		"a resolved cross-reference must not turn another profile's object into a contained GUID marker");
	let idLookups = 0;
	const idKeys = object => { idLookups++; return object.ids || []; };
	const guidStart = source.indexOf("function sikbGuidOf(value)");
	const guidEnd = source.indexOf("function sikbAnalysisSourceTargets", guidStart);
	const sourceGuids = new Function("idKeysOf", "cachedIdKeysOf",
		source.slice(start, end) + source.slice(guidStart, guidEnd) +
		"; return cachedSikbSourceGuids;")(idKeys, (context, object) => idKeys(object));
	const nested = { ids: ["_11111111-1111-1111-1111-111111111111"] };
	const cachedOwner = { ids: ["_22222222-2222-2222-2222-222222222222"], nested: nested };
	const cacheContext = {};
	assert.deepEqual(sourceGuids(cacheContext, cachedOwner), [
		"22222222-2222-2222-2222-222222222222", "11111111-1111-1111-1111-111111111111"
	]);
	const firstLookups = idLookups;
	assert.deepEqual(sourceGuids(cacheContext, cachedOwner), [
		"22222222-2222-2222-2222-222222222222", "11111111-1111-1111-1111-111111111111"
	]);
	assert.equal(idLookups, firstLookups,
		"reused relation targets should not rescan their descendants or rederive their GUIDs");
}
{
	const start = source.indexOf("function sikbGuidOf(value)");
	const end = source.indexOf("function ensureSikbProfileGuids", start);
	const normalizeGuid = new Function(source.slice(start, end) + "; return sikbGuidOf;")();
	[
		"11111111-1111-1111-1111-111111111111",
		"_11111111-1111-1111-1111-111111111111",
		"#_11111111-1111-1111-1111-111111111111",
		"-11111111-1111-1111-1111-111111111111",
		"#-11111111-1111-1111-1111-111111111111"
	].forEach(value => assert.equal(normalizeGuid(value),
		"11111111-1111-1111-1111-111111111111",
		"all supported SIKB GUID prefixes should normalize to one canonical UUID"));
}
{
	const start = source.indexOf("function sikbProfileVisibleInViewport(card, viewport)");
	const end = source.indexOf("function enhanceSikbProfileZoom", start);
	const frames = new Map();
	const cancelled = new Set();
	let nextFrame = 0;
	const timers = new Map();
	let nextTimer = 0;
	const browser = {
		requestAnimationFrame(callback) { const id = ++nextFrame; frames.set(id, callback); return id; },
		cancelAnimationFrame(id) { cancelled.add(id); },
		setTimeout(callback, delay) { const id = ++nextTimer; timers.set(id, { callback, delay }); return id; },
		clearTimeout(id) { timers.delete(id); }
	};
	let wheelDelta = { x: 0, y: 0 };
	const api = new Function("window", "sikbPreviewContentNodeOf", "sikbProfileZoomWheelPixels",
		"sikbProfileZoomClosest", "SIKB_PROFILE_CLICK_FOCUS_SCALE",
		"SIKB_PROFILE_CLICK_FOCUS_WIDTH_RATIO", "scheduleSikbPreviewLoadMore",
		"noteSikbProfileInteraction", source.slice(start, end) +
		"; return { attach: attachSikbProfileZoom, visible: sikbProfileVisibleInViewport }; ")(
		browser, () => root, () => wheelDelta,
		(target, selector) => selector === ".sikb-profile-zoom-viewport" ? viewport : null,
		1.8, 0.94, () => {}, () => {});
	let scale = 1, x = 0, y = 0, panelZoom = 1;
	let proxyScrollListener;
	const scrollSpacer = { style: {} };
	const scrollProxy = {
		clientHeight: 300, scrollTop: 0,
		querySelector() { return scrollSpacer; },
		addEventListener(name, listener) { if(name === "scroll") proxyScrollListener = listener; },
		removeEventListener() {},
		contains(target) { return target === this; }
	};
	const viewport = {
		clientWidth: 400, clientHeight: 300, scrollLeft: 0, scrollTop: 0,
		querySelector(selector) { return selector === ".sikb-profile-scroll-proxy" ? scrollProxy : content; },
		getBoundingClientRect() { return { left: 0, top: 0, right: 400 * panelZoom,
			bottom: 300 * panelZoom, width: 400 * panelZoom, height: 300 * panelZoom }; }
	};
	const style = {};
	let transformValue = "";
	let layerRefreshes = 0;
	Object.defineProperty(style, "transform", {
		get() { return transformValue; },
		set(value) {
			transformValue = value;
			if(value === "none") return;
			const numbers = value.match(/-?\d+(?:\.\d+)?/g).map(Number);
			scale = numbers[0]; x = numbers[4]; y = numbers[5];
		}
	});
	const content = {
		style: style, scrollWidth: 400, scrollHeight: 2000, offsetHeight: 2000,
		get offsetWidth() {
			if(style.transform === "none" && style.willChange === "auto") layerRefreshes++;
			return 400;
		},
		getBoundingClientRect() { return {
			left: (x - viewport.scrollLeft) * panelZoom,
			top: (y - viewport.scrollTop) * panelZoom,
			right: (x + 400 * scale - viewport.scrollLeft) * panelZoom,
			bottom: (y + 2000 * scale - viewport.scrollTop) * panelZoom,
			width: 400 * scale * panelZoom,
			height: 2000 * scale * panelZoom
		}; }
	};
	const pointerHandlers = {};
	const root = {
		querySelector() { return viewport; },
		addEventListener(name, listener) { pointerHandlers[name] = listener; },
		removeEventListener() {}
	};
	const cardAt = top => ({
		getBoundingClientRect() {
			return {
				left: (x + 30 * scale - viewport.scrollLeft) * panelZoom,
				top: (y + top * scale - viewport.scrollTop) * panelZoom,
				right: (x + 330 * scale - viewport.scrollLeft) * panelZoom,
				bottom: (y + (top + 180) * scale - viewport.scrollTop) * panelZoom,
				width: 300 * scale * panelZoom,
				height: 180 * scale * panelZoom
			};
		}
	});
	const card109 = cardAt(80);
	const card118 = cardAt(1500);
	assert.strictEqual(api.visible(card109, viewport), true, "profile 109 begins inside the inset viewport");
	assert.strictEqual(api.visible(card118, viewport), false, "profile 118 begins outside the internal viewport");
	api.attach({});
	const zoom = root._sikbProfileZoom;
	zoom.focusProfile(card118);
	assert.strictEqual(api.visible(card118, viewport), true,
		"downward navigation must bring profile 118 into the internal zoom viewport");
	zoom.focusProfile(card109);
	assert.strictEqual(api.visible(card109, viewport), true,
		"upward navigation must bring profile 109 back into view");
	viewport.scrollTop = 360;
	zoom.refresh();
	const staleFrame = nextFrame;
	zoom.focusProfile(card118);
	assert.strictEqual(viewport.scrollTop, 0,
		"an old scrollIntoView offset must be cleared before computing the transform");
	assert(cancelled.has(staleFrame), "the previous zoom animation is cancelled by the latest GUID");
	assert.strictEqual(api.visible(card118, viewport), true,
		"the latest rapid downward update remains visible after an older animation is cancelled");
	assert(scrollProxy.scrollTop > 0, "de native scrollbar volgt profielnavigatie");
	proxyScrollListener();
	content.querySelector = () => ({
		offsetWidth: 200, offsetLeft: 0,
		children: [{ offsetTop: 0, offsetHeight: 100, classList: { contains() { return false; } } }]
	});
	assert.strictEqual(zoom.fitLayout(1, 1, "horizontal"), true);
	assert(Math.abs(scale - 1.84) < 0.01,
		"horizontaal vult de breedte, onafhankelijk van de beschikbare hoogte");
	assert.strictEqual(zoom.fitLayout(1, 1, "vertical"), true);
	assert(Math.abs(scale - 2.68) < 0.01,
		"verticaal vult de hoogte, onafhankelijk van de beschikbare breedte");
	content.querySelector = () => ({
		offsetWidth: 800, offsetLeft: 0,
		children: [{ offsetTop: 0, offsetHeight: 100, classList: { contains() { return false; } } }]
	});
	assert.strictEqual(zoom.fitLayout(4, 1, "horizontal"), true);
	const selectedLayoutScale = scale;
	zoom.focusProfile(card118);
	assert.strictEqual(scale, selectedLayoutScale,
		"editorvolgen behoudt de schaal van de gekozen horizontale profielindeling");
	assert.strictEqual(api.visible(card118, viewport), true,
		"editorvolgen brengt het profiel in beeld zonder naar één kaart in te zoomen");
	zoom.focusProfile(card109);
	assert.strictEqual(scale, selectedLayoutScale,
		"ook de volgende cursorverplaatsing behoudt de gekozen profielschaal");
	assert.strictEqual(zoom.refitLayout(4, 1, "horizontal"), true,
		"automatische editorfocus laat de gekozen indeling actief voor een latere resize");
	content.querySelector = () => ({
		offsetWidth: 368, offsetLeft: 0,
		children: [{ offsetTop: 0, offsetHeight: 100, classList: { contains() { return false; } } }]
	});
	assert.strictEqual(zoom.fitLayout(1, 1, "horizontal"), true);
	panelZoom = 1.25;
	zoom.focusProfile(card118);
	const zoomedCard = card118.getBoundingClientRect();
	const zoomedViewport = viewport.getBoundingClientRect();
	assert(zoomedCard.top >= zoomedViewport.top + 20 * panelZoom - 1 &&
		zoomedCard.bottom <= zoomedViewport.bottom - 20 * panelZoom + 1,
		"editorvolgen toont een passend profiel volledig binnen een 125% gezoomd Panel");
	assert(zoomedCard.left >= zoomedViewport.left + 16 * panelZoom - 1 &&
		zoomedCard.right <= zoomedViewport.right - 16 * panelZoom + 1,
		"editorvolgen houdt ook de horizontale profielranden binnen het gezoomde Panel");
	proxyScrollListener();
	scrollProxy.scrollTop = 250;
	proxyScrollListener();
	assert(Math.abs(y + 250) < 1, "slepen van de native scrollbar verplaatst de profielinhoud");
	let prevented = false;
	pointerHandlers.pointerdown({
		target: scrollProxy, button: 0,
		preventDefault() { prevented = true; }
	});
	assert.strictEqual(prevented, false, "de profiel-draghandler onderschept de native scrollbar niet");
	wheelDelta = { x: 120, y: 0 };
	const beforeFrame = nextFrame;
	prevented = false;
	pointerHandlers.wheel({ target: content, defaultPrevented: false,
		preventDefault() { prevented = true; } });
	assert.strictEqual(prevented, true, "horizontale trackpadbeweging mag geen browser-scroll veroorzaken");
	assert.strictEqual(nextFrame, beforeFrame, "een zuiver horizontale veeg plant geen pananimatie");
	wheelDelta = { x: 120, y: 80 };
	const beforeX = x, beforeY = y;
	pointerHandlers.wheel({ target: content, defaultPrevented: false,
		preventDefault() {} });
	frames.get(nextFrame)();
	assert.strictEqual(x, beforeX, "een diagonale veeg verandert de horizontale positie niet");
	assert(y < beforeY, "de verticale delta van een diagonale veeg blijft werken");
	wheelDelta = { x: 0, y: -120 };
	const zoomEvent = { target: content, defaultPrevented: false, ctrlKey: true,
		clientX: 160, clientY: 100, preventDefault() {} };
	pointerHandlers.wheel(zoomEvent);
	const firstTimer = nextTimer;
	assert.strictEqual(timers.get(firstTimer).delay, 450,
		"the raster refresh waits 450 ms after a zoom action");
	assert.strictEqual(style.willChange, "transform", "zoom temporarily promotes the transform layer");
	pointerHandlers.wheel(zoomEvent);
	assert.strictEqual(timers.has(firstTimer), false,
		"a subsequent zoom cancels the previous raster refresh");
	assert.strictEqual(timers.size, 1, "rapid zoom actions share one pending refresh");
	assert.strictEqual(layerRefreshes, 0, "the zoom layer remains intact during zoom");
	const waitingTimer = timers.get(nextTimer);
	timers.delete(nextTimer);
	waitingTimer.callback();
	assert.strictEqual(timers.get(nextTimer).delay, 16,
		"the refresh waits for an unfinished zoom animation");
	assert.strictEqual(layerRefreshes, 0);
	let currentFrame = nextFrame;
	for(let count = 0; count < 100; count++) {
		frames.get(currentFrame)();
		if(nextFrame === currentFrame) break;
		currentFrame = nextFrame;
	}
	const lastTimer = nextTimer;
	const refresh = timers.get(lastTimer);
	assert.strictEqual(refresh.delay, 16,
		"a running animation postpones the redraw only until its final frame");
	timers.delete(lastTimer);
	const settledTransform = style.transform;
	refresh.callback();
	assert.strictEqual(style.willChange, "auto", "the compositor hint is removed at the final zoom scale");
	assert.strictEqual(layerRefreshes, 1, "the transformed layer is invalidated after zoom settles");
	assert.strictEqual(style.transform, settledTransform, "the final zoom transform is restored unchanged");
	assert.strictEqual(timers.size, 0, "the final redraw needs no further timeout");
	pointerHandlers.wheel(zoomEvent);
	const discardedTimer = nextTimer;
	zoom.destroy();
	assert.strictEqual(timers.has(discardedTimer), false,
		"destroying the preview cancels its pending SVG refresh");
}
{
	const start = source.indexOf("function materializeSikbProfileBookmark");
	const end = source.indexOf("function focusSikbProfileSource", start);
	const focusSource = source.slice(start, end);
	assert.doesNotMatch(focusSource, /renderSikbPreviewBatch|buildSikbProfileGuidMap|profileByGuid/,
		"cursor-driven preview focus must use existing bookmarks without building or rendering profiles");
	let bookmarkCalls = 0;
	let cardRenders = 0;
	const focused = {
		classList: { toggle() {} },
		hasAttribute() { return false; },
		scrollIntoView() {}
	};
	const content = { querySelectorAll() { return [focused]; } };
	const preview = {};
	const rootVars = {
		"document.sourceIdentity.findBookmark": () => { bookmarkCalls++; return focused; },
		"document.sourceIdentity.focusBookmark": () => { bookmarkCalls++; return focused; }
	};
	const focus = new Function("sikbGuidOf", "renderBoreholeProfileCard", "enhanceSikbProfileZoom",
		"sikbPreviewGridOf", "updateSikbProfileGridColumns", "sikbPreviewContentNodeOf",
		"attachSikbProfileZoom", "applySikbUnrelatedProfileMode",
		focusSource + "; return focusSikbProfileCard;")(
		value => (String(value).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i) || [""])[0].toLowerCase(),
		() => { cardRenders++; return ""; }, () => {}, () => null, () => {}, () => content, () => {}, () => {});
	const result = focus({
		qs(name) { return name === "#preview" ? preview : null; },
		vars(name, value) {
			const key = Array.isArray(name) ? name[0] : name;
			if(arguments.length === 2) rootVars[key] = value;
			return rootVars[key];
		}
	}, "#_12121212-1212-1212-1212-121212121212");
	assert.strictEqual(result, true, "a visible bookmark is focused directly");
	assert.equal(bookmarkCalls, 2, "one direct probe and one focus lookup handle a visible card");
	assert.equal(cardRenders, 0, "a visible bookmark does not materialize or rebuild preview content");
	const placeholder = {
		parentNode: {},
		hasAttribute(name) { return name === "data-sikb-profile-placeholder"; },
		getAttribute(name) { return name === "data-sikb-profile-placeholder" ? "0" : null; },
		insertAdjacentHTML() {}, remove() {}
	};
	let lookup = 0;
	rootVars["document.sourceIdentity.findBookmark"] = () => (++lookup === 1 ? placeholder : focused);
	preview.vars = () => ({ profiles: [{}], registry: {}, patternScope: {}, context: {} });
	assert.strictEqual(focus({
		qs(name) { return name === "#preview" ? preview : null; },
		vars(name, value) {
			const key = Array.isArray(name) ? name[0] : name;
			if(arguments.length === 2) rootVars[key] = value;
			return rootVars[key];
		}
	}, "12121212-1212-1212-1212-121212121212"), true,
	"a lazy bookmark materializes and focuses its one requested profile");
	assert.equal(cardRenders, 1, "a lazy cursor hit materializes exactly one card");
	const selection = new Set(["124"]);
	const card = name => ({
		classList: {
			contains(value) { return value === "selected" && selection.has(name); },
			toggle(value, enabled) { if(value === "selected") enabled ? selection.add(name) : selection.delete(name); },
			remove(value) { if(value === "selected") selection.delete(name); }
		},
		hasAttribute() { return false; },
		scrollIntoView() {}
	});
	const card114 = card("114");
	const card124 = card("124");
	const content114 = {
		querySelectorAll(selector) { return selector === ".sikb-profile-card" ? [card114, card124] :
			[card114, card124].filter(card => card.classList.contains("selected")); }
	};
	const activeVars = {
		"document.sourceIdentity.findBookmark": () => card114,
		"document.sourceIdentity.focusBookmark": () => card114
	};
	const select114 = new Function("sikbGuidOf", "renderBoreholeProfileCard", "enhanceSikbProfileZoom",
		"sikbPreviewGridOf", "updateSikbProfileGridColumns", "sikbPreviewContentNodeOf",
		"attachSikbProfileZoom", "applySikbUnrelatedProfileMode",
		focusSource + "; return focusSikbProfileCard;")(
		value => (String(value).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i) || [""])[0].toLowerCase(),
		() => "", () => {}, () => null, () => {}, () => content114, () => {}, () => {});
	const activeRoot = {
		qs() { return {}; },
		vars(name, value) {
			const key = Array.isArray(name) ? name[0] : name;
			if(arguments.length === 2) activeVars[key] = value;
			return activeVars[key];
		}
	};
	assert.strictEqual(select114(activeRoot, "c2f893df-79ad-df2c-4e91-e1fe4ef23c05"), true);
	assert.deepEqual(Array.from(selection), ["114"],
		"a GUID resolved to profile 114 replaces the old active profile 124, not merely its scroll position");
	activeVars["document.sourceIdentity.findBookmark"] = () => false;
	activeVars["document.sourceIdentity.focusBookmark"] = () => false;
	assert.strictEqual(select114(activeRoot, "11111111-1111-1111-1111-111111111111"), false);
	assert.deepEqual(Array.from(selection), [],
		"a missing GUID clears stale active profile 114 instead of leaving an incorrect selection");
}
assert.match(source,
	/callback_node\(node\)[\s\S]*node\.vars\("sikb\.validation\.sourceNode", parent\)[\s\S]*callback\(form\)[\s\S]*form\.vars\("sikb\.validation\.sourceForm", sourceForm\)/,
	"generated SIKB validation results should retain runtime links to their source document");
assert.match(source,
	/function ensureSikbProfileGuids[\s\S]*resolveCharacteristicTargets[\s\S]*analysesByTargetKey[\s\S]*cachedSikbSourceGuids[\s\S]*data-sikb-guids/,
	"profile cards should expose GUIDs derived from their borehole, intervals, characteristics and analyses");
assert.match(source,
	/function renderSikbProfileSourceBookmarks[\s\S]*data-sikb-profile-placeholder[\s\S]*data-source-id[\s\S]*data-source-focus-target/,
	"lazy SIKB profiles should expose lightweight DOM bookmarks before their cards are rendered");
assert.match(source,
	/function applySikbPreviewFilters[\s\S]*bookmarkEntries[\s\S]*const placeholders = renderSikbProfileSourceBookmarks[\s\S]*grid\.innerHTML = placeholders/,
	"filter and sort resets should restore ordered bookmarks instead of leaving a white preview");
{
	const start = source.indexOf("function renderSikbProfileSourceBookmarks(");
	const end = source.indexOf("function renderSikbPreviewFilterControls(", start);
	const renderBookmarks = new Function("js", "SikbProfiles", "sikbLocale", "sikbProfilePlaceholderHeight",
		"ensureSikbProfileGuids", source.slice(start, end) +
		"; return renderSikbProfileSourceBookmarks;")({
		sf(template, ...values) {
			return template.replace(/%[sdH]/g, () => String(values.shift()));
		}
	}, { profileCollectionCounts() { return { Laag: 0, Filter: 0, Afwerking: 0, Monster: 0 }; } },
	value => value,
	() => 500, () => []);
	const profiles = [{ sourceGuids: ["matching-guid"] }, { sourceGuids: ["hidden-guid"] }];
	const markup = renderBookmarks(profiles, {}, [
		{ profile: profiles[0], index: 0 },
		{ profile: profiles[1], index: 1, filteredOut: true }
	]);
	assert.match(markup, /class='sikb-profile-placeholder'[^>]*data-sikb-profile-placeholder='0'[^>]*data-source-id='matching-guid'/);
	assert.match(markup, /<span class='sikb-profile-bookmark filtered-out' hidden[^>]*data-sikb-profile-placeholder='1'[^>]*data-source-id='hidden-guid'/,
		"uitgefilterde profielen behouden hun bronbookmark zonder een zichtbaar rasterkader");
	assert.strictEqual((markup.match(/class='sikb-profile-placeholder'/g) || []).length, 1,
		"alleen treffers reserveren profielruimte in het raster");
	assert.match(source, /const bookmarkEntries = renderState\.matches\.concat[\s\S]*filteredOut: true[\s\S]*renderSikbProfileSourceBookmarks/);
	const css = fs.readFileSync(path.resolve(__dirname,
		"../src/vcl-comps/Tabs$/Document.sikb.css.js"), "utf8");
	assert.match(css, /"\.sikb-profile-bookmark": "display:none;"/);
}
assert.match(source,
	/grid\.innerHTML = placeholders[\s\S]*renderSikbPreviewBatch\(preview, renderState\.initialBatchSize\);\s*restoreSikbCurrentProfile\(preview\)/,
	"a grid rebuild reapplies the active cursor bookmark even when its GUID has not changed");
assert.doesNotMatch(source, /profileByGuid|buildSikbProfileGuidMap|scheduleSikbProfileGuidIndex/,
	"SIKB navigation should not maintain a separate JavaScript GUID index");
assert.match(source,
	/function sikbGuidAtAceSelection[\s\S]*sikbAceLocalWindow[\s\S]*sikb\.guid-local-range[\s\S]*function resolveSikbSourceIdentity/,
	"the current Ace match should resolve through a bounded local XML window and cached feature range");
assert.match(source,
	/document\.resolveSourceIdentity[\s\S]*resolveSikbSourceIdentity[\s\S]*document\.focusPreviewIdentity[\s\S]*focusSikbPreviewIdentity/,
	"SIKB should supply domain resolver and preview focus hooks to the generic event flow");
assert.match(source,
	/"-follow-editor\.label": "Weergave volgt editor"[\s\S]*"-follow-editor\.label": "View follows editor"/,
	"Follow editor should use the existing locale namespace");
assert.match(source,
	/document\.sourceIdentity\.skipNextFindSync[\s\S]*clearTimeout\("document-source-identity-follow"\)[\s\S]*focusSikbProfileSource\(sourceForm, search\)/,
	"an initial validation-link search should preserve direct GUID identity instead of feeding back through its programmatic cursor move");
assert.match(source,
	/validate-sikb-xml[\s\S]*sikb-action-label[\s\S]*aria-label[\s\S]*toetsen-sikb[\s\S]*sikb-action-label[\s\S]*aria-label/,
	"Validate and Test should remain separate accessible primary popup actions in wide and compact modes");
assert.match(source,
	/validate-sikb-xml[\s\S]*fa-caret-down sikb-action-caret[\s\S]*toetsen-sikb[\s\S]*fa-caret-down sikb-action-caret/,
	"Validate and Test should retain a chevron like the other popup actions");
assert.match(source,
	/documentActionsMenu\.setVisible\(onderzoekImportVisible\)/,
	"the generic Actions menu should remain hidden when SIKB contributes no actual action items");
assert.doesNotMatch(source, /sikb-compact-primary-actions|installSikbResponsiveMenubar/,
	"Validate and Test should follow the shared document menubar style instead of a separate compact mode");
assert.match(source,
	/function invalidateSikbSourceIdentity[\s\S]*sikb\.guid-local-range/,
	"source edits should invalidate the cursor-local GUID cache");
assert.match(source,
	/const currentProfileContent = currentContent && currentContent\.querySelector\("\.sikb-profile-grid,\.sikb-sample-testing-report"\)/,
	"a previously rendered but now empty preview must be rebuilt before focus");
assert.match(source,
	/sikb\.guid-local-metrics[\s\S]*scans[\s\S]*hits[\s\S]*misses[\s\S]*duration/,
	"bounded GUID resolution should retain scan, hit, miss, byte and duration metrics");
assert.match(source,
	/classList\.toggle\("selected", candidate === card\)[\s\S]*focusProfile\(card\)/,
	"the selected profile should have an explicit visual state");
assert.match(source,
	/if\(isValidationResult\) \{[\s\S]*renderSikbValidationPreview\(action, result\)/,
	"SIKB validation activation should render its validation preview");
assert.doesNotMatch(source,
	/action\.ud\("#tab-preview"\)\.setVisible\(!isValidationResult\)/,
	"SIKB validation results should not hide the Weergave tab");
assert.match(source,
	/await OL\.ud\("#ol-document-added"\)\.execute\(\{\s*keys: sikbMapLayerKeysForMode\(info, mode\), restored: evt && evt\.restored === true\s*\}\)/,
	"successful SIKB additions delegate layout, selection and label zoom to the shared map action");
assert.doesNotMatch(source, /focusSikbMapNode|fit-sikb-map-node|extentOfSikbMapNode/,
	"SIKB no longer owns a separate navigation or delayed-fit implementation");
assert.match(source,
	/workspace: \{[\s\S]*layerType\(root\)[\s\S]*isSikbTestingResult[\s\S]*\? "testing" : null[\s\S]*addToMap\(root, layerType, evt\)[\s\S]*showSikbOnMap\(action, layerType, evt\)/,
	"SIKB testing documents should expose a semantic testing layer type to the map workspace");
assert.match(testingLayerSource,
	/workspace: \{[\s\S]*layerType: "testing"[\s\S]*documentUris: documentUris/,
	"SIKB testing map layers should retain their semantic type and source-document URIs");
{
	const start = testingLayerSource.indexOf("const testingDocumentUrisForItems =");
	const end = testingLayerSource.indexOf("const removeLayerFromCollection =", start);
	const urisForItems = new Function(testingLayerSource.slice(start, end) +
		"; return testingDocumentUrisForItems;")();
	assert.deepEqual(urisForItems([
		{ testingEntry: { document: { info: { uri: "document://T13" } } } },
		{ testingEntry: { document: { info: { uri: "document://T12" } } } },
		{ testingEntry: { document: { info: { uri: "document://T13" } } } }
	]), ["document://T12", "document://T13"],
	"testing layer metadata should contain stable, unique source-document URIs");
}

{
	const start = source.indexOf("function focusSikbPreviewIdentity(identity, context)");
	const end = source.indexOf("function invalidateSikbSourceIdentity", start);
	let rendered = false;
	let renders = 0;
	let focusAttempts = 0;
	const focus = new Function("sikbGuidOf", "focusSikbRelatedProfiles", "sikbPreviewGridOf",
		"renderSikbPreviewOnce", "clearSikbProfileSelection", "sikbPreviewContentNodeOf",
		"sikbSourceProfileVisibility", source.slice(start, end) + "; return focusSikbPreviewIdentity;")(
		value => (String(value).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i) || [""])[0].toLowerCase(),
		() => { focusAttempts++; return rendered; },
		() => null,
		() => { renders++; rendered = true; return Promise.resolve(true); }, () => {},
		() => ({ querySelector() { return {}; } }), () => ({ visible: true }));
	Promise.resolve(focus("c2f893df-79ad-df2c-4e91-e1fe4ef23c05", {
		root: { qs() { return { vars() { return null; } }; } }
	})).then(result => {
		assert.strictEqual(result, true,
			"a Characteristic GUID refocuses after the initially blank preview has rendered");
		assert.strictEqual(renders, 1);
		assert.strictEqual(focusAttempts, 2);
		let finishRender;
		let generation = 1;
		let staleFocusAttempts = 0;
		const staleFocus = new Function("sikbGuidOf", "focusSikbRelatedProfiles", "sikbPreviewGridOf",
			"renderSikbPreviewOnce", "clearSikbProfileSelection", "sikbPreviewContentNodeOf",
			"sikbSourceProfileVisibility", source.slice(start, end) + "; return focusSikbPreviewIdentity;")(
			value => (String(value).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i) || [""])[0].toLowerCase(),
			() => { staleFocusAttempts++; return false; },
			() => null,
			() => new Promise(resolve => { finishRender = resolve; }), () => {},
			() => ({ querySelector() { return {}; } }), () => ({ visible: true }));
		const pending = staleFocus("c2f893df-79ad-df2c-4e91-e1fe4ef23c05", {
			generation: 1,
			root: {
				qs() { return { vars() { return null; } }; },
				vars() { return generation; }
			}
		});
		generation = 2;
		finishRender(true);
		return pending.then(staleResult => {
			assert.strictEqual(staleResult, false,
				"an older render may not focus after a newer cursor movement");
			assert.strictEqual(staleFocusAttempts, 1);
		});
	}).then(() => {
		const first = "11111111-1111-1111-1111-111111111111";
		const last = "22222222-2222-2222-2222-222222222222";
		let finishPending;
		let generation = 1;
		const focused = [];
		const pending = { promise: new Promise(resolve => { finishPending = resolve; }) };
		const preview = { vars() { return pending; } };
		const pendingFocus = new Function("sikbGuidOf", "focusSikbRelatedProfiles", "sikbPreviewGridOf",
			"renderSikbPreviewOnce", "clearSikbProfileSelection", "sikbPreviewContentNodeOf",
			"sikbSourceProfileVisibility", source.slice(start, end) + "; return focusSikbPreviewIdentity;")(
			value => (String(value).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i) || [""])[0].toLowerCase(),
			(root, guid) => { focused.push(guid); return true; },
			() => ({}),
			() => { throw Error("an existing grid must not start a second render"); }, () => {},
			() => ({ querySelector() { return {}; } }), () => ({ visible: true }));
		const root = { qs() { return preview; }, vars() { return generation; } };
		const earlier = pendingFocus(first, { root: root, generation: 1 });
		generation = 2;
		const latest = pendingFocus(last, { root: root, generation: 2 });
		assert.deepStrictEqual(focused, [],
			"a present but unfinished grid must not be focused before its markers are ready");
		finishPending(true);
		return Promise.all([earlier, latest]).then(results => {
			assert.deepStrictEqual(results, [false, true]);
			assert.deepStrictEqual(focused, [last],
				"after rapid cursor movement only the final GUID is focused when the pending grid completes");
		});
	}).then(() => {
		const first = "11111111-1111-1111-1111-111111111111";
		const last = "22222222-2222-2222-2222-222222222222";
		const frames = [];
		let generation = 1;
		let activeGuid = "";
		const focused = [];
		const preview = { vars() { return null; } };
		const focus = new Function("window", "sikbGuidOf", "focusSikbRelatedProfiles", "sikbPreviewGridOf",
			"renderSikbPreviewOnce", "clearSikbProfileSelection", "sikbPreviewContentNodeOf",
			"sikbSourceProfileVisibility", source.slice(start, end) + "; return focusSikbPreviewIdentity;")(
			{ requestAnimationFrame(callback) { frames.push(callback); } },
			value => (String(value).match(/[0-9a-f]{8}-[0-9a-f-]{27}/i) || [""])[0].toLowerCase(),
			(root, guid) => { activeGuid = guid; focused.push(guid); return true; },
			() => ({}), () => true, () => {},
			() => ({ querySelector() { return {}; } }),
			() => ({ visible: activeGuid === last }));
		const root = { qs() { return preview; }, vars() { return generation; } };
		const stale = focus(first, { root: root, generation: 1 });
		assert.strictEqual(frames.length, 1, "an offscreen card requests one post-layout visibility retry");
		generation = 2;
		const newest = focus(last, { root: root, generation: 2 });
		frames[0]();
		return Promise.all([stale, newest]).then(results => {
			assert.deepStrictEqual(results, [false, true]);
			assert.deepStrictEqual(focused, [first, first, last],
				"an old visibility retry cannot scroll or select after the later GUID has won");
		});
	}).then(() => {
		console.log("SIKB document action menu tests passed");
	}).catch(error => { console.error(error); process.exitCode = 1; });
}
