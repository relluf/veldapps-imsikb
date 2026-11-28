"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const rendererSource = fs.readFileSync(path.resolve(__dirname, "../src/rendering/sample-testing.js"), "utf8");
let reportRenderer;
new Function("define", rendererSource)(factory => { reportRenderer = factory(); });
const lazyRow = {
    name: "MM01", sample: {}, testingLabels: [], badges: [], dates: [], messages: [],
    analysisIndex: 0, analysisCount: 17871, analyses: []
};
const lazyHtml = reportRenderer.renderReportResults({
    filteredReport: { byOordeel: [] }, rows: [lazyRow]
}, { lazyAnalyses: true });
assert.match(lazyHtml, /data-sikb-analysis-index='0'><summary>17871 analyses<\/summary><ul><\/ul>/);
assert.doesNotMatch(lazyHtml, /<li/);
assert.match(reportRenderer.renderAnalysisItems([{ label: "pH <water>", value: "7,2" }]),
    /pH &lt;water&gt;<\/span><b>7,2<\/b>/);
const start = source.indexOf("function renderSikbSampleTestingReport(");
const end = source.indexOf("function collectBoreholeProfiles(", start);
assert.ok(start >= 0 && end > start);

const render = new Function("sampleTestingFilterState", "renderSikbProjectSummary", "js",
    "SikbSampleTestingRendering", "renderSikbSampleTestingFilterControls",
    "renderSikbSampleTestingReportResults",
    source.slice(start, end) + "\nreturn renderSikbSampleTestingReport;")(
    value => value || {},
    () => "<header>Project</header>",
    { sf(template, ...values) {
        let index = 0;
        return template.replace(/%[sd]/g, () => String(values[index++]));
    } },
    { renderReport() { return "TOETSINGSRAPPORT"; } },
    () => "FILTERS",
    () => "RESULTATEN");

const context = { objects: { samples: new Array(9), analyses: new Array(34), testingConclusions: [] } };
const input = render({ allRows: [{ conclusions: [] }], samples: context.objects.samples }, context, {}, null);
assert.match(input, /9 monsters · 34 analyses/);
assert.match(input, /nog geen toetsingsresultaten/);
assert.doesNotMatch(input, /TOETSINGSRAPPORT|RESULTATEN/);
const preparedInput = render({ allRows: [{ conclusions: [] }], samples: context.objects.samples },
    context, {}, null, "<section data-botova-overview>TOETSEN</section>");
assert.match(preparedInput, /data-botova-overview>TOETSEN/);
assert.doesNotMatch(preparedInput, /Dit document bevat nog geen toetsingsresultaten/);

const tested = render({ allRows: [{ conclusions: [{}] }], samples: context.objects.samples }, context, {}, null);
assert.equal(tested, "TOETSINGSRAPPORT");
context.objects.testingConclusions = [{}];
const unlinked = render({ allRows: [{ conclusions: [] }], samples: context.objects.samples }, context, {}, null);
assert.equal(unlinked, "TOETSINGSRAPPORT", "a response with unlinked conclusions still shows its report");

console.log("SIKB input preview distinguishes analyses from testing results");

const previewStart = source.indexOf("async function renderSikbPreview(action, result, isCurrent) {");
const previewEnd = source.indexOf("function cancelSikbPreview(", previewStart);
assert.ok(previewStart >= 0 && previewEnd > previewStart);
const progress = [];
let paintedFrames = 0;
const inputResourceStart = source.indexOf("function isBotovaInputResource(");
const inputResourceEnd = source.indexOf("function reconcileBotovaTestingRuns(", inputResourceStart);
assert.ok(inputResourceStart >= 0 && inputResourceEnd > inputResourceStart);
const isBotovaInputResource = new Function(source.slice(inputResourceStart, inputResourceEnd) +
    "\nreturn isBotovaInputResource;")();
