"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

async function run() {
    const source = fs.readFileSync(path.resolve(__dirname,
        "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
    const start = source.indexOf("async function loadBotovaOverviewSummary(");
    const end = source.indexOf("async function openBotovaAnalysisData(", start);
    assert(start >= 0 && end > start);

    const worstConclusion = { code: "industry" };
    const mildConclusion = { code: "background" };
    const worst = { ID: 2, Afkorting: "I", Omschrijving: "Industrie", Kleur: "#ff0000", Volgorde: 30 };
    const mild = { ID: 1, Afkorting: "AW", Omschrijving: "Achtergrondwaarde", Kleur: "#00ff00", Volgorde: 10 };
    const result = { xml: true };
    const report = {
        samples: [{}, {}, {}],
        allRows: [
            { conclusions: [mildConclusion, worstConclusion], analyses: [{}, {}] },
            { conclusions: [mildConclusion], analyses: [{}] },
            { conclusions: [], analyses: [{}, {}, {}, {}, {}] }
        ]
    };
    const calls = { forceLoad: 0, selection: 0, refresh: 0, parsed: [] };
    const form = { vars: key => {
        if(key === "parser-document-ready") return Promise.resolve();
        assert.deepEqual(key, ["parser-document-result"]);
        return result;
    } };
    const control = {
        forceLoad() { calls.forceLoad++; },
        getForm() { return form; }
    };
    const tree = { setSelection() { calls.selection++; } };
    const file = { text: "<result/>", uri: "/Toetsingsresultaat-T12.xml", node: {
        getVar: key => key === "control" ? control : undefined,
        getTree: () => tree
    } };
    const parent = { getTree: () => tree };
    const helpers = new Function(
        "createSikbObjectContext", "collectSikbSampleTestingReport",
        "filterSikbSampleTestingReport", "SikbSampleTestingRendering", "BotovaTesting",
        "refreshBotovaTestingOverview", "escapeBotovaToastText", "sikbLocale", "parseSikbDocument", "req", "js",
        "const botovaSummaryQueues = new WeakMap();" + source.slice(start, end) +
        "; return { loadBotovaOverviewSummary, ensureBotovaOverviewSummary, renderBotovaOverviewSummary, formatBotovaDuration };"
    )(
        value => { assert.equal(value, result); return { xml: value }; },
        value => { assert.equal(value, result); return report; },
        value => {
                assert.equal(value, report);
                return { byOordeel: [
                    { label: "Achtergrondwaarde", color: "#00ff00", count: 2 },
                    { label: "Industrie", color: "#ff0000", count: 1 }
                ], rows: report.allRows.slice(0, 2), testedRows: report.allRows.slice(0, 2) };
        },
        {
            renderBadgeItems: items => items.map(item => item.label).join(", "),
            renderReportSvg: value => "<svg>" + value.byOordeel.length + "</svg>"
        },
        {
            isInformativeTestingConclusion: () => true,
            toetsoordeelOfConclusion: conclusion => conclusion === worstConclusion ? worst : mild
        },
        () => { calls.refresh++; },
        value => String(value),
        key => ({ "-botova-overview.duration": "Toetsduur", "-botova-duration.less-than-second": "<1 s",
            "-botova-duration.day": "d", "-botova-duration.hour": "u",
            "-botova-duration.minute": "min", "-botova-duration.second": "s" })[key] || key,
        async (text, doc) => { calls.parsed.push([text, doc.naam]); return result; },
        () => ({ get: async () => ({ text: "<remote-result/>" }) }),
        { get: (key, obj) => key.split(".").reduce((value, part) => value && value[part], obj) }
    );

    helpers.ensureBotovaOverviewSummary(parent, file);
    helpers.ensureBotovaOverviewSummary(parent, file);
    assert.equal(file.summary.status, "loading");
    await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(file.summary.status, "ready");
    assert.equal(calls.forceLoad, 0, "background summaries never instantiate the result form");
    assert.deepEqual(calls.parsed, [["<result/>", "Toetsingsresultaat-T12.xml"]]);
    assert.equal(calls.selection, 0, "background loading does not select a tree node");
    assert.equal(calls.refresh, 1);
    assert.equal(file.summary.analyses, 3);
    assert.deepEqual(file.summary.worst, [worst]);
    const html = helpers.renderBotovaOverviewSummary(file);
    assert.match(html, /Ergste toetsoordeel: Industrie/);
    assert.match(html, /Analysemonsters 2 \/ 3/);
    assert.match(html, /<svg>2<\/svg>/);
    assert.doesNotMatch(html, /Toetsduur/, "restored rounds without timing never invent zero seconds");
    assert.equal(helpers.formatBotovaDuration(400), "<1 s");
    assert.equal(helpers.formatBotovaDuration(4000), "4 s");
    assert.equal(helpers.formatBotovaDuration(65000), "1 min 5 s");
    assert.equal(helpers.formatBotovaDuration(3661000), "1 u 1 min 1 s");
    assert.equal(helpers.formatBotovaDuration(86400000), "1 d");
    assert.equal(helpers.formatBotovaDuration(NaN), "");
    assert.equal(helpers.formatBotovaDuration(-1), "");
    const timed = helpers.renderBotovaOverviewSummary(file, { startedAt: 100, finishedAt: 65100 });
    assert.match(timed, /Analyses 3 · Toetsduur: 1 min 5 s/);
    assert.doesNotMatch(helpers.renderBotovaOverviewSummary(file, { startedAt: 100 }), /Toetsduur/);
    const notOpened = { text: "<direct/>", node: new Promise(() => {}) };
    const directSummary = await helpers.loadBotovaOverviewSummary(notOpened);
    assert.equal(directSummary.status, "ready", "available XML does not wait for the result node");
    const stored = { uri: "/stored.xml", node: { getVar: key => key === "resource" ? { uri: "/stored.xml" } : control } };
    const storedSummary = await helpers.loadBotovaOverviewSummary(stored);
    assert.equal(storedSummary.status, "ready", "stored resources can be read without loading a form");
    assert.equal(calls.forceLoad, 0);
    await assert.rejects(helpers.loadBotovaOverviewSummary({ text: "" }), /niet beschikbaar/);

}

run().catch(error => { console.error(error); process.exitCode = 1; });
