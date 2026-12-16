"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = fs.readFileSync("src/vcl-comps/Tabs$/Document.sikb.js", "utf8");
const start = source.indexOf("function botovaChildUri(");
const end = source.indexOf("function beginBotovaTestingUi(", start);
assert(start >= 0 && end > start);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function run() {
    let selectedNode, dataSelected = false, selectedTable, value, changes = 0, projections = 0;
    let listReady = false, tabsReady = false;
    let labels = { analyses: "Analyseresultaten", testing: "Toetsing" };
    const state = {};
    const query = { setValue(text) { value = text; }, fire(event) { assert.equal(event, "onChange"); changes++; } };
    const table = { vars: () => labels.analyses, setSelected(selected) { assert(selected); selectedTable = labels.analyses; } };
    const container = { qs: selector => selector === "#tabs" ? { getControls: () => tabsReady ? [table] : [] } : query };
    const alphaview = {
        qs: () => listReady ? { getOwner: () => container } : null,
        once(event, callback) {
            assert.equal(event, "container-ready");
            setTimeout(() => { listReady = true; callback(container); }, 2);
        }
    };
    const form = {
        vars(key, next) { if(arguments.length === 2) state[key] = next; return state[key]; },
        qs: selector => selector === "#tab-data" ? { setSelected(selected) { dataSelected = selected; } } : alphaview
    };
    const parent = {
        getTree: () => ({ setSelection(nodes) { selectedNode = nodes[0]; } }),
        getControls: () => [result], getVar: () => ({ getForm: () => form })
    };
    const result = { vars: () => ({ uri: "/Toetsingsresultaat-T12-run.xml", text: "<result/>" }) };
    const refreshes = [];
    const api = new Function("BotovaTesting", "BotovaStreamResult", "BotovaMapSelection", "sikbLocale",
        "parsedSikbDocumentForNodeReady", "enhanceBotovaInputData", "escapeBotovaToastText", "O",
        "const botovaTestingRuns = new WeakMap(), botovaOverviewLinks = new WeakMap(), botovaOverviewExpanded = new WeakMap()," +
        "botovaRetrying = new WeakMap(), botovaMapWatches = new WeakMap(); const watchBotovaMapSelection = () => {};" +
        source.slice(start, end) + "; return { renderBotovaTestingOverview, openBotovaOverviewFile, openBotovaAnalysisData };")(
        { nulToetsoordeelIdsOfToetsing: () => [] }, { hasInformativeClassification: () => false },
        { context: () => null, entries: () => [] }, key => labels[key.replace("-botova-data.", "")] || key,
        async (node, options) => { assert.equal(node, parent); assert.equal(options.loadingScope, "local"); return { root: form }; },
        async (root, options) => {
            assert.equal(root, form); assert.equal(options.parent, parent); assert.equal(options.force, true);
            assert(listReady, "projection waits for a lazy Data container");
            projections++;
            if(refreshes.length) await refreshes.shift();
        }, String, () => { throw new Error("the result XML must not be opened"); }
    );
    const html = api.renderBotovaTestingOverview(parent);
    assert.match(html, /data-botova-analysis='0'/);
    assert.doesNotMatch(html, /botova-analysis-detail|data-botova-analysis-filter|Monsteroordelen/);
    const target = { closest: selector => selector === "[data-botova-analysis]" ? target : null, getAttribute: () => "0" };
    const action = { up: () => parent, app: () => ({ alert(error) { throw new Error(error); } }) };
    assert.equal(api.openBotovaOverviewFile(action, { target, preventDefault() {}, stopPropagation() {} }), true);
    setTimeout(() => { tabsReady = true; }, 8);
    await pause(60);
    assert.equal(selectedNode, parent);
    assert.equal(dataSelected, true);
    assert.equal(selectedTable, "Analyseresultaten");
    assert.equal(value, "Toetsing=T12");
    assert.equal(changes, 1);
    assert.equal(projections, 1);
    let finishOlder;
    refreshes.push(new Promise(resolve => { finishOlder = resolve; }));
    const older = api.openBotovaAnalysisData(action, parent, { toets: "12" });
    await pause(0);
    await api.openBotovaAnalysisData(action, parent, { toets: "T129" });
    finishOlder();
    await older;
    assert.equal(value, "Toetsing=T129", "late navigation cannot overwrite a newer test choice");
    labels = { analyses: "Analysis results", testing: "Testing" };
    await api.openBotovaAnalysisData(action, parent, { toets: "13" });
    assert.equal(selectedTable, "Analysis results");
    assert.equal(value, "Testing=T13", "table and filter field follow the active language");
    console.log("Analyses navigates to the filtered Data table, including lazy views and overlapping choices.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
