"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const sikb = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const generic = fs.readFileSync(path.resolve(__dirname,
    "../../../veldoffice.nl/veldoffice-vcl-comps/src/vcl-comps/Tabs$/Document.js"), "utf8");
const slice = (text, start, end) => {
    const first = text.indexOf(start), last = text.indexOf(end, first);
    assert(first >= 0 && last > first, start);
    return text.slice(first, last);
};

const dependencies = {
    createSikbActivationContext: result => ({ type: result.type, version: "14.8", isValidationResult: false,
        isLegacySikb: false, isSikb9: false }),
    sikbValidationSupportedForVersion: () => true,
    resolveSikbSourceIdentity() {}, focusSikbPreviewIdentity() {}, clearSikbProfileSelection() {},
    sikbSourceProfileVisibility() {}, invalidateSikbSourceIdentity() {}, openSikbValidationSource() {},
    SIKB_VALIDATION_TYPES: [], sikbValidationActionNameFor: () => "",
    enableSikbFollowEditorByDefault() {}, setSikbPreviewFiltersVisible() {},
    renderSikbValidationPreview() {}, syncSikbMapMenu: () => ({ testing: false }),
    syncSikbPreviewSubtabs() {}, syncSikbPreviewSvgExportAction() {}
};
const activate = new Function(...Object.keys(dependencies),
    slice(sikb, "function activateSikbFacetUi(action, opts)", "function activateSikbFacet(action)") +
    "; return activateSikbFacetUi;")(...Object.values(dependencies));
const selectionCode = slice(generic, "function documentTabIsVisible(tab)", "function scheduleDocumentTabFallback(root)");
const routeCode = slice(generic, "function selectRouteTab(root)", "function documentSvgZoomClosest(");
const selectRoute = new Function("js", selectionCode + routeCode + "; return selectRouteTab;")({
    get: (key, value) => key.split(".").reduce((item, part) => item && item[part], value)
});
const setterCode = slice(generic, "const setSummary = (value) => {", 'this.vars("document.setSummary", setSummary);');

function documentFixture(type, selectedName = "summary") {
    const values = new Map(), sections = {}, control = () => ({
        visible: true, setVisible(value) { this.visible = value; }, setEnabled() {}
    });
    let selected;
    ["summary", "preview", "data", "console"].forEach(name => {
        const tab = sections["#tab-" + name] = {
            visible: true, getVisible() { return this.visible; }, show() { this.visible = true; },
            hide() { this.visible = false; }, setVisible(value) { this.visible = value; },
            isSelected() { return selected === this; },
            setSelected(value) { if(value) selected = this; else if(selected === this) selected = null; }
        };
        if(name === selectedName) selected = tab;
    });
    const tabs = { getSelectedControl: () => selected };
    const root = {
        qs(key) { return key === "#tabs-sections" ? tabs : sections[key] || (sections[key] = control()); },
        vars(name, value) {
            const key = Array.isArray(name) ? name[0] : name;
            if(arguments.length > 1) values.set(key, value);
            return values.get(key);
        },
        nextTick(name, callback) { callback(); }
    };
    const summary = { hidden: false, hide() { this.hidden = true; } };
    const setSummary = new Function("summary", "isSummarySelected", "syncSelectedSection", "reflectAlphaviewValue",
        "let summarySectionAvailable = true; " + setterCode + "; return setSummary;").call(root,
        summary, () => selected === sections["#tab-summary"], () => {}, () => {});
    const parsed = { type, summary: { external: true } };
    values.set("parser-document-result", parsed);
    values.set("document.setSummary", setSummary);
    values.set("document.validation.sync", () => {});
    const action = { up: () => root, vars: (...args) => root.vars(...args), ud: selector => root.qs(selector) };
    return { root, action, sections, summary, parsed, values, selected: () => selected };
}

(async () => {
    for(const type of ["sikb/14.8.0", "sikb/14.9.0", "sikb/bodeminformatie/9.1.0"]) {
        const fixture = documentFixture(type);
        activate(fixture.action);
        assert.equal(fixture.sections["#tab-summary"].visible, false, type + " hides the summary tab");
        assert.equal(fixture.summary.hidden, true);
        assert.equal(fixture.selected(), fixture.sections["#tab-data"], "a formerly selected summary falls back to Data");
        assert.deepEqual(fixture.parsed.summary, { external: true }, "unrelated parsed data is not modified");
        fixture.values.set("tabToken", "tab-summary");
        await selectRoute(fixture.root);
        assert.equal(fixture.selected(), fixture.sections["#tab-preview"],
            "an old route selecting the hidden summary falls back to the visible preview");
        fixture.values.set("tabToken", "tab-data");
        await selectRoute(fixture.root);
        assert.equal(fixture.selected(), fixture.sections["#tab-data"], "explicit Data navigation is retained");
        fixture.values.set("tabToken", "tab-console");
        await selectRoute(fixture.root);
        assert.equal(fixture.selected(), fixture.sections["#tab-console"], "explicit Console navigation is retained");
    }
    const other = documentFixture("bro/sad/1.1");
    activate(other.action, { facet: false });
    assert.equal(other.sections["#tab-summary"].visible, true, "a non-SIKB facet keeps its own summary");
    assert.equal(other.selected(), other.sections["#tab-summary"]);
    assert(!sikb.includes("sikbSummaryView("), "SIKB no longer constructs the removed summary view");
    console.log("SIKB summary removal: selection, legacy routes and other document types passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
