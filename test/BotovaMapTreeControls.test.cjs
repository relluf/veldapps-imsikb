"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const testing = fs.readFileSync(path.resolve(__dirname, "../src/ol/layers/Testing.js"), "utf8");
const shared = fs.readFileSync(path.resolve(__dirname, "../../../veldoffice.nl/veldoffice-vcl-comps/src/cavalion-blocks/veldapps/OpenLayers.js"), "utf8");
const section = (source, start, end) => {
    const a = source.indexOf(start), b = source.indexOf(end, a);
    assert(a >= 0 && b > a, start);
    return source.slice(a, b);
};
const helpers = new Function("toetsoordeelHintLabel",
    section(testing, "const toetsoordeelSeverity =", "const testingFeatureStyle =") +
    section(testing, "const testingVisibilityClick =", "const addToMap =") +
    "; return { testingVisibilityClick, worstTestingAssessment, updateTestingLegendSummaries, renderedTestingCounts };")(
    value => value.Omschrijving || value.Afkorting || ""
);
const sikbFacet = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const countHtml = new Function("js", section(sikbFacet, "function sikbLayerCountHtml(", "function renameSikbTestingLayerNode(") +
    "; return sikbLayerCountHtml;")({ sf: (format, value) => format.replace("%d", value) });
const linkedCount = countHtml(25);
assert.match(linkedCount, /<a href='#' class='legend-count' style='font-size:0\.8em'>\(25\)<\/a>/,
    "the existing small count style applies to the clickable testing count");
const values = [];
const collection = { getArray: () => values, insertAt(index, layer) { values.splice(index, 0, layer); },
    remove(layer) { values.splice(values.indexOf(layer), 1); } };
const map = { getLayers: () => collection };
const fakeGroup = { getLayers: () => collection };
let captures = 0, descendantUpdates = 0;
const countTarget = target => target.classList && target.classList.contains("count");
const body = section(shared, "onTap(evt) {\n\n\t\t\t\t\tvar node =", "\n\t\t\t},\n\t\t\t\tonDblClick(evt)");
const setter = section(shared, "var setLayerNodeChecked = (node, checked) => {", "\n\t\t\tvar setDescendantLayerNodesChecked");
const inputUpdater = section(shared, "const updateLayerNodeControl =", "const updateLayerSummaryLegend =");
const tap = new Function("map", "group", "rootFeatures", "rootLayers", "isCloseClick", "isLayerCountElement",
    "getUncheckedLayerGroupAncestor", "propagateChange", "scheduleLayerCountChange", "getLayerInsertIndex",
    "scheduleMapStateCapture", "uncheckExclusiveLayerNodes", "setDescendantLayerNodesChecked", "documentUriOfLayerNode", "executeLayerTreeClickAction",
    "forEachLayerNode", "layerNodeKey",
    inputUpdater + "\nconst updateLayerNodeInput = (node, checked) => updateLayerNodeControl(node, checked);\n" +
    "const hasDescendantLayerNode = node => node.children.length > 0;\n" +
    "const isLayerNodeChecked = node => node.vars('layer').fixed ? node.vars('ol').getVisible() : map.getLayers().getArray().includes(node.vars('ol'));\n" +
    setter + "\nreturn function(evt) {" + body.slice("onTap(evt) {".length) + "\n};")(
    map, fakeGroup, {}, {}, () => false, (_node, target) => countTarget(target), () => null,
    () => {}, () => {}, (_root, _node, layers) => layers.getArray().length,
    () => captures++, () => { throw Error("unrelated radio path"); }, () => { descendantUpdates++; },
    () => null, () => { throw Error("label must use testing hook"); },
    (parent, callback) => parent.children.forEach(callback), child => child.vars("layer").name
);
function layerNode(parent, name, kind, checked) {
    const state = { layer: { name, runtime: true, workspace: { layerType: kind } } };
    const input = { checked, classList: { contains: () => false } };
    let visible = true;
    const layer = { changed() {}, getSource: () => null, getVisible: () => visible,
        setVisible(value) { visible = value; } };
    if(checked) values.push(layer);
    const node = { parent, children: [], input, layer, _node: { down: query => query === "input" ? input : null },
        getNode: () => ({ qs: () => input }), getParent: () => parent,
        vars(key, value) { if(arguments.length === 2) state[key] = value; return state[key]; } };
    state.ol = layer;
    if(kind === "testing") state.layer.onVisibilityClick = helpers.testingVisibilityClick;
    parent.children.push(node);
    return node;
}
function parent() { return { children: [], getControls() { return this.children; } }; }
function click(node, modifier = {}, label = false) {
    const target = label ? { classList: { contains: name => name === "label" } } : node.input;
    if(!label) node.input.checked = !node.input.checked; // browser checkbox pre-activation
    tap.call(node, { target, isTrusted: true, preventDefault() { throw Error("native checkbox must not be cancelled"); },
        stopPropagation() {}, ...modifier });
}
const doc = parent(), other = parent();
const a = layerNode(doc, "T101", "testing", false), b = layerNode(doc, "T104", "testing", true),
    c = layerNode(doc, "T117", "testing", false), bore = layerNode(doc, "Boringen", "borehole", true),
    foreign = layerNode(other, "T130", "testing", true);
