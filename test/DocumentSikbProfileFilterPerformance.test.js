"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { performance } = require("perf_hooks");

const source = fs.readFileSync(path.resolve(__dirname,
    "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const dataStart = source.indexOf("function sikbProfileFilterData(");
const dataEnd = source.indexOf("function profileDataAttrs(", dataStart);
const entriesStart = source.indexOf("function sikbFilteredProfileEntries(");
const entriesEnd = source.indexOf("function sikbProfileCardMatchesFilter(", entriesStart);
assert.ok(dataStart >= 0 && dataEnd > dataStart && entriesStart >= 0 && entriesEnd > entriesStart);

let intervalReads = 0;
let layerPropertyReads = 0;
const filter = new Function(
    "sikbFilterStateValue", "sikbSelectedDiagnostics", "ensureProfileCharacteristicText",
    "ensureProfileAnalysisText", "ensureProfileDiagnostics", "profileIntervalTextOf",
    "sikb91ProfileLayerPropertyTextOf", "profileTypeLabelOf", "formatDepthCm",
    "profileIntervalRangesOf", "sikbSelectedMeetpoints", "sikbFilterTextMatches",
    "sikbProfileDataMatchesFilter",
    source.slice(dataStart, dataEnd) + source.slice(entriesStart, entriesEnd) +
        "\nreturn sikbFilteredProfileEntries;")(
    (state, name) => state.values[name] || "",
    () => [],
    () => "", () => "", () => ({}),
    () => { intervalReads++; return "sample text"; },
    () => { layerPropertyReads++; return "layer property"; },
    () => "grondboring", value => String(value || ""),
    () => "", () => [],
    (value, expression) => !expression || String(value).toLowerCase().includes(String(expression).toLowerCase()),
    () => true
);

const profiles = Array.from({ length: 910 }, (_, index) => ({
    name: "D01_" + String(index + 1).padStart(3, "0"),
    depth: 200,
    intervals: [{ kind: "Laag" }, { kind: "Monster" }]
}));
const started = performance.now();
const matches = filter(profiles, {}, { values: { name: "D01_90" } });
const elapsed = performance.now() - started;
assert.strictEqual(matches.length, 10);
assert.strictEqual(intervalReads, 0, "een naamfilter mag geen intervallen van de 900+ boringen lezen");
assert.strictEqual(layerPropertyReads, 0, "een naamfilter mag geen laageigenschappen samenstellen");
console.log("SIKB meetpuntcodefilter: " + profiles.length + " profielen, " + matches.length +
    " kandidaten, " + elapsed.toFixed(1) + " ms, geen intervaluitlezing");