const restoredResource = {
    uri: "veldoffice://onderzoek/document/731/BoToVa-heen-" + "a".repeat(64) + ".zip/BoToVa-heen.xml"
};
assert.equal(isBotovaInputResource(restoredResource), true,
    "ZIP-backed restored inputs are recognized without transient preparation metadata");
assert.equal(isBotovaInputResource({ uri: "/bron.xml" }), false);
assert.equal(isBotovaInputResource(null), false);
assert.equal(isBotovaInputResource({ uri: "pouchdb://restored/input-731" }, "BoToVa-heen.xml"), true,
    "the restored document name also identifies an input with an opaque storage URI");
const overviewNode = {};
let overviewParent;
let suppliedOverview;
const fastPathDependencies = {
    largeSikbProfilePreview: () => false,
    SikbProfiles: { sikbVersionOf: () => 14.8, descriptionNormOf: () => {
        throw new Error("A result without boreholes must not compute a profile description norm");
    } },
    legacySikbVersionOf: () => null,
    createSikbObjectContext: () => ({ objects: { boreholes: [], samples: [{}] } }),
    collectSikbSampleTestingReport: () => ({ rows: [{}], testedRows: [{}], linkStats: {} }),
    updateSikbPreviewProgress: (action, title) => progress.push(title),
    yieldSikbPreviewPaint: () => { paintedFrames++; return Promise.resolve(); },
    collectBoreholeProfiles: () => { throw new Error("A result without boreholes must not collect profiles"); },
    assignSikbProfileSourceGuids: () => { throw new Error("A result without boreholes must not assign profile GUIDs"); },
    collectSikbPreviewStats: () => { throw new Error("A result without boreholes must not collect profile statistics"); },
    soilPatternScopeFor: () => "",
    detachSikbPreviewLazyLoading: () => {},
    sampleTestingFilterState: () => ({}),
    isBotovaInputResource,
    documentNameFor: () => "BoToVa-heen.xml",
    renderBotovaTestingOverview: parent => {
        overviewParent = parent;
        return "<section data-botova-overview>HERSTELDE TOETSINGEN</section>";
    },
    renderSikbSampleTestingReport: (report, context, registry, filter, overview) => {
        suppliedOverview = overview;
        return overview || "RESULTAAT";
    },
    attachSikbSampleTestingFilters: () => {},
    logSikbTimingEvent: () => {},
    printSikbTiming: () => {}
};
const fastPath = new Function(...Object.keys(fastPathDependencies),
    source.slice(previewStart, previewEnd) + "\nreturn renderSikbPreview;")(
    ...Object.values(fastPathDependencies));
const state = new Map();
const preview = {
    addClass() {},
    vars(key, value) {
        if(arguments.length > 1) state.set(key, value);
        return state.get(key);
    }
};
let previewContent = "";
const previewHtml = { setContent(value) { previewContent = value; } };
const action = { ud(id) {
    return id === "#preview" ? preview : id === "#sikb_preview_html" ? previewHtml : null;
} };
fastPath(action, { type: "sikb/14.8.0", view: {} }).then(async count => {
    assert.equal(count, 1);
    assert.equal(previewContent, "RESULTAAT");
    assert.equal(state.get("sikb.sample-testing.report").rows.length, 1);
    assert.deepEqual(progress, ["Toetsresultaten koppelen", "Toetsresultaten weergeven"]);
    assert.equal(paintedFrames, 2);
    console.log("SIKB testing preview skips borehole profile collection");
    await fastPath({
        ud: action.ud,
        vars: () => restoredResource,
        up: () => overviewNode
    }, { type: "sikb/15.0", view: {} });
    assert.equal(overviewParent, overviewNode,
        "a restored input connects its preview to the node that owns the restored results");
    assert.match(suppliedOverview, /data-botova-overview/,
        "the restored preview provides a target for asynchronous result updates");
    assert.match(previewContent, /HERSTELDE TOETSINGEN/);
}).catch(error => {
    console.error(error);
    process.exitCode = 1;
});
