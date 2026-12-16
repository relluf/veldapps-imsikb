"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { loadAmd } = require("../../veldapps-bxv-parser/test/amd");
const FastXml = require("../../veldapps-xml/src/fast-xml-parser/parser.js");
const src = name => path.resolve(__dirname, "../src", name);
const geometry = { arrX: value => value == null ? [] : Array.isArray(value) ? value : [value], createGeometryCache: () => ({}) };
const model = loadAmd(src("DocumentModel.js"), { "./ol/geometry": geometry });
const common = loadAmd(src("ol/layers/common.js"), { ol: {}, "../../DocumentModel": model, "../geometry": geometry });
const testing = loadAmd(src("botova/Testing.js"), {
    "../ol/layers/common": common,
    ...Object.fromEntries(["Toetsoordelen", "Toetsmeldingen", "ToetsingNulniveau"].map(name =>
        ["json!../current/imsikb0101/" + name, require(src("current/imsikb0101/" + name + ".json"))])),
    "json!../9.1.0/Analyseparameter-groep": require(src("9.1.0/Analyseparameter-groep.json"))
});
const reportModule = loadAmd(src("testing/analysis-report.js"), { "../ol/layers/common": common, "../botova/Testing": testing });
const scanner = loadAmd(src("botova/stream-result.js"), { "veldapps-xml/index": {
    parse: xml => FastXml.parse(xml, { ignoreAttributes: false, parseTrueNumberOnly: true })
} });
const property = id => ({ "immetingen:PhysicalProperty": { "immetingen:parameter": "urn:immetingen:Parameter:id:" + id } });
const sample = { "@_gml:id": "_s1", "gml:name": "<MM01>" };
const source = { "immetingen:Sample": [sample], "immetingen:Analysis": [
    { "@_gml:id": "_a1", "om:featureOfInterest": { "@_xlink:href": "#s1" },
        "immetingen:physicalProperty": property(971), "om:result": { "immetingen:AnalyticResult": {
            "immetingen:numericValue": { "#text": 0, "@_uom": "mg/kg" }, "immetingen:limitSymbol": "<"
        } } },
    { "@_gml:id": "_a2", "om:featureOfInterest": "#s1", "immetingen:physicalProperty": property(971) }
] };
function response(code) {
    return scanner.collect(`<root>
        <x:CalculatedAnalysis g:id="calc-${code}">
            <o:featureOfInterest l:href="#s1"/>
            <o:relatedObservation><o:ObservationContext><o:role l:href="urn:immetingen:RelatedObservationRollen:id:1"/>
                <o:relatedObservation l:href="#a1"/></o:ObservationContext></o:relatedObservation>
            <x:physicalProperty><x:PhysicalProperty><x:parameter>urn:immetingen:Parameter:id:971</x:parameter></x:PhysicalProperty></x:physicalProperty>
            <o:result><x:AnalyticResult><x:numericValue uom="mg/kg">${code}</x:numericValue></x:AnalyticResult></o:result>
        </x:CalculatedAnalysis>
        <x:CalculatedAnalysis g:id="sum-${code}"><o:featureOfInterest l:href="#s1"/>
            <x:physicalProperty><x:PhysicalProperty><x:parameter>urn:immetingen:Parameter:id:525</x:parameter></x:PhysicalProperty></x:physicalProperty>
            <o:result><x:AnalyticResult><x:numericValue uom="mg/kg">0</x:numericValue></x:AnalyticResult></o:result>
        </x:CalculatedAnalysis>
        ${["calc-" + code, "sum-" + code, null].map((ref, i) => `<t:TestingConclusion g:id="c-${code}-${i}">
            ${ref ? `<o:relatedObservation><o:ObservationContext><o:role l:href="urn:immetingen:RelatedObservationRollen:id:3"/>
                <o:relatedObservation l:href="#${ref}"/></o:ObservationContext></o:relatedObservation>` : `<o:featureOfInterest l:href="#s1"/>`}
            <t:testing><t:ExecutedTesting><t:testingType>urn:id:${code}</t:testingType><t:dateTimeTesting>2026-11-30T12:00:00Z</t:dateTimeTesting></t:ExecutedTesting></t:testing>
            <o:result><t:classifiedResult>urn:imsikb0101:toetsoordelen:id:5</t:classifiedResult></o:result>
        </t:TestingConclusion>`).join("")}
    </root>`).xml;
}
const docs = [12,13].map(code => ({ code: String(code), uri: `/T${code}.xml`, result: response(code) }));
const before = JSON.stringify({ source, docs });
const report = reportModule.buildTableReport(source, docs.concat(docs[0]));
assert.equal(report.rows.length, 4, "two source analyses and two computed-only sums; duplicate document ignored");
assert.equal(report.rows[0].conclusions.length, 2);
assert.equal(report.rows[0].sample, sample, "underscore-normalized sample reference");
assert.equal(report.rows[1].conclusions.length, 0, "same parameter does not borrow another analysis' conclusions");
assert.equal(report.rows[2].conclusions.length, 1, "computed-only sum retains its judgment");
assert.equal(report.sampleRows[0].conclusions.length, 2);
assert.equal(reportModule.analysisValues(source["immetingen:Analysis"][0], String).value, "0 mg/kg");
assert.equal(reportModule.analysisValues(report.rows[2].calculatedAnalyses[0], String).value, "0 mg/kg");
assert.equal(JSON.stringify({ source, docs }), before, "XML trees remain unchanged");
const duplicate = reportModule.buildTableReport({ ...source, "immetingen:Sample": [sample, { ...sample }] }, docs);
assert.equal(duplicate.rows[0].sample, null, "ambiguous source sample is not picked arbitrarily");
assert.equal(duplicate.sampleRows[0].conclusions.length, 0);

