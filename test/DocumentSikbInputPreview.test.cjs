"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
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

const tested = render({ allRows: [{ conclusions: [{}] }], samples: context.objects.samples }, context, {}, null);
assert.equal(tested, "TOETSINGSRAPPORT");
context.objects.testingConclusions = [{}];
const unlinked = render({ allRows: [{ conclusions: [] }], samples: context.objects.samples }, context, {}, null);
assert.equal(unlinked, "TOETSINGSRAPPORT", "a response with unlinked conclusions still shows its report");

console.log("SIKB input preview distinguishes analyses from testing results");
