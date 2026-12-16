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
    createSikbObjectContext: () => ({ measurementPoints: [], objects: { boreholes: [], samples: [{}] } }),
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
async function verifyProfileRenderDuringTesting() {
    const values = new Map();
    const rootValues = new Map();
    const root = { vars(key, value) {
        key = Array.isArray(key) ? key[0] : key;
        if(arguments.length > 1) rootValues.set(key, value);
        return rootValues.get(key);
    } };
    const profilePreview = { addClass() {}, up: () => root, vars(key, value) {
        if(arguments.length > 1) values.set(key, value);
        return values.get(key);
    } };
    let content = "";
    const html = { setContent(value) { content = value; }, getNode: () => ({}) };
    const filterPanel = { hide() {} };
    const profileAction = { ud(id) {
        return id === "#preview" ? profilePreview : id === "#sikb_preview_html" ? html :
            id === "#sikb_preview_filter_panel" ? filterPanel : null;
    } };
    const pendingStart = source.indexOf("function renderSikbPreviewPending(action)");
    const pendingEnd = source.indexOf("function updateSikbPreviewProgress(", pendingStart);
    const pending = new Function("detachSikbPreviewLazyLoading", "sikbPreviewUseVclFilters",
        source.slice(pendingStart, pendingEnd) + "\nreturn renderSikbPreviewPending;")(() => {}, () => false);
    pending(profileAction);
    assert.match(content, /Weergave voorbereiden/, "the actual pending path runs without missing variables");
    const layoutStart = source.indexOf("function initializeSikbProfileLayout(");
    const layoutEnd = source.indexOf("function sikbProfileLayoutOf(", layoutStart);
    const initialize = new Function("syncSikbProfileLayoutOptions", source.slice(layoutStart, layoutEnd) +
        "\nreturn initializeSikbProfileLayout;")(() => {});
    const profile = { name: "Meetpunt 1", intervals: [] };
    const deps = {
        ...fastPathDependencies,
        SikbProfiles: { sikbVersionOf: () => 14.8, descriptionNormOf: () => "NEN 6693" },
        createSikbObjectContext: () => ({ measurementPoints: [{}], objects: { boreholes: [{}], testingConclusions: [{}] } }),
        collectSikbSampleTestingReport: () => null,
        collectBoreholeProfiles: () => ({ profiles: [profile], context: {}, timing: {} }),
        assignSikbProfileSourceGuids: () => {}, collectSikbPreviewStats: () => [],
        initializeSikbProfileLayout: initialize, sikbPreviewUseVclFilters: () => false,
        sikbProfileNow: () => 0, renderSikbProfileSourceBookmarks: () => "PROFILE-PLACEHOLDER",
        renderSikbPreviewHeader: () => "<header>Project</header>", renderSoilPatternDefs: () => "",
        renderSikbPreviewFilterControls: () => "", renderSikbProfileLegend: () => "<footer>Legenda</footer>",
        sikbLocale: () => "Scroll", js: { sf(format, ...args) {
            let index = 0; return format.replace(/%[dHs]/g, () => String(args[index++]));
        } },
        logSikbProfileTiming: () => {}, SIKB_PREVIEW_INITIAL_BATCH_SIZE: 1, SIKB_PREVIEW_BATCH_SIZE: 20,
        attachSikbPreviewLazyLoading: () => {}, watchSikbProfileGridColumns: () => {},
        attachSikbPreviewFilters: () => {}, scheduleSikbPreviewApplyFilters: () => Promise.resolve(),
        scheduleSikbProfilePreparation: () => {}
    };
    const renderProfiles = new Function(...Object.keys(deps), source.slice(previewStart, previewEnd) +
        "\nreturn renderSikbPreview;")(...Object.values(deps));
    assert.equal(await renderProfiles(profileAction, { type: "sikb/14.8.0", view: {} }), 1);
    assert.match(content, /PROFILE-PLACEHOLDER/, "the real profile-render path installs the profile output");
    assert.equal(values.get("sikb.preview.render-state").profiles[0], profile);
    assert.deepEqual(rootValues.get("sikb.profile.layout"), { direction: "horizontal", count: 1 });
}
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
    await verifyProfileRenderDuringTesting();
    console.log("SIKB pending and profile rendering work with testing results present");
}).catch(error => {
    console.error(error);
    process.exitCode = 1;
});