const radio = { vars(key) { return key === "layer" ? { fixed: true, name: "Metalen" } :
    key === "ol" ? { getVisible: () => true } : undefined; } };
b.children.push(radio);
click(a);
assert.deepEqual([a.input.checked, b.input.checked, c.input.checked], [true, false, false]);
assert(values.includes(a.layer) && !values.includes(b.layer));
assert.equal(b.vars("layer.group.checkedStates").Metalen, true,
    "turning a testing group off saves its selected radio for workspace restoration");
click(a);
assert.deepEqual([a.input.checked, b.input.checked, c.input.checked], [false, false, false]);
assert(!values.includes(a.layer), "an ordinary click on the only checked test removes it from the map");
click(a, {}, true);
assert.deepEqual([a.input.checked, b.input.checked, c.input.checked], [true, false, false]);
click(b, { shiftKey: true }, true);
assert.deepEqual([a.input.checked, b.input.checked, c.input.checked], [true, true, false]);
click(a);
assert.deepEqual([a.input.checked, b.input.checked, c.input.checked], [true, false, false],
    "an ordinary click in a multiple selection keeps only the clicked test");
click(b, { shiftKey: true });
click(a, { altKey: true });
assert.deepEqual([a.input.checked, b.input.checked, c.input.checked], [true, false, true]);
assert(values.includes(a.layer) && !values.includes(b.layer) && values.includes(c.layer));
assert.deepEqual([a.vars("layer").checked, b.vars("layer").checked, c.vars("layer").checked],
    [true, false, true], "the persisted layer configuration follows the checkbox and map");
assert(bore.input.checked && foreign.input.checked && values.includes(bore.layer) && values.includes(foreign.layer));
assert.equal(descendantUpdates, 0, "the selected radio and depth layers remain untouched");
assert.equal(captures, 7);
const beforeCount = captures;
tap.call(a, { target: { classList: { contains: name => name === "count" } }, stopPropagation() {} });
assert.equal(captures, beforeCount, "count links never trigger the group interaction");
// Workspace restoration uses programmatic input.click(), which must use the
// original single-layer route instead of making a new exclusive user choice.
a.input.checked = false;
tap.call(a, { target: a.input, isTrusted: false });
assert.deepEqual([a.input.checked, b.input.checked, c.input.checked], [false, false, true]);
assert.equal(descendantUpdates, 1);
c.layer.setVisible(false);
click(c, {}, true);
assert(c.layer.getVisible() && c.input.checked && values.includes(c.layer),
    "an externally hidden map layer is made visible again by an exclusive click");

const valuesById = require("../src/current/imsikb0101/Toetsoordelen.json");
const oordeel = id => valuesById.find(item => item.ID === id);
function assessmentNode(checked, assessment) {
    const layer = { checked }, feature = { get: () => [assessment] };
    return { node: { vars: key => key === "layer" ? layer : null }, layer,
        paramGroup: { name: "groep-" + assessment.ID, features: [feature] } };
}
function depth(entries) {
    const config = { checked: true }, values = { layer: config };
    return { depthNode: { vars: key => values[key] }, paramGroupNodes: entries, config, values };
}
const green = assessmentNode(true, oordeel(5)), red = assessmentNode(false, oordeel(69)),
    mildPurple = assessmentNode(true, oordeel(55)), worsePurple = assessmentNode(false, oordeel(56));
