"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.resolve(__dirname,
    "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const css = fs.readFileSync(path.resolve(__dirname,
    "../src/vcl-comps/Tabs$/Document.sikb.css.js"), "utf8");

assert.doesNotMatch(source, /sikb-preview-tabs|sikb-preview-tab-profiles|sikb-preview-tab-testing|sikb_testing_html|showSikbPreviewSubtab|syncSikbPreviewSubtabs/,
    "the old subtab controls and selection routes have been removed");
assert.doesNotMatch(css, /sikb-preview-tabs|sikb-testing-subtab/);
assert.match(source, /\[\("#tab-preview"\), \{ classes: "without-menu", text: sikbLocale\("-tab\.profiles"\) \}\]/,
    "Weergave is an ordinary tab without a dropdown");
assert.match(source, /"-tab\.profiles": "Weergave"/);
assert.match(source, /"-tab\.profiles": "View"/);
assert.match(source, /\["vcl\/ui\/Tab", "tab-sikb-testing", \{\s*text: sikbLocale\("-tab\.testing"\), control: "sikb-testing-view", visible: false/,
    "Toetsing is a separate main tab and starts hidden");
assert.match(source, /\["vcl\/ui\/Panel", \("sikb_preview_html"\), \{\s*align: "client"/,
    "the preview remains connected to the profile content panel");
assert.match(source, /renderBotovaTestingOverview\(parent\)/,
    "the existing BoToVa input overview remains available");

const start = source.indexOf("function setupSikbPreviewVclFilters(action, preview,");
const end = source.indexOf("function clearSikbPreviewVclFilters(preview)", start);
assert(start >= 0 && end > start);
const setup = new Function("SIKB_VCL_VALUE_SELECT_FILTERS", "updateSikbFilterValueSelects",
    "updateSikbFilterValueSelectsAll", "updateSikbPreviewFilterStateFromVcl", "js",
    source.slice(start, end) + "\nreturn setupSikbPreviewVclFilters;")(
    [], () => {}, () => {}, () => {}, { sf: () => "" }
);
const profilePanel = { visible: false, setVisible(value) { this.visible = value; } };
const filterPanel = { setVisible() {} };
const action = { ud: selector => ({ "#sikb_preview_html": profilePanel,
    "#sikb_preview_filter_panel": filterPanel })[selector] };
const values = { "sikb.preview.subtab": "testing" };
const preview = { vars(key) { return values[key]; }, up() { return { vars() { return true; } }; } };
setup(action, preview, [], [], {}, false);
assert.equal(profilePanel.visible, true,
    "a previous testing subtab state cannot leave the profile panel hidden");

console.log("SIKB Weergave and Toetsing use separate main tabs");