const sourceText = fs.readFileSync(src("vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const code = sourceText.slice(sourceText.indexOf("function shortUrnLabelOf("), sourceText.indexOf("function displayLabelOfValue(")) +
    sourceText.slice(sourceText.indexOf("const botovaDataRows ="), sourceText.indexOf("function enhanceSikbValidationData("));
const js = { get: (key, obj) => key.split(".").reduce((o, k) => o && o[k], obj),
    sf: (format, ...args) => { let i=0; return format.replace(/%(?:02|4)?[sHd]/g, token => {
        const value = String(args[i++]); return token === "%H" ? escape(value) : value;
    }); } };
const escape = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const renderingPath = path.resolve(__dirname, "../../../veldoffice.nl/veldoffice-js/src/veldoffice/botova/Rendering.js");
const rendering = loadAmd(renderingPath, Object.fromEntries([
    "current/imsikb0101/Toetsoordelen", "current/imsikb0101/Toetsmeldingen", "current/immetingen/Eenheid",
    "current/imsikb0101/ParameterToetswaarden-BoToVa"
].map(name => ["json!sikb/" + name, require(src(name + ".json"))])), { js });
const dependencies = {
    SikbAnalysisReport: reportModule, BotovaTesting: testing, SikbCommon: common, BotovaRendering: rendering,
    SikbProfiles: { linkFieldworkTesting: () => ({ bySample: new Map() }) },
    sikbLocale: key => key.replace("-botova-data.", ""), textOf: common.textOf,
    displayLabelOfValue: value => common.normalizedReference(value) || common.textOf(value),
    collectValuesForKeys: common.collectValuesForKeys, escapeBotovaToastText: escape,
    sampleTestingMeetpuntenLabelForRow: () => "B01", sampleTestingTrajectoryLabelForRow: () => "0-50",
    sampleTestingObservationLabelsForRow: (_row, _context, references) => {
        references.add("urn:immetingen:Hoofdkleur:id:2");
        return "Zand";
    },
    sampleTestingMatrixLabelForRow: () => "AS3000 Grond",
    SikbLookup: () => null, requestSampleTestingVersionedLookup() {}
};
class FilterButton {
    constructor(owner) { this.owner = owner; this.attributes = {}; }
    set(key, value) { if(typeof key === "object") Object.assign(this, key); else this[key] = value; }
    setAttributes(value) { Object.assign(this.attributes, value); }
    setParent(control) { control.insertControl(this); }
    setParentNode(node) { this.parentNode = node; node.buttons.push(this); }
    setSelected(value) { this.selected = value; }
    setVisible(value) { this.visible = value; }
    getNode() { return { setAttribute: (key, value) => { this.attributes[key] = value; } }; }
}
dependencies.Button = FilterButton;
const factory = new Function(...Object.keys(dependencies), code + "\nreturn { botovaDataView, installBotovaDataFilters, installBotovaDataRendering, enhanceBotovaInputData };");
const api = factory(...Object.values(dependencies));
const view = api.botovaDataView(report, { sampleIndex: {} });
assert.equal(view.samples[0].testing, "T12, T13");
assert.equal(view.analyses[0].measured, "0 mg/kg");
assert.equal(view.analyses[0].calculated, "12 mg/kg, 13 mg/kg");
assert.equal(view.analyses[2].calculated, "0 mg/kg");
assert.equal(view.analyses[2].measured, "");
assert.equal(view.analyses[0].group, "Metalen");
assert.match(view.analyses[0].testedAt, /2026/);
assert(!JSON.stringify(view).includes("<b"), "export/search data remains plain text");
const sampleOrder = ["testing", "sample", "judgment", "location", "depth", "observations", "package",
    "description", "message", "sampleTestedAt", "sampleMatrix"];
assert.deepEqual(Object.keys(view.samples[0]), sampleOrder, "Analysemonsters follows testing/Tabs; legacy outcome 5 adds no column");

const mixedXml = scanner.collect(`<root>
    <t:ExecutedTesting g:id="run-t12"><t:testingType>urn:id:12</t:testingType>
        <t:dateTimeTesting>2026-11-30T12:00:00Z</t:dateTimeTesting></t:ExecutedTesting>
    <t:ExecutedTesting g:id="run-t13"><t:testingType>urn:id:13</t:testingType>
        <t:dateTimeTesting>2026-11-30T13:00:00Z</t:dateTimeTesting></t:ExecutedTesting>
    ${[["measured", 971, ["a1"]], ["sum", 525, ["a1", "a2"]]].map(([id, parameter, refs]) => `
        <x:CalculatedAnalysis g:id="${id}">
            <o:featureOfInterest l:href="#s1"/>
            ${refs.map(ref => `<o:relatedObservation><o:ObservationContext>
                <o:role l:href="urn:immetingen:RelatedObservationRollen:id:1"/>
                <o:relatedObservation l:href="#${ref}"/>
            </o:ObservationContext></o:relatedObservation>`).join("")}
            <x:physicalProperty><x:PhysicalProperty><x:parameter>urn:immetingen:Parameter:id:${parameter}</x:parameter></x:PhysicalProperty></x:physicalProperty>
        </x:CalculatedAnalysis>`).join("")}
    ${[["measured", "13", 25], ["measured", "12", 25], ["sum", "13", 25],
        ["sum", "13", 25], ["sum", "13", 24], ["sum", "13", 26]].map(([ref, code, id], index) => `
        <t:TestingConclusion g:id="mixed-${index}">
            <o:relatedObservation><o:ObservationContext>
                <o:role l:href="urn:immetingen:RelatedObservationRollen:id:3"/>
                <o:relatedObservation l:href="#${ref}"/>
            </o:ObservationContext></o:relatedObservation>
            <t:testing l:href="#run-t${code}"/>
            <o:result><t:classifiedResult>urn:imsikb0101:toetsoordelen:id:${id}</t:classifiedResult></o:result>
        </t:TestingConclusion>`).join("")}
</root>`).xml;
const nextSample = { "@_gml:id": "_s2", "gml:name": "MM02" };
const mixedReport = reportModule.buildTableReport({ ...source, "immetingen:Sample": [sample, nextSample] },
    [{ code: "101", uri: "/T101.xml", result: mixedXml }]);
const mixedView = api.botovaDataView(mixedReport, { sampleIndex: {} });
const t12Column = "> Streefwaarde [T12:25]";
const t13Column = "> Streefwaarde [T13:25]";
assert.deepEqual(Object.keys(mixedView.samples[0]), [...sampleOrder, t12Column, t13Column, "> Interventiewaarde [T13:24]"]);
assert.equal(mixedView.samples[0][t12Column], "urn:immetingen:Parameter:id:971");
assert.equal(mixedView.samples[0][t13Column], "urn:immetingen:Parameter:id:971, urn:immetingen:Parameter:id:525",
    "each conclusion stays with its own test and a multi-source sum appears under its own parameter once");
assert.equal(mixedView.samples[1][t13Column], "", "the shared column is empty on a different sample");
assert.equal(mixedView.analyses[0].testing, "T13, T12", "resolved executions take precedence over the result document code");
let queryValue = "testing=T12", filterObject, filterUpdates = 0, selectedTable = null, tabChanged;
const filterTabs = { getSelectedControl: () => selectedTable === null ? null : { vars: () => selectedTable },
    override(name, callback) { assert.equal(name, "onchange"); tabChanged = callback; } };
const selectTable = key => {
    // Tabs dispatches onChange before getSelectedControl reflects the new tab.
    const result = tabChanged.call({ inherited: () => "original tab handler" },
        key === null ? null : { vars: () => key });
    selectedTable = key;
    return result;
};
const presetNode = { buttons: [], textContent: "" };
const presetControl = { setVisible(value) { this.visible = value; }, getNode: () => presetNode,
    insertControl() { throw new Error("Not a container"); } }; // Alphaview #presets is an Element, not a Container.
const filterSource = { chain(event, callback) { assert.equal(event, "onFilterObject"); filterObject = callback; },
    updateFilter() { filterUpdates++; } };
let activeFilterList;
const filterContainer = { qs: selector => ({ "#array": filterSource, "#presets": presetControl,
    "#tabs": filterTabs, "#list": activeFilterList,
    "#q": { getValue: () => queryValue } })[selector] };
api.installBotovaDataFilters(filterContainer);
assert.equal(presetNode.buttons.length, 4);
assert(presetNode.buttons.every(button => button.owner === filterContainer && button.parentNode === presetNode && button.classes.includes("sikb-botova-preset")),
    "filter presets are owned VCL buttons with the document toolbar style");
const reject = object => filterObject.call({ inherited: () => false }, object);
assert.equal(reject(view.analyses[0]), false, "a shared row includes the selected test");
const t129 = api.botovaDataView(reportModule.buildTableReport(source,
    [{ code: "129", uri: "/T129.xml", result: response(129) }]), { sampleIndex: {} });
assert.equal(reject(t129.analyses[0]), true, "T12 does not include T129 just because its label starts with T12");
queryValue = "testing=T129";
assert.equal(reject(view.analyses[0]), true);
assert.equal(reject(t129.analyses[0]), false);
queryValue = "";
assert.equal(reject(t129.analyses[0]), false, "clearing the visible filter clears the test restriction");
const [soil, water, judgment, calculated] = presetNode.buttons;
assert.equal(calculated.visible, false, "calculated preset is hidden before a table is selected");
selectTable("analyses");
assert.equal(calculated.visible, true);
soil.onTap();
assert.equal(soil.selected, true);
assert.equal(soil.attributes["aria-pressed"], "true");
water.onTap();
assert.equal(soil.selected, false, "soil and water remain mutually exclusive");
assert.equal(water.selected, true);
assert.equal(reject(view.analyses[0]), true);
water.onTap();
judgment.onTap();
assert.equal(reject(view.analyses[1]), true, "judgment preset excludes unassessed source rows");
judgment.onTap();
calculated.onTap();
assert.equal(reject(view.analyses[1]), true, "calculated preset excludes rows without a computed result");
assert.equal(reject(view.analyses[0]), false);
assert.equal(filterUpdates, 6);
selectTable("samples");
assert.equal(calculated.visible, false, "calculated preset is hidden for analysis samples");
assert.equal(reject(view.samples[0]), false, "the hidden calculated filter does not exclude sample rows");
assert.equal(calculated.selected, true, "the analysis filter selection survives a tab switch");
selectTable("");
assert.equal(calculated.visible, false, "the combined table does not show the calculated preset");
selectTable("analyses");
assert.equal(calculated.visible, true, "returning to results restores the preset");
assert.equal(reject(view.analyses[1]), true, "the preserved calculated filter applies again to results");
let activeFilterUpdates = 0;
activeFilterList = { getSource: () => ({ updateFilter() { activeFilterUpdates++; } }) };
calculated.onTap();
assert.equal(activeFilterUpdates, 1, "presets update the current List source");
assert.equal(filterUpdates, 6, "the original source keeps its own array");
const vars = object => function(key,value) {
    key = Array.isArray(key) ? key[0] : key;
    if(arguments.length === 2) object[key] = value;
    return object[key];
};
let renderer, hooks=0;
let sourceAttributes = ["sample", "observations", "description", "matrix"];
let rowHeight = 23;
let existingWidth = 600, existingClasses = "";
const existingColumn = { vars: vars({}), getAttribute: () => "observations",
    setIndex() {},
    getClassNameCells: () => existingClasses, setClassNameCells(value) { existingClasses = value; },
    getWidth: () => existingWidth, setWidth(value) { existingWidth = value; }, override() {} };
let renderedColumns = [existingColumn];
const list = { vars: vars({}), addClass() {}, getSource: () => ({
    getAttributeNames: () => sourceAttributes, getArray: () => mixedView.samples
}),
    override(name, callback) { this[name] = () => callback.call({ inherited() {} }); },
    getColumns: () => renderedColumns, getRowHeight: () => rowHeight,
    setRowHeight(value) { rowHeight = value; }, chain(name, callback) { renderer=callback; hooks++; } };
const renderingPresetsNode = { buttons: [], textContent: "" };
let renderingFilterHooks = 0;
const renderingSource = { chain() { renderingFilterHooks++; }, updateFilter() {} };
const container = { vars: vars({}), qs: selector => ({
    "#array": renderingSource,
    "#presets": { setVisible() {}, getNode: () => renderingPresetsNode,
        insertControl() { throw new Error("Not a container"); } }
})[selector], override() {}, qsa: () => [list] };
api.installBotovaDataRendering(container);
api.installBotovaDataRendering(container);
assert.deepEqual(Array.from(container.vars("navigation.persistentTabKeys")), ["samples", "analyses"]);
assert.equal(hooks,1);
assert.equal(renderingFilterHooks, 1, "filter and column rendering install together exactly once");
assert.equal(renderingPresetsNode.buttons.length, 4, "full table setup mounts all presets in the Element DOM node");

// Use VCL's actual column update: shared columns survive a table switch, and
// newly encountered attributes are appended rather than inserted in source order.
const listSource = fs.readFileSync(path.resolve(__dirname,
    "../../../cavalion.org/cavalion-vcl/src/ui/List.js"), "utf8");
const updateColumns = new Function("return function() {" +
    listSource.split("updateColumns: function() {")[1].split("resetColumnAutoWidth: function()")[0]
        .replace(/},\s*$/, "") + "}")();
let activeAttributes = Object.keys(view.samples[0]);
const columns = [];
const autoList = {
    _source: { getAttributeNames: () => activeAttributes, getArray: () => mixedView.samples },
    vars: vars({}), addClass() {}, chain() {}, resetColumnAutoWidth() {}, notifyEvent() {},
    rowHeight: 23, getRowHeight() { return this.rowHeight; }, setRowHeight(value) { this.rowHeight = value; },
    getSource() { return this._source; }, getColumns: () => columns,
    getColumnByAttribute: attribute => columns.find(column => column.getAttribute() === attribute) || null,
    addColumn() {
        const column = { vars: vars({}), setAttribute(value) { this.attribute = value; },
            getAttribute() { return this.attribute; }, setContent() {}, setAttributes() {}, setList() {},
            getClassNameCells: () => "", setClassNameCells() {}, getWidth: () => 100, override() {},
            setIndex(index) { columns.splice(columns.indexOf(this), 1); columns.splice(index, 0, this); } };
        columns.push(column);
        return column;
    },
    updateColumns,
    override(name, handler) {
        const previous = this[name];
        this[name] = function(...args) {
            this.inherited = args => previous.apply(this, args);
            return handler.apply(this, args);
        };
    }
};
autoList._columns = columns;
autoList.updateColumns();
api.installBotovaDataRendering({ vars: vars({}), qs: () => null, override() {}, qsa: () => [autoList] });
const analysisOrder = ["testing", "analysisSample", "judgment", "parameter", "group", "comparator", "measured",
    "calculated", "thresholds", "testedAt", "message", "matrix", "analysedAt"];
assert.deepEqual(Object.keys(view.analyses[0]), analysisOrder, "analysis projection matches the testing overview");
for(const attributes of [analysisOrder, Object.keys(mixedView.samples[0]), analysisOrder]) {
    activeAttributes = attributes;
    autoList.updateColumns();
    assert.deepEqual(columns.slice(0, attributes.length).map(column => column.getAttribute()), attributes,
        "reused columns follow the active table after switching in either direction");
}
const smallColumns = ["observations", "description", "message", "package", "sampleTestedAt", t13Column];
for(const attribute of [...smallColumns, "sampleMatrix", "depth", "location"]) {
    let classes = "", width = 640, caption, title;
    const overrides = {};
    const column = { vars: vars({}), getAttribute: () => attribute, getClassNameCells: () => classes, setIndex() {},
        setClassNameCells(value) { classes = value; }, getWidth: () => width,
        setContent(value) { caption = value; }, setAttributes(attrs) { title = attrs.title; },
        setWidth(value) { width = value; }, override(name, fn) { overrides[name] = fn; } };
    renderedColumns = [column];
    sourceAttributes = ["sample", attribute];
    list.updateColumns();
    assert.equal(rowHeight, 69);
    assert(classes.split(/\s+/).includes("details"), "cell width comes from the same rule as its header");
    if(attribute === "location" || attribute === "depth") {
        assert.equal(classes.includes("sikb-botova-location-cell"), attribute === "location");
        assert.equal(width, 640, "a manually resized column keeps its width");
        assert.equal(overrides.setWidth, undefined);
        overrides.applyAutoWidth.call({ inherited(args) { width = args[1]; } }, "example", 900);
        assert.equal(width, 512, "the automatic limit applies to the column instead of just its cells");
        list.updateColumns();
        assert.equal(classes.split(/\s+/).filter(value => value === "details").length, 1);
    } else {
        const clamp = overrides.setWidth;
        const maxWidth = attribute === t13Column ? 250 : 450;
        assert.match(classes, /sikb-botova-scroll-cell/);
        assert.equal(classes.includes("sikb-botova-small-cell"), smallColumns.includes(attribute));
        assert.equal(width, maxWidth);
        let actual;
        clamp.call({ inherited(args) { actual = args[0]; } }, 800);
        assert.equal(actual, maxWidth);
        clamp.call({ inherited(args) { actual = args[0]; } }, 240);
        assert.equal(actual, 240);
        if(attribute === t13Column) {
            assert.match(caption, /<small>\[T13:25\]<\/small>/);
            assert.equal(title, t13Column);
        }
    }
}
const sikbCss = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.css.js"), "utf8");
assert.match(sikbCss, /sikb-botova-location-cell[^\n]*white-space:normal[^\n]*text-overflow:clip/,
    "location codes wrap in the available row height instead of being ellipsized");
assert.match(sikbCss, /sikb-botova-scroll-cell[^\n]*white-space:normal[^\n]*overflow:auto/,
    "long outcome lists wrap and stay scrollable within their row");
assert.match(sikbCss, /:not\(\.sikb-show-short-urn-codes\) \.sikb-botova-data \.sikb-botova-short-urn[^\n]*display:none/,
    "the document option controls abbreviations across both BoToVa tables");
sourceAttributes = ["analysisSample", "matrix"];
renderedColumns = [];
list.updateColumns();
assert.equal(rowHeight, 23, "analysis result rows retain their normal height");
sourceAttributes = ["sample", "observations"];
renderedColumns = [existingColumn];
list.updateColumns();
for(const attribute of ["judgment","thresholds","parameter"]) {
    const cell = { innerHTML:"", textContent:"" };
    const column = { getAttribute: () => attribute, autoWidth() {} };
    assert.equal(renderer.call({}, cell, "", column,0,{getObject: () => view.analyses[0]}), false);
    assert.match(cell.innerHTML, attribute === "judgment" ? /class='toetsoordeel/ : attribute === "thresholds" ? /class='toetswaarde/ : /<b title=/);
}
const parameterColumn = { getAttribute: () => "parameter", autoWidth() {} };
for(const object of [view.analyses[0], mixedView.analyses[0]]) {
    const originalParameter = object.parameter;
    const cell = { innerHTML: "", textContent: "" };
    renderer.call({}, cell, "", parameterColumn, 0, { getObject: () => object });
    assert.equal(cell.innerHTML, `<b title='${originalParameter}'>${originalParameter}</b>`,
        "an unresolved URN remains available as the only parameter label");
    for(const label of ["koper & <variant> (urn:971)", "koper & <variant>"]) {
        object.parameter = label;
        renderer.call({}, cell, "", parameterColumn, 0, { getObject: () => object });
        assert.equal(cell.innerHTML, "<b title='koper &amp; &lt;variant&gt; (urn:971)'>" +
            "koper &amp; &lt;variant&gt;<span class='sikb-botova-short-urn'> (urn:971)</span></b>",
            "the hint retains the URN and only the visible suffix follows the option");
        assert.equal(object.parameter, label, "rendering preserves search and export values");
    }
    object.parameter = originalParameter;
}
const observationColumn = { getAttribute: () => "observations", autoWidth() {} };
const observation = "HOOFDKLEUR (URN:4): GRIJS (URN:2) | Water (urn:7), Kleur: (urn:99), urn:42 & <rest>";
for(const { samples } of [view, mixedView]) {
    const object = samples[0];
    const original = object.observations;
    object.observations = observation;
    const cell = { innerHTML: "", textContent: "" };
    assert.equal(renderer.call({}, cell, "", observationColumn, 0, { getObject: () => object }), false);
    assert.match(cell.innerHTML, /title='HOOFDKLEUR \(URN:4\): GRIJS \(URN:2\)[^']*\nurn:immetingen:Hoofdkleur:id:2'/);
    assert(cell.innerHTML.endsWith("HOOFDKLEUR<span class='sikb-botova-short-urn'> (URN:4)</span>: " +
        "GRIJS<span class='sikb-botova-short-urn'> (URN:2)</span> | " +
        "Water<span class='sikb-botova-short-urn'> (urn:7)</span>, Kleur: (urn:99), urn:42 &amp; &lt;rest&gt;</div>"));
    assert.equal(object.observations, observation, "rendering keeps the original text available for search and export");
    object.observations = original;
}
const judgmentCell = { innerHTML: "", textContent: "" };
const judgmentColumn = { getAttribute: () => t13Column, autoWidth() {} };
assert.equal(renderer.call({}, judgmentCell, "", judgmentColumn, 0, { getObject: () => mixedView.samples[0] }), false);
assert.match(judgmentCell.innerHTML, /class='sikb-botova-judgment-value toetswaarde toetsoordeel-25'/);
assert.match(judgmentCell.innerHTML, /Parameter:id:525/);
const sampleWithJudgments = mixedView.samples[0];
const originalJudgment = sampleWithJudgments[t13Column];
const labeledParameters = "zink (urn:1693), som PCB 28, 52 (urn:1365), urn:971";
sampleWithJudgments[t13Column] = labeledParameters;
renderer.call({}, judgmentCell, "", judgmentColumn, 0, { getObject: () => sampleWithJudgments });
assert(judgmentCell.innerHTML.includes("title='" + labeledParameters + "'"), "the hint always contains all URNs");
assert(judgmentCell.innerHTML.includes("zink<span class='sikb-botova-short-urn'> (urn:1693)</span>" +
    ", som PCB 28, 52<span class='sikb-botova-short-urn'> (urn:1365)</span>, urn:971"),
    "only abbreviated suffixes are toggleable, with commas and bare references preserved");
assert.equal(sampleWithJudgments[t13Column], labeledParameters, "rendering leaves the searchable and exportable value intact");
sampleWithJudgments[t13Column] = originalJudgment;
assert.equal(renderer.call({ inherited: () => "empty" }, {}, "", judgmentColumn, 0,
    { getObject: () => mixedView.samples[1] }), "empty", "an empty judgment cell gets no color");
for(const object of [view.samples[0], view.analyses[0]]) {
    const cell = { innerHTML: "", textContent: "" };
    renderer.call({}, cell, "", { getAttribute: () => "judgment", autoWidth() {} }, 0,
        { getObject: () => object });
    assert.match(cell.innerHTML, /title='T12 · [^']+'/);
    assert.match(cell.innerHTML, /title='T13 · [^']+'/,
        "each badge identifies its own testing, even when judgments match");
}
for(const object of [view.samples[0], view.analyses[0]]) {
    let measured;
    const cell = { innerHTML: "", textContent: "KSV OI" };
    const column = { getAttribute: () => "judgment", autoWidth(value) { measured = value; } };
    renderer.call({}, cell, "", column, 0, { getObject: () => object });
    assert.equal(measured, "KSV OI WW WW", "each badge contributes space to the automatic column width");
    assert.equal(object.judgment.includes("WW"), false, "width hints do not change searchable data");
}
const fourReports = Object.assign({}, report, { sampleRows: [Object.assign({}, report.sampleRows[0], {
    conclusions: report.sampleRows[0].conclusions.concat(report.sampleRows[0].conclusions)
})] });
const fourView = api.botovaDataView(fourReports, { sampleIndex: {} });
let fourMeasured;
renderer.call({}, { innerHTML: "", textContent: "KSV KSV OI OI" }, "", {
    getAttribute: () => "judgment", autoWidth(value) { fourMeasured = value; }
}, 0, { getObject: () => fourView.samples[0] });
assert.equal(fourMeasured, "KSV KSV OI OI WW WW WW WW", "four badges reserve four sets of spacing");
const cell = { innerHTML:"", textContent:"" };
renderer.call({}, cell,"", {getAttribute:()=>"sample",autoWidth(){}},0,{getObject:()=>view.samples[0]});
assert.match(cell.innerHTML,/&lt;MM01&gt;/);
assert.equal(renderer.call({inherited:()=>"plain"}, {},"",{getAttribute:()=>"parameter"},0,{getObject:()=>({})}),"plain");
console.log("BoToVa data tables: source links, sums, multiple tests, zero values, shared rendering and safe exports passed");

async function lifecycle() {
    await Promise.resolve();
    assert.equal(rowHeight, 69, "sample rows are enlarged even if the columns existed before installation");
    assert.equal(existingWidth, 450, "an already-created column is brought within the width limit");
    assert.match(existingClasses, /sikb-botova-small-cell/, "observations use the smaller font");
    const profiles = loadAmd(src("profiles.js"), {
        "./ol/layers/common": common, "./ol/geometry": geometry, "./guess": () => ""
    }, { js });
    const profileRendering = loadAmd(src("rendering/profiles.js"), { "../ol/layers/common": common }, { js });
    const relation = (role, target) => ({ "sam:SamplingFeatureComplex": {
        "sam:role": { "@_xlink:href": "urn:immetingen:RelatedSamplingFeatureRollen:id:" + role },
        "sam:relatedSamplingFeature": { "@_xlink:href": "#_" + target }
    } });
    const depth = value => ({ "immetingen:Depth": { "immetingen:value": {
        "#text": value, "@_uom": "urn:immetingen:Eenheid:id:19"
    } } });
    const fieldSample = { "@_gml:id": "_field1", "sam:relatedSamplingFeature": [relation(6, "b1"), relation(9, "s1")],
        "immetingen:upperDepth": depth(0), "immetingen:lowerDepth": depth(50) };
    const waterSample = { "@_gml:id": "_water1", "sam:relatedSamplingFeature": [relation(7, "f1"), relation(9, "s1")] };
    const filter = { "@_gml:id": "_f1", "immetingen:upperDepth": depth(200), "immetingen:lowerDepth": depth(300) };
    const secondSample = { "@_gml:id": "_s2", "sam:relatedSamplingFeature": relation(10, "field2") };
    const secondField = { "@_gml:id": "_field2", "sam:relatedSamplingFeature": relation(6, "b2") };
    const original = { ...source, "immetingen:Sample": [{ ...sample }, fieldSample, waterSample, secondSample, secondField],
        "imsikb0101:Filter": [filter], "imsikb0101:Borehole": [{ "@_gml:id": "_b1", "gml:name": "B01",
        "sam:relatedSamplingFeature": relation(2, "l1")
    }, { "@_gml:id": "_b2", "gml:name": "B02", "sam:relatedSamplingFeature": [relation(5, "f1"), relation(2, "l2")] }],
        "imsikb0101:Layer": [{ "@_gml:id": "_l1", "gml:name": "Zand",
        "immetingen:upperDepth": depth(0), "immetingen:lowerDepth": depth(100)
    }, { "@_gml:id": "_l2", "gml:name": "Klei",
        "immetingen:upperDepth": depth(0), "immetingen:lowerDepth": depth(100) }] };
    const fieldworkContext = profiles.createSikbPreviewContext(original);
    const fieldwork = profiles.linkFieldworkTesting(report, fieldworkContext, source);
    assert.equal(fieldwork.byFieldSample.get(fieldSample)[0], report.sampleRows[0], "reverse field-sample relation retains the assessed analysis sample");
    assert.equal(fieldwork.byFieldSample.get(waterSample)[0], report.sampleRows[0], "water samples are linked through the same analysis sample");
    assert.equal(fieldwork.byFilter.get(filter)[0], report.sampleRows[0], "water testing can be traced to its filter");
    assert.equal(fieldwork.analysesByFieldSample.get(fieldSample)[0], report.rows[0], "field samples retain individual analysed results and their conclusions");
    assert.equal(fieldwork.analysesByFilter.get(filter)[0], report.rows[0], "filters retain their linked analysis results");
    assert.equal(profiles.fieldworkTestingFor(profiles.createSikbPreviewContext(original))[0], fieldwork,
        "profile contexts for the original XML can retrieve the testing links");
    const secondLinks = profiles.linkFieldworkTesting({ sampleRows: [{ sourceSample: secondSample }] }, fieldworkContext);
    assert.equal(secondLinks.byFieldSample.has(secondField), true, "forward subsample references are supported");
    assert.equal(secondLinks.byFieldSample.has(fieldSample), false, "unrelated field samples are not linked");
    assert.equal(fieldwork.byFieldSample.has(secondField), false, "a shared location does not imply a sample relationship");
    assert.equal(profiles.fieldworkGraph(fieldworkContext).resolve({ name: "<MM01>" }).sample, null,
        "a sample name alone is not used as a source identity");
    const shown = [], errors = [];
    let refreshHandler, containerReady, containerLoaded = false;
    const refreshAction = { vars: vars({}), inherited: () => Promise.resolve(),
        override(name, handler) { assert.equal(name, "on"); refreshHandler = handler; } };
    const inputContainer = { ...container, qs: selector => selector === "#refresh" ? refreshAction : null };
    const alphaview = {
        qs: () => containerLoaded ? { getOwner: () => inputContainer } : null,
        once(event, handler) { assert.equal(event, "container-ready"); containerReady = handler; }
    };
    const runs = new WeakMap();
    let forcedLoads = 0, pageOverlays = 0, sourceParses = 0, sourceFailure;
    const sourceResource = { uri: "dropped://veldwerk.xml", name: "veldwerk.xml", text: "<veldwerk/>" };
    const sourceNode = {
        vars: () => sourceResource,
        getVar: () => ({ getForm: () => null, forceLoad() { forcedLoads++; pageOverlays++; } })
    };
    const parent = { getParent: () => sourceNode };
    let currentParent = null;
    const values = { resource: { botovaPrepared: true }, "parser-document-result": source,
        "document.setDataView": view => {
            values["parser-document-result"].view = view;
            shown.push(view);
        } };
    const inputTesting = testingSection();
    const root = { vars: vars(values), qs: key => key === "#alphaview" ? alphaview : inputTesting.qs(key),
        print: (label, error) => errors.push(error) };
    let inputLookupReady = false, inputLookupCallback;
    const runtime = {
        ...dependencies,
        requestSampleTestingVersionedLookup(context, onReady) {
            if(!inputLookupReady && !inputLookupCallback) inputLookupCallback = onReady;
        },
        isBotovaInputResource: resource => resource.botovaPrepared,
        documentNameFor: () => "BoToVa-heen.xml", nodeForComponent: () => currentParent,
        botovaTestingRuns: runs, reconcileBotovaTestingRuns() {}, botovaFileKind: file => file.kind,
        BotovaStreamResult: { collect: text => ({ xml: docs[Number(text)].result }) },
        documentRootForNode: () => null,
        parseSikbDocument: text => {
            assert.equal(text, "<veldwerk/>");
            if(sourceFailure) throw sourceFailure;
            sourceParses++;
            return original;
        },
        req: () => { throw new Error("De beschikbare bron-XML hoort direct gebruikt te worden"); },
        SikbProfiles: profiles, SikbProfileRendering: profileRendering, js
    };
    // Exercise the real sample/profile helpers, including the original document's
    // boreholes and layers, which are absent from the prepared BoToVa input.
    const functions = sourceText.match(/^function [\s\S]*?^}/gm).filter(code => {
        const name = code.match(/^function (\w+)/)[1];
        return !(name in runtime) || name.startsWith("sampleTesting");
    }).join("\n");
    const sourceLoader = sourceText.slice(sourceText.indexOf("async function loadBotovaFieldworkSource("),
        sourceText.indexOf("function enhanceBotovaInputData("));
    const instance = new Function(...Object.keys(runtime), "const botovaDataRows = new WeakMap(); const sampleTestingVersionedLookups = new Map();\n" +
        functions + "\n" + sourceLoader + "\nreturn enhanceBotovaInputData;")(...Object.values(runtime));
    const flush = () => new Promise(resolve => setImmediate(resolve));
    instance(root);
    await flush();
    assert.equal(shown.length,0,"untested input keeps original Data view");
    assert.equal(typeof values["sikb.botova.refreshData"], "function",
        "activation before owner attachment still installs the refresh callback");
    currentParent = parent;
    const first = {kind:"result",uri:"/T12.xml",text:"0",node:new Promise(() => {})};
    runs.set(parent,[{toets:"12",files:[first,{kind:"log",text:"bad"},{kind:"error",text:"bad"}]}]);
    values["sikb.botova.refreshData"]();
    await flush();
    assert.deepEqual(errors, [], "result projection completes without profile-context errors");
    assert.equal(sourceParses, 1, "the original fieldwork is parsed without a document form");
    assert.equal(forcedLoads, 0, "Data refresh does not force the original document form");
    assert.equal(pageOverlays, 0, "Data refresh does not invoke the page-wide document loader");
    assert.equal(shown.length,1);
    assert.deepEqual(Object.keys(shown[0]), ["samples", "analyses"], "fixed table order");
    assert.equal(inputTesting.tab.visible, true, "a tested BoToVa input also exposes Toetsing");
    assert.equal(inputTesting.view.vars("sel")[0], shown[0], "the testing view reuses the prepared tables");
    assert.equal(shown[0].analyses[0].testing,"T12");
    assert.equal(shown[0].samples[0].location, "B01, B02", "field samples and filters resolve their boreholes");
    assert.match(shown[0].samples[0].observations, /ZAND/, "overlapping layer descriptions render without missing caches");
    assert.doesNotMatch(shown[0].samples[0].observations, /KLEI/, "ranges from another borehole do not select unrelated layers");
    values["sikb.botova.refreshData"]();
    await flush();
    assert.equal(shown.length,1,"unchanged overview refresh preserves table state");
    let resolveNode;
    const second = {kind:"result",uri:"/T13.xml",node:new Promise(resolve=>resolveNode=resolve)};
    runs.get(parent).push({toets:"13",files:[second]});
    values["sikb.botova.refreshData"]();
    values["parser-document-result"] = {...source};
    resolveNode({resource:{text:"1"}});
    await flush();
    assert.equal(shown.length,1,"late completion cannot overwrite a reparsed document");
    instance(root);
    await flush();
    assert.equal(shown.length,2);
    assert.equal(shown[1].analyses[0].testing,"T12, T13");
    assert.equal(errors.length,0);
    // A source document can finish testing before the input facet has registered a callback.
    // Its run state must reach the input even when the facets have separate module closures.
    delete values["sikb.botova.refreshData"];
    const incomingRuns = runs.get(parent);
    runs.delete(parent);
    const notifyingRuns = new WeakMap([[parent, incomingRuns]]);
    parent.getVar = () => ({ getForm: () => root });
    const notifyCode = sourceText.slice(sourceText.indexOf("function refreshBotovaTestingOverview("),
        sourceText.indexOf("async function showBotovaOverviewOnMap("));
    const notify = new Function("enhanceBotovaInputData", "botovaTestingRuns",
        notifyCode + "\nreturn refreshBotovaTestingOverview;")(instance, notifyingRuns);
    notify(parent);
    // Data can become visible while the source facet is still opening result nodes.
    // The input facet has no local runs yet; that refresh must retain the supplied snapshot.
    values["sikb.botova.refreshData"]();
    await flush();
    assert.equal(shown.length,3,"completion initializes Data and passes results across facet closures");
    assert.equal(shown[2].analyses[0].testing,"T12, T13");
    values["parser-document-result"].view = { Project: [{}] };
    notify(parent);
    await flush();
    assert.equal(shown.length,4,"a later generic Data projection is repaired even with unchanged files");
    containerLoaded = true;
    containerReady(inputContainer);
    await flush();
    assert.equal(shown.length,5,"late container readiness reflects cached results again");
    assert.equal(typeof refreshHandler,"function","the actual Alphaview refresh action is connected");
    await refreshHandler.call(refreshAction);
    assert.equal(shown.length,6,"Vernieuwen rebuilds the result presentation even with an unchanged parser view");
    await values["sikb.botova.refreshData"]();
    assert.equal(shown.length,6,"routine overview notifications still preserve table state");

    // After reload a dropped scenario folder may no longer exist. Its optional
    // fieldwork enrichment must not hide the available input and testing XML.
    sourceFailure = new Error('Path "scenario" not found');
    delete values["sikb.botova.refreshData"];
    instance(root);
    await flush();
    assert.equal(shown.length, 7, "missing fieldwork source still projects the testing results");
    assert.equal(shown[6].analyses[0].testing, "T12, T13");
    assert.equal(shown[6].samples[0].location, "", "missing fieldwork links are not invented");
    assert.equal(errors.length, 1, "source failure remains available in the document console");
    assert.equal(errors[0], sourceFailure);
    sourceFailure = undefined;
    await values["sikb.botova.refreshData"]({ force: true });
    assert.equal(shown.length, 8, "refresh can recover the source after it becomes available again");
    assert.equal(shown[7].samples[0].location, "B01, B02");
    assert.equal(typeof inputLookupCallback, "function");
    inputLookupReady = true;
    inputLookupCallback();
    await flush();
    assert.equal(shown.length, 9, "late codelists refresh the BoToVa input's Data projection too");
    runs.set(parent, []);
    await values["sikb.botova.refreshData"]();
    assert.equal(profiles.fieldworkTestingFor(fieldworkContext).length, 0,
        "removing results also removes the corresponding profile links");
    assert.equal(inputTesting.tab.visible, false);
    console.log("BoToVa Alphaview lifecycle: untested input, completion, logs/errors, refresh and stale parses passed");

    const SikbSampleReport = loadAmd(src("testing/sample-report.js"), {
        "../ol/layers/common": common, "../botova/Testing": testing
    }, { js });
    const native = { Project: [{ code: "MA200407" }], Borehole: original["imsikb0101:Borehole"],
        Filter: original["imsikb0101:Filter"], Layer: original["imsikb0101:Layer"],
        Sample: original["immetingen:Sample"] };
    const initial = { type: "sikb/14.8.0", root: original, view: native };
    const input = { vars: () => ({ text: "<prepared/>" }) };
    const brondocument = { getControls: () => [input] };
    input.getParent = () => brondocument;
    let lookupReady = false, lookupCallback;
    const extraRuntime = {
        ...runtime, SikbSampleReport,
        requestSampleTestingVersionedLookup(context, onReady) {
            if(!lookupReady && !lookupCallback) lookupCallback = onReady;
        }, isSikbResult: result => result?.type?.startsWith("sikb/"),
        isSikbTestingResult: testing.isTestingResult,
        nodeForComponent: () => brondocument,
        sikbTestingInputNodes: node => node.getControls(),
        parseSikbDocument: text => {
            assert.equal(text, "<prepared/>");
            return source;
        }
    };
    const extraFunctions = sourceText.match(/^function [\s\S]*?^}/gm).filter(code => {
        const name = code.match(/^function (\w+)/)[1];
        return !(name in extraRuntime) || name.startsWith("sampleTesting");
    }).join("\n");
    const { enhance, initializeTestingView } = new Function(...Object.keys(extraRuntime), "const botovaDataRows = new WeakMap(); const sampleTestingVersionedLookups = new Map();\n" +
        extraFunctions + "\n" + sourceLoader + "\nreturn { enhance: enhanceSikbBotovaData, initializeTestingView: initializeSikbTestingView };")(...Object.values(extraRuntime));
    const tabsByKey = ["", "samples", "analyses", "Project", "Sample"].map(key => ({
        vars: vars({ key }), syncClass(name, value) { this.divider = value; }
    }));
    const tabState = {};
    const mixedTabs = {
        vars: vars(tabState), getControls: () => tabsByKey, getSelectedControl: () => tabsByKey[1],
        setCss() {}, checkOverflow() {}, onchange() {},
        override(name, handler) {
            const base = this[name];
            this[name] = (...args) => handler.apply({ inherited: args => base.apply(this, args) }, args);
        }
    };
    let presetVisibility;
    const mixedPresets = { buttons: [], textContent: "" };
    const mixedContainer = {
        ...container, vars: vars({}), qsa: () => [], qs: key => ({
            "#tabs": mixedTabs, "#array": renderingSource,
            "#presets": { getNode: () => mixedPresets, setVisible(value) { presetVisibility = value; } }
        })[key]
    };
    function testingSection() {
        const tab = {
            visible: false, selected: false,
            setVisible(visible) { this.visible = visible; },
            getVisible() { return this.visible; },
            isSelected() { return this.selected; }
        };
        const dataTab = { setSelected(selected) { this.selected = selected; } };
        const view = { vars: vars({ sel: [] }), qs: () => null };
        return { tab, view, dataTab, qs: key => ({
            "#tab-sikb-testing": tab, "#sikb-testing-view": view, "#tab-data": dataTab
        })[key] };
    }
    function dataDocument(result) {
        const views = [];
        const data = {
            resource: {},
            "parser-document-result": result,
            "document.setDataView": view => { result.view = view; views.push(view); }
        };
        const testing = testingSection();
        const alpha = { qs: () => ({ getOwner: () => mixedContainer }) };
        const root = { vars: vars(data), qs: key => key === "#alphaview" ? alpha : testing.qs(key),
            print: (label, error) => errors.push(error) };
        return { root, views, testing };
    }
    const sourceDocument = dataDocument(initial);
    brondocument.getVar = () => ({ getForm: () => sourceDocument.root });
    await enhance(sourceDocument.root);
    assert.equal(sourceDocument.views.length, 0, "no supplemental tabs before a successful round");
    assert.equal(sourceDocument.testing.tab.visible, false);
    notifyingRuns.set(input, [{ toets: "12", files: [first, { kind: "log" }, { kind: "error" }] }]);
    notify(input);
    await flush();
    assert.deepEqual(Object.keys(initial.view), ["samples", "analyses", ...Object.keys(native)]);
    assert.equal(initial.view.Project, native.Project);
    assert.equal(initial.view.Sample, native.Sample);
    assert.equal(initial.view.samples[0].location, "B01, B02");
    assert.equal(initial.view.analyses[0].testing, "T12", "results reach the source without an input form");
    assert.equal(sourceDocument.testing.tab.visible, true, "test completion makes Toetsing available");
    const testingTables = sourceDocument.testing.view.vars("sel")[0];
    assert.deepEqual(Object.keys(testingTables), ["samples", "analyses"]);
    assert.equal(testingTables.samples, initial.view.samples, "Data and Toetsing share the sample rows and column schema");
    assert.equal(testingTables.analyses, initial.view.analyses, "Data and Toetsing share the analysis rows");
    assert.equal(sourceDocument.views.length, 1);
    await enhance(sourceDocument.root);
    assert.equal(sourceDocument.views.length, 1, "routine notifications preserve the current Data selection");
    assert.deepEqual(tabsByKey.map(tab => tab.divider), [false, false, true, false, false]);
    mixedTabs.onchange(tabsByKey[3]);
    assert.equal(tabState["presentation.singleton"], undefined, "Project retains the key/value layout");
    assert.equal(presetVisibility, false);
    mixedTabs.onchange(tabsByKey[2]);
    assert.equal(tabState["presentation.singleton"], "table");
    assert.equal(presetVisibility, true);
    assert.equal(mixedPresets.buttons[3].visible, true);
    mixedTabs.onchange(tabsByKey[1]);
    assert.equal(mixedPresets.buttons[3].visible, false);

    const analysisSample = { ...sample, "spec:specimenType": "urn:immetingen:MonsterType:id:10",
        "sam:relatedObservation": docs[0].result };
    const resultXml = { "immetingen:Sample": [analysisSample, fieldSample] };
    const resultDocument = dataDocument({ type: "sikb/13.5.0", root: resultXml,
        view: { Sample: resultXml["immetingen:Sample"] } });
    await enhance(resultDocument.root);
    assert.deepEqual(Object.keys(resultDocument.views[0]), ["samples", "analyses", "Sample"]);
    assert.equal(resultDocument.views[0].samples.length, 1, "standalone tabs distinguish analysis samples from other samples");
    assert.equal(resultDocument.views[0].analyses[0].testing, "T12", "standalone testing comes from the XML conclusion");
    assert.equal(resultDocument.views[0].analyses[0].calculated, "12 mg/kg");
    assert.equal(resultDocument.views[0].analyses[0].measured, "");
    assert.equal(resultDocument.testing.tab.visible, true);
    assert.deepEqual(Object.keys(resultDocument.testing.view.vars("sel")[0]), ["samples", "analyses"]);

    const hook = mixedTabs.override;
    const resultTabs = {
        override: hook, set() {}, setCss() {}, checkOverflow() {}, insertControl(tab) {
            this.controls.push(tab);
        }, controls: [], getControls() { return this.controls; }
    };
    const refresh = { override: hook, on(value) { return value; } };
    let reflected;
    const reflect = { execute(value) { reflected = value; } };
    const testingContainer = {
        ...mixedContainer, vars: vars({}), qs: key => ({
            "#tabs": resultTabs, "#bar": { set() {} }, "#q": { setPlaceholder() {} },
            "#reflect": reflect, "#refresh": refresh
        })[key]
    };
    const testingView = sourceDocument.testing.view;
    initializeTestingView(testingView, testingContainer);
    assert.equal(reflected[0], testingTables, "a late-loading Testing view reflects the latest tables");
    assert.equal(refresh.on({})[0], testingTables, "refresh uses the two dedicated tables");
    const total = {
        vars: vars({ totalTab: true }), override: hook, setGroupIndex(value) { this.group = value; },
        setVisible(value) { this.visible = value; }, hide() { this.setVisible(false); }
    };
    resultTabs.insertControl(total);
    total.setVisible(true);
    assert.equal(total.visible, false, "opening the filter bar cannot show the aggregate tab");
    assert.equal(total.group, -1, "keyboard navigation skips the aggregate tab");
    assert.equal(typeof lookupCallback, "function", "the active source view registers for its late codelist");
    lookupReady = true;
    lookupCallback();
    await flush();
    assert.equal(sourceDocument.views.length, 2, "a late codelist rebuilds Data despite unchanged XML and result files");
    assert.notEqual(sourceDocument.testing.view.vars("sel")[0], testingTables,
        "the shared Toetsing projection is refreshed too");

    sourceDocument.testing.tab.selected = true;
    brondocument.getControls = () => [];
    await enhance(sourceDocument.root);
    assert.equal(sourceDocument.testing.tab.visible, false, "removing results hides Toetsing");
    assert.equal(sourceDocument.testing.dataTab.selected, true, "select Data if the active Testing tab disappears");
    assert.equal(initial.view, native);
    assert.deepEqual(errors.slice(1), []);
    console.log("BoToVa additional Data tabs: standalone results, closed inputs, native tabs and preset visibility passed");
}
lifecycle().catch(error=>{console.error(error);process.exitCode=1;});
if(process.env.BOTOVA_BROWSER_FIXTURE) {
    fs.writeFileSync(process.env.BOTOVA_BROWSER_FIXTURE, JSON.stringify({
        view, metadata: report.rows.map(row => ({ row: {
            conclusions: row.conclusions.map(conclusion => ({ judgment: testing.toetsoordeelOfConclusion(conclusion) })),
            calculatedAnalyses: row.calculatedAnalyses, sample: row.sample
        }, parameterId: reportModule.analysisValues(row.sourceAnalysis || row.calculatedAnalyses[0], String).parameterId }))
    }));
}