const upper = depth([green, red]), lower = depth([mildPurple, worsePurple]);
const rootConfig = {}, root = { vars: () => rootConfig };
helpers.updateTestingLegendSummaries(root, [upper, lower]);
assert.equal(upper.config.summaryLegend.color, oordeel(5).Kleur, "unselected red must not affect the summary");
assert.equal(rootConfig.summaryLegend.color, oordeel(55).Kleur);
green.layer.checked = false; red.layer.checked = true;
helpers.updateTestingLegendSummaries(root, [upper, lower]);
assert.equal(upper.config.summaryLegend.color, oordeel(69).Kleur);
assert.equal(rootConfig.summaryLegend.color, oordeel(69).Kleur, "semantic severity outranks a milder purple");
lower.paramGroupNodes[0].layer.checked = false; worsePurple.layer.checked = true;
helpers.updateTestingLegendSummaries(root, [upper, lower]);
assert.equal(rootConfig.summaryLegend.color, oordeel(56).Kleur, "the existing tie-breaker applies to equal severity");
red.layer.checked = false; upper.config.checked = false;
upper.values["layer.group.checkedStates"] = { [red.paramGroup.name]: true };
helpers.updateTestingLegendSummaries(root, [upper, lower]);
assert.equal(upper.config.summaryLegend.color, oordeel(69).Kleur, "a closed depth retains its selected radio summary");
const unknown = assessmentNode(true, { ID: "?", Kleur: "#00ff00", Omschrijving: "onbekend" });
const noAssessment = depth([unknown]);
helpers.updateTestingLegendSummaries(root, [noAssessment]);
assert.equal(noAssessment.config.summaryLegend, null);
assert.equal(rootConfig.summaryLegend, null, "unknown assessment is not shown as green");
const drawSource = section(shared, "const updateLayerSummaryLegend =", "const updateLayerNodeCount =");
const children = [];
const label = { className: "label" };
const row = {
    querySelector(selector) { return selector === ".label" ? label : children.find(item => item.className.includes("layer-summary-legend")) || null; },
    insertBefore(dot, anchor) { assert.equal(anchor, label); children.push(dot); }
};
const draw = new Function("document", drawSource + "; return updateLayerSummaryLegend;")({
    createElement() { const dot = { style: {}, remove() { children.splice(children.indexOf(dot), 1); } }; return dot; }
});
const config = { summaryLegend: { color: "#ff3333", title: "Ernstig" } };
const renderNode = { _node: null, vars: () => config, getNode: () => row };
draw(renderNode);
assert.equal(children.length, 0, "a collapsed node is not opened for its summary");
renderNode._node = {};
draw(renderNode);
assert.equal(children[0].style.backgroundColor, "#ff3333");
assert.equal(children[0].title, "Ernstig");
config.summaryLegend = null;
draw(renderNode);
assert.equal(children.length, 0, "the stale summary is removed when the assessment disappears");
console.log("BoToVa map tree: actual checkbox route, modifiers, document isolation and selected-legend summaries passed");

(async () => {
    const callbacks = new Map();
    const feature = { assessments: [oordeel(5)], get() { return this.assessments; } };
    const vector = { getFeatures: () => [feature], on(name, cb) { callbacks.set(name, cb); },
        un(name, cb) { if(callbacks.get(name) === cb) callbacks.delete(name); } };
    const param = { name: "Metalen", source: vector, features: [feature], layer: { setVisible() {}, getVisible: () => true } };
    const depthItem = { key: "bovengrond", name: "Bovengrond", source: {}, features: [],
        layer: { setVisible() {}, getVisible: () => true }, paramGroups: [param] };
    const byName = new Map();
    let destroy;
    const layerNeeded = { execute({ layer }) {
        const input = { checked: layer.checked };
        const node = { vars(name) { return name === "layer" ? layer : undefined; },
            getNode() { return { qs: () => input }; },
            on(name, fn) { if(name === "destroy") destroy = fn; } };
        layer.refreshSummaryLegend = () => {};
        byName.set(layer.name, layer);
        return node;
    } };
    const add = new Function("createLayerForItems", "testingLayerKeyForItems", "testingDocumentUrisForItems",
        "defaultParamGroupForDepth", "cleanupLegacyTestingNodes", "documentPathForInfo", "testingLegendForFeatures",
        "testingVisibilityClick", "updateTestingLegendSummaries", "renderedTestingCounts",
        section(testing, "const addToMap =", "\n\treturn {") + "; return addToMap;")(
        () => ({ layer: {}, rootSource: {}, rootFeatures: [{}], depthItems: [depthItem] }),
        () => "test", () => [], () => param, () => {}, () => [], () => [],
        helpers.testingVisibilityClick, helpers.updateTestingLegendSummaries, helpers.renderedTestingCounts
    );
    add({ qs: () => layerNeeded, vars: () => ({}) }, {}, [{}], { restored: true });
    await Promise.resolve();
    assert.equal(byName.get("Bovengrond").summaryLegend.color, oordeel(5).Kleur);
    feature.assessments = [oordeel(69)];
    callbacks.get("changefeature")();
    await Promise.resolve();
    assert.equal(byName.get("Toetsing").summaryLegend.color, oordeel(69).Kleur,
        "a changed testing feature refreshes both summaries");
    assert.equal(byName.get("Bovengrond").summaryLegend.color, oordeel(69).Kleur);
    assert.equal(typeof byName.get("Metalen").onLayerChecked, "function");
    destroy();
    assert.equal(callbacks.size, 0, "feature listeners are removed with the testing layer");
    console.log("BoToVa selected-legend summaries update on feature changes and clean up");
})().catch(error => { console.error(error); process.exitCode = 1; });

