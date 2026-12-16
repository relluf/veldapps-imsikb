"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const facetSource = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const helperSource = facetSource.slice(facetSource.indexOf("const BotovaMapSelection = (() => {"),
    facetSource.indexOf("const DocumentContentReuse =", facetSource.indexOf("const BotovaMapSelection = (() => {")));
const selection = new Function(helperSource + "; return BotovaMapSelection;")();
const inputKeySource = facetSource.slice(facetSource.indexOf("function testingLayerKeyForInput("),
    facetSource.indexOf("function addFeatureLayerToMap(", facetSource.indexOf("function testingLayerKeyForInput(")));
const keyForInput = new Function(inputKeySource + "; return testingLayerKeyForInput;")();

function emitter(target = {}) {
    const listeners = new Map();
    target.on = (event, fn) => { if(!listeners.has(event)) listeners.set(event, new Set()); listeners.get(event).add(fn); };
    target.un = (event, fn) => listeners.get(event) && listeners.get(event).delete(fn);
    target.emit = event => (listeners.get(event) || []).forEach(fn => fn());
    return target;
}
function collection(layers = []) {
    return emitter({ getArray: () => layers, add(layer) { layers.push(layer); this.emit("add"); },
        remove(layer) { const i = layers.indexOf(layer); if(i >= 0) { layers.splice(i, 1); this.emit("remove"); } } });
}
function layer(children) {
    let visible = true;
    const value = emitter({ getVisible: () => visible, setVisible(next) { visible = next; this.emit("change:visible"); } });
    if(children) value.getLayers = () => children;
    return value;
}
function node(config, ol, children = []) {
    return emitter({ vars: key => key === "layer" ? config : key === "ol" ? ol : null,
        getControls: () => children, destroy() { this.destroyed = true; this.emit("destroy"); } });
}
function setup(uri) {
    const layers = collection(), roots = [], unset = [];
    const map = { getLayers: () => layers, unset: key => unset.push(key) };
    const root = { getControls: () => roots };
    const ol = { vars: key => key === "map" ? map : null, udown: key => key === "#root-features" ? root : null };
    const form = { vars: key => Array.isArray(key) && key[0] === "mapWorkspace" ? { map: ol } : null };
    const input = { vars: () => ({ uri }), getVar: key => key === "control" ? { getForm: () => form } : null };
    return { ctx: selection.context(input), layers, roots, unset };
}
function add(workspace, signature, inputUri = workspace.ctx.uri) {
    const child = layer(), children = collection([child]), item = layer(children);
    const key = "layer/" + signature + "/" + workspace.roots.length;
    const childNode = node({}, child);
    const itemNode = node({ key, workspace: { botovaInputUri: inputUri, botovaSignature: signature } }, item, [childNode]);
    const destroy = itemNode.destroy;
    itemNode.destroy = function() {
        destroy.call(this);
        workspace.roots.splice(workspace.roots.indexOf(this), 1);
    };
    workspace.roots.push(itemNode);
    workspace.layers.add(item);
    return { item, itemNode, child, children, key };
}
async function run() {
    const durableUri = "veldoffice://onderzoek/document/731/BoToVa-heen-" + "a".repeat(64) + ".zip/BoToVa-heen.xml";
    const first = setup(durableUri), other = setup(durableUri);
    const t12 = add(first, "T12"), combined = add(first, "T12+T13");
    const t13 = add(first, "T13"), foreign = add(first, "T12", "input://different");
    const otherMap = add(other, "T12");
    const baseKey = "extra-layers/document-sikb/source/toetsing/T12";
    const registered = (key, inputUri) => node({ key, workspace: {
        botovaInputUri: inputUri, botovaSignature: "T12"
    } }, layer());
    const inputA = registered(baseKey, "input://a");
    const tree = { getControls: () => [inputA] };
    const inputBKey = keyForInput(tree, baseKey, "input://b", "T12");
    assert.notEqual(inputBKey, baseKey, "a different prepared input cannot replace the existing layer");
    assert.match(inputBKey, /\/toetsing-input\//);
    const inputB = registered(inputBKey, "input://b");
    tree.getControls = () => [inputA, inputB];
    assert.equal(keyForInput(tree, baseKey, "input://b", "T12"), inputBKey,
        "updating the same input reuses only its own map layer");
    tree.getControls = () => [inputB];
    assert.equal(keyForInput(tree, baseKey, "input://b", "T12"), inputBKey,
        "removing the first input does not move the other layer to its key");
    const mapState = fs.readFileSync(path.resolve(__dirname,
        "../../../veldoffice.nl/veldoffice-js/src/veldoffice/Onderzoek/MapState.js"), "utf8");
    const collectSource = mapState.slice(mapState.indexOf("const collectLayerState ="),
        mapState.indexOf("const failedDocumentUris ="));
    const walkNodes = (item, callback) => {
        if(!item) return;
        callback(item);
        (item.getControls ? item.getControls() : []).forEach(child => walkNodes(child, callback));
    };
    const collect = new Function("walkNodes", "nodeStateKey", "groupStateOf", "warn", "componentName",
        "checkedOf", "expandedOf", "layerDocumentUri", "isTemporaryBotovaDocumentUri",
        "persistentDocumentUris", "RESTORABLE_BOTOVA_INPUT_URI", "botovaMapSignatures", "log", "keysOf", "uniq",
        collectSource + "; return collectLayerState;")(
        walkNodes, item => item.vars && item.vars("layer") && item.vars("layer").key,
        () => null, () => {}, () => "map", () => true, () => true, () => null, () => false,
        () => [], /^veldoffice:\/\/onderzoek\/document\/[1-9]\d*\/BoToVa-heen-[0-9a-f]{64}\.zip\/BoToVa-heen\.xml$/i,
        values => values.filter(Boolean), () => {}, Object.keys, values => [...new Set(values.filter(Boolean))]);
    const persistedSignatures = () => collect(first.ctx.ol).documentContexts.flatMap(entry => entry.botovaMapSignatures || []);
    assert.deepEqual(persistedSignatures(), ["T12", "T12+T13", "T13"], "the real workspace collector sees all three layers");
    assert.equal(selection.entries(first.ctx, "12").length, 2, "matches individual and combined signatures for the same input");
    assert.equal(selection.entries(first.ctx, "13").length, 2);
    const saved = { documents: { opened: [
        { uri: first.ctx.uri, botovaMapSignatures: ["T12", "t13+t12", "T13"] },
        { uri: "input://different", botovaMapSignatures: ["T12"] }
    ] } };
    selection.forget(saved, first.ctx.uri, ["T12", "T12+T13"]);
    assert.deepEqual(saved.documents.opened[0].botovaMapSignatures, ["T13"],
        "case and ordering do not keep the same combined selection in the workspace");
    assert.deepEqual(saved.documents.opened[1].botovaMapSignatures, ["T12"],
        "saved selections of a different input remain unchanged");
    let changes = 0;
    const dispose = selection.watch(first.ctx, () => changes++);
    combined.item.setVisible(false);
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.equal(changes, 1, "external visibility changes notify the overview");
    assert.equal(selection.entries(first.ctx, "13").find(entry => entry.signature === "T12+T13").visible, false);
    selection.remove(first.ctx, selection.entries(first.ctx, "12"));
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.equal(selection.entries(first.ctx, "12").length, 0);
    assert.equal(selection.entries(first.ctx, "13").length, 1, "standalone T13 remains after removing a combined layer");
    assert.deepEqual(persistedSignatures(), ["T13"], "the real workspace collector no longer saves removed signatures");
    assert(t12.itemNode.destroyed && combined.itemNode.destroyed);
    assert(!t13.itemNode.destroyed && !foreign.itemNode.destroyed && !otherMap.itemNode.destroyed);
    assert.deepEqual(first.unset, [t12.key, combined.key], "removed layer keys are cleared");
    assert.equal(selection.entries(other.ctx, "12").length, 1, "another map context is unaffected");
    assert(changes >= 2, "external collection changes refresh button state");
    const replacement = add(first, "T12");
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.equal(selection.entries(first.ctx, "12").length, 1, "a restored layer is discovered without a separate boolean");
    first.layers.remove(replacement.item);
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.equal(selection.entries(first.ctx, "12").length, 0, "an externally removed layer is no longer selected");
    const beforeDispose = changes;
    dispose();
    first.layers.add(layer());
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.equal(changes, beforeDispose, "observers are removed on disposal");
    console.log("BoToVa map selection: signatures, removal, restore and context isolation passed");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