// Exercise the real layer creation, checkbox setter and shared count display
// against the same visible vector layers; no viewport lookup is involved.
(async () => {
    const feature = id => ({ get: key => key === "sikb:testing-location-key" ? id : [],
        getGeometry: () => ({}) });
    const vector = ids => {
        const features = ids.map(feature), listeners = new Map();
        return { features, getFeatures: () => features,
            on(name, callback) { listeners.set(name, callback); },
            un(name) { listeners.delete(name); },
            emit(name) { listeners.get(name)(); } };
    };
    const visibleLayer = () => {
        const listeners = new Map();
        return { visible: true, setVisible(value) { this.visible = value;
            if(listeners.has("change:visible")) listeners.get("change:visible")(); },
            getVisible() { return this.visible; }, changed() {},
            on(event, callback) { listeners.set(event, callback); },
            un(event) { listeners.delete(event); } };
    };
    const group = (name, ids) => ({ name, source: vector(ids), layer: visibleLayer(), features: [] });
    const upperA = group("Algemeen", ["A", "B", "C"]), upperB = group("Bestrijdingsmiddelen", ["B"]),
        lowerA = group("Metalen", ["B", "D"]);
    const upper = { key: "bovengrond", name: "Bovengrond", source: {}, features: [1, 2, 3],
        layer: visibleLayer(), paramGroups: [upperA, upperB] };
    const lower = { key: "ondergrond", name: "Ondergrond", source: {}, features: [1, 2],
        layer: visibleLayer(), paramGroups: [lowerA] };
    const rootLayer = visibleLayer(), mapLayers = [];
    const mapListeners = new Map();
    const collection = { getArray: () => mapLayers,
        remove(layer) { mapLayers.splice(mapLayers.indexOf(layer), 1); if(mapListeners.has("remove")) mapListeners.get("remove")(); },
        insertAt(index, layer) { mapLayers.splice(index, 0, layer); if(mapListeners.has("add")) mapListeners.get("add")(); },
        on(event, callback) { mapListeners.set(event, callback); }, un(event) { mapListeners.delete(event); } };
    const map = { getLayers: () => collection };
    const countStateSource = section(shared, "const updateLayerCountElementText =", "const openLayersComponentOfLayerNode =");
    const updateCount = new Function("layerCountElementOf", "js", countStateSource +
        "; return updateLayerCountNodeState;")(node => node.countElement, {
        sf(format, ...values) { return format.replace(/%d/g, () => values.shift()); }
    });
    const displayCount = () => {
        const attrs = {};
        return { textContent: "", getAttribute: key => attrs[key], setAttribute(key, value) { attrs[key] = value; },
            removeAttribute(key) { delete attrs[key]; } };
    };
    const nodes = new Map(), rootLink = { textContent: "(25)" };
    const layerNeeded = { execute({ layer }) {
        const state = { layer, ol: layer.layer }, handlers = {};
        const node = { _node: {}, countElement: displayCount(), vars(key, value) {
            if(arguments.length > 1) state[key] = value;
            return key === "layer.countCurrent" ? layer.countCurrent : state[key];
        }, getNode(where) { return where === "text" ? { querySelector: () => rootLink } : { qs: () => null }; },
        on(name, handler) { handlers[name] = handler; }, emit(name) { handlers[name](); } };
        layer.refreshSummaryLegend = () => {};
        if(layer.countCurrent) layer.refreshCount = () => updateCount(node, { total: layer.count });
        if(layer.name === "Toetsing" && layer.checked) mapLayers.push(layer.layer);
        nodes.set(layer.name, node);
        return node;
    } };
    const add = new Function("createLayerForItems", "testingLayerKeyForItems", "testingDocumentUrisForItems",
        "defaultParamGroupForDepth", "cleanupLegacyTestingNodes", "documentPathForInfo", "testingLegendForFeatures",
        "testingVisibilityClick", "updateTestingLegendSummaries", "renderedTestingCounts",
        section(testing, "const addToMap =", "\n\treturn {") + "; return addToMap;")(
        () => ({ layer: rootLayer, rootSource: {}, rootFeatures: [1, 2, 3, 4], depthItems: [upper, lower] }),
        () => "key", () => [], depth => depth.paramGroups[0], () => {}, () => [], () => [],
        helpers.testingVisibilityClick, () => {}, helpers.renderedTestingCounts);
    add({ qs: () => layerNeeded, vars: () => map }, {}, [{}], { restored: true });
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(3/3)");
    assert.equal(nodes.get("Bovengrond").countElement.textContent, "(3/3)");
    assert.equal(nodes.get("Ondergrond").countElement.textContent, "(0/2)");

    const setChecked = new Function("updateLayerNodeInput", "hasDescendantLayerNode", "map", "group",
        "rootFeatures", "rootLayers", "propagateChange", "scheduleLayerCountChange", "getLayerInsertIndex",
        setter + "; return setLayerNodeChecked;")(() => {}, () => false, map, { getLayers: map.getLayers },
        {}, {}, () => {}, () => {}, () => 0);
    setChecked(nodes.get("Algemeen"), false);
    setChecked(nodes.get("Bestrijdingsmiddelen"), true);
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(1/1)", "the selected parameter group drives the testing count");
    assert.equal(nodes.get("Bovengrond").countElement.textContent, "(1/3)");
    setChecked(nodes.get("Ondergrond"), true);
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(2/2)", "a location present in both active depths is counted once");
    assert.equal(nodes.get("Ondergrond").countElement.textContent, "(2/2)");
    const countInView = new Function("nodeOwnFeatureCountInView", section(shared,
        "const nodeFeatureCountInView =", "const layerNodeFeaturesIV =") + "; return nodeFeatureCountInView;")(
        () => { throw Error("selected-group counts must not query the viewport"); });
    const upperNode = nodes.get("Bovengrond");
    assert.equal(countInView(upperNode, { extent: [0, 0, 1, 1] }), 1);
    assert.equal(countInView(upperNode, { extent: [100, 100, 101, 101] }), 1, "panning does not change the count");
    setChecked(nodes.get("Toetsing"), false);
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(0/2)", "a disabled testing layer retains the selected groups' available locations");
    setChecked(nodes.get("Bovengrond"), false);
    setChecked(nodes.get("Ondergrond"), false);
    setChecked(nodes.get("Bestrijdingsmiddelen"), false);
    setChecked(nodes.get("Metalen"), false);
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(0/2)", "saved choices remain counted if descendants are disabled during restoration");
    upperB.source.features.push(feature("E")); upperB.source.emit("addfeature");
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(0/3)", "available count also follows source changes while disabled");
    upperB.source.features.pop(); upperB.source.emit("removefeature");
    await Promise.resolve();
    const persistedNode = { vars(key) { return key === "layer.group.checkedStates" ? {
        Bovengrond: true, Ondergrond: false, Algemeen: false, Bestrijdingsmiddelen: true, Metalen: true
    } : {}; } };
    const restoredCount = helpers.renderedTestingCounts(map, rootLayer, persistedNode, [
        { depth: upper, depthNode: { vars: () => ({}) }, paramGroupNodes: [upperA, upperB].map(paramGroup => ({ paramGroup })) },
        { depth: lower, depthNode: { vars: () => ({}) }, paramGroupNodes: [lowerA].map(paramGroup => ({ paramGroup })) }
    ], new Map());
    assert.equal(restoredCount.total, 0);
    assert.equal(restoredCount.available, 1,
        "an initially disabled restored test uses saved depth and parameter choices");
    setChecked(nodes.get("Toetsing"), true);
    setChecked(nodes.get("Bovengrond"), true);
    setChecked(nodes.get("Ondergrond"), true);
    setChecked(nodes.get("Bestrijdingsmiddelen"), true);
    setChecked(nodes.get("Metalen"), true);
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(2/2)", "restored selection keeps its chosen groups");
    upperB.layer.setVisible(false);
    await Promise.resolve();
    assert.equal(nodes.get("Bovengrond").countElement.textContent, "(0/3)",
        "external visibility restoration updates the count without a checkbox click");
    upperB.layer.setVisible(true);
    await Promise.resolve();
    const testingNode = nodes.get("Toetsing");
    testingNode._node = null;
    upperB.source.features.push(feature("E")); upperB.source.emit("addfeature");
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(2/2)", "a collapsed parent is not forced open to update its text");
    testingNode._node = {};
    testingNode.emit("render");
    await Promise.resolve();
    assert.equal(rootLink.textContent, "(3/3)", "a reopened parent displays the current count");
    console.log("BoToVa rendered counts: selection, unique locations, restoration and viewport independence passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
