"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
let DocumentModel;
vm.runInNewContext(fs.readFileSync(path.join(root, "src/DocumentModel.js"), "utf8"), {
    WeakSet: WeakSet,
    js: { get(name, object) { return name.split(".").reduce((value, key) => value && value[key], object); } },
    define(factory) {
        DocumentModel = factory(() => ({ createGeometryCache() { return {}; }, arrX(value) {
            return value === undefined || value === null ? [] : Array.isArray(value) ? value : [value];
        } }));
    }
});

const id = number => String(number).repeat(8) + "-" + String(number).repeat(4) + "-" +
    String(number).repeat(4) + "-" + String(number).repeat(4) + "-" + String(number).repeat(12);
const guid = { boreA: id(1), boreB: id(2), layer: id(3), filter: id(4),
    characteristic: id(5), detail: id(6), analysis: id(7), result: id(8), missing: id(9) };
const object = value => ({ "@_gml:id": "_" + value });
const boreA = object(guid.boreA);
const boreB = object(guid.boreB);
const layer = object(guid.layer);
const filter = object(guid.filter);
const characteristicDetail = object(guid.detail);
const characteristic = Object.assign(object(guid.characteristic), { detail: characteristicDetail });
const resultElement = object(guid.result);
const analysis = Object.assign(object(guid.analysis), { result: resultElement });
const xml = { features: [boreA, boreB, layer, filter, characteristic, analysis] };
const model = DocumentModel.create({ xml: xml });
const index = model.indexByGmlId();
assert.strictEqual(index[guid.layer].element, layer,
    "gml:id must point to the specific parsed Layer element");
assert.strictEqual(index[guid.result].element, resultElement,
    "a nested result keeps its own parsed element");
assert.strictEqual(index[guid.result].ancestors[0], analysis,
    "a nested result retains its owning Analysis");
assert.strictEqual(model.indexByGmlId(), index, "the gml:id index is cached");

const profileA = { borehole: boreA, related: new Set([boreA, layer, filter]) };
const profileB = { borehole: boreB, related: new Set([boreB]) };
const objectIndex = Object.create(null);
[boreA, boreB, layer, filter, characteristic, analysis].forEach(item => {
    objectIndex[item["@_gml:id"]] = item;
});
const context = {
    model: model,
    objectIndex: objectIndex,
    objects: {
        boreholes: [boreA, boreB], layers: [layer], filters: [filter],
        finishings: [], samples: [], characteristics: [characteristic], analyses: [analysis]
    }
};
const state = { context: context, profiles: [profileA, profileB] };
let materialized = 0;
const start = source.indexOf("function sikbProfileIndicesForGuid(");
const end = source.indexOf("function focusSikbProfileCard(", start);
assert(start !== -1 && end > start);
const navigation = new Function("cachedIdKeysOf", "sikbAnalysisSourceTargets",
    "resolveCharacteristicTargets", "featureOfInterestTargetsOf", "resolveSampleBoreholes",
    "uniqueObjects", "SikbProfiles",
    "sikbGuidOf", "sikbPreviewGridOf", "materializeSikbProfileBookmark",
    "attachSikbProfileZoom", "sikbPreviewContentNodeOf", "focusSikbProfileCard",
    "SIKB_NAVIGATION_MATERIALIZE_LIMIT",
    source.slice(start, end) + "; return { indices: sikbProfileIndicesForGuid, focus: focusSikbRelatedProfiles };"
)(
    (unused, item) => item["@_gml:id"] ? [item["@_gml:id"]] : [],
    () => [boreA, boreB],
    () => [layer, boreB],
    () => [],
    () => [],
    values => Array.from(new Set(values)),
    { relatedProfileTargets(profile) { return profile.related; },
        resolveRelationTargets(value) { return value === layer || value === filter ? [boreA] : []; } },
    value => (String(value).match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i) || [""])[0].toLowerCase(),
    preview => preview.grid,
    () => { materialized++; return true; },
    () => {},
    preview => preview.content,
    () => { throw Error("modern navigation must use the relation selector"); },
    8
);
assert.deepStrictEqual(navigation.indices(state, guid.boreA), [0],
    "a borehole selects its parent profile");
assert.deepStrictEqual(navigation.indices(state, guid.layer), [0],
    "a Layer selects its parent borehole profile");
profileA.related = new Set([boreA]);
state.profileRelationCache = null;
assert.deepStrictEqual(navigation.indices(state, guid.layer), [0],
    "a Layer's own relatedSamplingFeature finds its parent even before intervals hydrate");
profileA.related = new Set([boreA, layer, filter]);
state.profileRelationCache = null;
assert.deepStrictEqual(navigation.indices(state, guid.filter), [0],
    "a Filter selects its parent borehole profile");
assert.deepStrictEqual(navigation.indices(state, guid.detail), [0, 1],
    "a nested Characteristic detail follows every proven target profile");
profileA.related = new Set([boreA, object(guid.layer)]);
state.profileRelationCache = null;
assert.deepStrictEqual(navigation.indices(state, guid.detail), [0, 1],
    "a cloned parsed Layer still matches its SVG profile through gml:id");
profileA.related = new Set([boreA, layer, filter]);
state.profileRelationCache = null;
assert.deepStrictEqual(navigation.indices(state, guid.result), [0, 1],
    "a nested Analysis result follows every proven target profile");
assert.deepStrictEqual(navigation.indices(state, guid.missing), [],
    "a missing relation must not select an arbitrary profile");

const selected = new Set();
const focused = [];
const fragments = [new Set(), new Set()];
const fragmentNodes = fragments.map(classes => ({ classList: {
    add(name) { classes.add(name); },
    remove(name) { classes.delete(name); }
} }));
const card = index => ({
    getAttribute(name) { return name === "data-index" ? String(index) : null; },
    querySelectorAll(selector) {
        if(index !== 0) return [];
        if(selector === ".sikb-source-fragment-selected") return fragmentNodes.filter((node, position) =>
            fragments[position].has("sikb-source-fragment-selected"));
        return selector === "[data-sikb-gml-id='" + guid.layer + "']" ? fragmentNodes : [];
    },
    classList: { toggle(name, value) {
        if(name === "selected") value ? selected.add(index) : selected.delete(index);
    }, contains(name) { return name === "selected" && selected.has(index); } }
});
const cards = [card(0), card(1)];
const classes = new Set();
const grid = {
    classList: { toggle(name, value) { value ? classes.add(name) : classes.delete(name); } },
    querySelector() { return null; },
    querySelectorAll() { return cards; }
};
const preview = { grid: grid, content: { _sikbProfileZoom: { focusProfile(value, followSource) {
    assert.strictEqual(followSource, true, "source navigation must pan the parent card into view");
    focused.push(value);
} } },
    vars() { return state; } };
const vars = { "sikb.profile.dimUnrelated": true };
const sourceForm = {
    qs(name) { return name === "#preview" ? preview : null; },
    vars(name, value) {
        const key = Array.isArray(name) ? name[0] : name;
        if(arguments.length === 2) vars[key] = value;
        return vars[key];
    }
};
assert.strictEqual(navigation.focus(sourceForm, guid.layer), true);
assert.deepStrictEqual(Array.from(selected), [0], "the Layer keeps its parent card blue");
assert(fragments.every(classes => classes.has("sikb-source-fragment-selected")),
    "the specific Layer shape and its description are highlighted inside the parent card");
assert.strictEqual(focused[0], cards[0], "the parent profile remains visible");
assert(classes.has("dim-unrelated"), "the optional dim setting applies only after selection");
assert.strictEqual(navigation.focus(sourceForm, guid.detail), true);
assert(fragments.every(classes => classes.has("sikb-source-fragment-selected")),
    "a nested Characteristic delegates its highlight to the related Layer");
assert.strictEqual(navigation.focus(sourceForm, guid.analysis), true);
assert.deepStrictEqual(Array.from(selected), [0, 1], "an Analysis keeps both parent cards blue");
assert.strictEqual(navigation.focus(sourceForm, guid.missing), false);
assert.deepStrictEqual(Array.from(selected), [], "an unresolved GUID clears stale selection");
assert(fragments.every(classes => !classes.has("sikb-source-fragment-selected")),
    "an unresolved GUID clears the old fragment highlight");
assert(!classes.has("dim-unrelated"), "an unresolved GUID does not dim all profiles");
state.profiles = Array.from({ length: 20 }, () => profileA);
state.profileRelationCache = null;
grid.querySelector = () => ({});
assert.strictEqual(navigation.focus(sourceForm, guid.analysis), true);
assert.strictEqual(materialized, 8,
    "a relation to many profiles materializes only a bounded first group");
assert.strictEqual(vars["sikb.profile.selectedIndices"].length, 20,
    "the remaining related profiles keep their selection identity as lazy bookmarks");

const dimStart = source.indexOf("function setSikbDimUnrelated(");
const dimEnd = source.indexOf("function setSikbProfileLayout(", dimStart);
const setDim = new Function("syncSikbProfileLayoutOptions", "sikbPreviewGridOf",
    source.slice(dimStart, dimEnd) + "; return setSikbDimUnrelated;")(() => {}, () => grid);
assert.strictEqual(vars["sikb.profile.dimUnrelated"], true);
setDim(sourceForm, false);
assert(!classes.has("dim-unrelated"), "the optional dim setting can be turned off");
setDim(sourceForm, true);
assert(classes.has("dim-unrelated"), "the optional dim setting can be turned on");

const messageStart = source.indexOf("function sikbValidationMessageHtml(");
const messageEnd = source.indexOf("function materializeSikbProfileBookmark", messageStart);
const renderMessage = new Function("sikbValidationMessageText", source.slice(messageStart, messageEnd) +
    "; return sikbValidationMessageHtml;")(value => value);
assert.match(renderMessage("Error · XSD: <ongeldig> " + guid.layer),
    /^<span class='sikb-validation-severity error'>Error<\/span> · XSD: &lt;ongeldig&gt; /);
assert.match(renderMessage("Warning · Controle: " + guid.filter),
    /^<span class='sikb-validation-severity warning'>Warning<\/span> · Controle: /);
assert.match(renderMessage("Warning · Controle: " + guid.filter),
    new RegExp("data-search='" + guid.filter + "'"), "the GUID link remains clickable");

{
    const start = source.indexOf("function enhanceSikbValidationData(");
    const end = source.indexOf("function sikbValidationMessageText(", start);
    const messagePrototype = vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,
        "../../../cavalion.org/cavalion-blocks/src/prototypes/Column.message.js"), "utf8"));
    assert.strictEqual(messagePrototype[0], "Column");
    const MessageColumn = {
        apply(root, component, node, applied, fixUps) {
            assert.strictEqual(root, component);
            assert.strictEqual(node, null);
            assert.deepStrictEqual(applied, []);
            assert.deepStrictEqual(fixUps, []);
            Object.entries(messagePrototype[1]).forEach(([name, value]) => {
                component["set" + name[0].toUpperCase() + name.slice(1)](value);
            });
        }
    };
    const enhance = new Function("sikbSummaryLocalName", "textOf", "document", "MessageColumn",
        source.slice(start, end) + "; return enhanceSikbValidationData;")(
        name => String(name).split(":").pop().toLowerCase(),
        value => value && typeof value === "object" ? String(value["#text"] || "") : String(value || ""),
        { createElement() { return {}; } }, MessageColumn
    );
    let columnInitCalls = 0;
    let renderCalls = 0;
    let inheritedCalls = 0;
    const vars = { "autoColumns.onColumnInit": function() {
        assert.strictEqual(this, list);
        columnInitCalls++;
    } };
    const columns = [];
    const column = attribute => ({
        getAttribute() { return attribute; },
        getIndex() { return columns.indexOf(this); },
        setIndex(index) {
            columns.splice(columns.indexOf(this), 1);
            columns.splice(index, 0, this);
        },
        setRowHeight(value) { this.height = value; },
        setOnRenderCell(value) { this.renderer = value; },
        setAutoWidth(value) { this.auto = value; },
        setWidth(value) { this.width = value; },
        autoWidth(label) { this.measured = label; }
    });
    columns.push(column("a:GroupName"), column("a:Message"), column("a:MessageType"));
    const list = {
        vars(name, value) {
            if(arguments.length === 2) vars[name] = value;
            return vars[Array.isArray(name) ? name[0] : name];
        },
        getColumns() { return columns; },
        chain(name, handler) {
            assert.strictEqual(this[name], undefined, "do not install duplicate handlers");
            this[name] = handler;
        },
        inherited() { inheritedCalls++; return "default"; },
        render_() { renderCalls++; }
    };
    const root = {
        vars() { return { type: "sikb/validatieresultaat/1.0" }; },
        qs() { return { qs() { return list; } }; }
    };
    enhance(root);
    enhance(root);
    assert.strictEqual(columns[0].getAttribute(), "a:MessageType");
    assert.strictEqual(renderCalls, 1, "repeated activation is idempotent");
    const messageColumn = columns.find(column => column.getAttribute() === "a:Message");
    assert.strictEqual(messageColumn.width, 720);
    assert.strictEqual(messageColumn.height, 69, "the Message column requests three 23px rows");
    assert.strictEqual(messageColumn.auto, false, "content must wrap within the wider column");
    const messageCell = {
        ownerDocument: { createElement() { return { style: {} }; } },
        appendChild(node) { this.content = node; }
    };
    const fullMessage = "<melding> ".repeat(200) + "Einde";
    assert.strictEqual(messageColumn.renderer(messageCell, fullMessage.slice(0, 1024),
        messageColumn, 0, null, { "#text": fullMessage }), false);
    assert.strictEqual(messageCell.content.textContent, fullMessage,
        "scrolling must retain the original text beyond the generic 1024-character limit");
    assert.strictEqual(messageCell.content.className, "Column-message-content");
    assert.strictEqual(messageCell.content.tabIndex, 0, "the scrollable text is keyboard accessible");
    const cell = { appendChild(node) { this.pill = node; } };
    for(const severity of ["Error", "Warning"]) {
        assert.strictEqual(list.onColumnRenderCell(cell, "formatted", columns[0], 0, null,
            { "#text": severity }), false);
        assert.strictEqual(cell.pill.className, "sikb-validation-severity " + severity.toLowerCase());
        assert.strictEqual(cell.pill.textContent, severity);
        assert.strictEqual(cell.title, severity);
    }
    assert.strictEqual(list.onColumnRenderCell(cell, "Info", columns[0]), "default");
    assert.strictEqual(list.onColumnRenderCell(cell, "Error", columns[1]), "default");
    assert.strictEqual(inheritedCalls, 2, "other values and columns keep default rendering");
    const rebuiltColumn = column("MessageType");
    columns.push(rebuiltColumn);
    vars["autoColumns.onColumnInit"].call(list, rebuiltColumn);
    assert.strictEqual(columns[0], rebuiltColumn, "rebuilt columns also put MessageType first");
    assert.strictEqual(columnInitCalls, 1, "preserve the existing column initializer");
    const rebuiltMessage = column("other:Message");
    columns.push(rebuiltMessage);
    vars["autoColumns.onColumnInit"].call(list, rebuiltMessage);
    assert.strictEqual(rebuiltMessage.width, 720, "rebuilt Message columns also wrap at 720px");
    assert.strictEqual(rebuiltMessage.auto, false);
    assert.strictEqual(rebuiltMessage.height, 69);
    assert.strictEqual(rebuiltMessage.renderer, messageColumn.renderer);
    let ready;
    enhance({
        vars: root.vars,
        qs() { return { qs() { return null; }, once(event, callback) {
            assert.strictEqual(event, "container-ready");
            ready = callback;
        } }; }
    });
    assert.strictEqual(typeof ready, "function", "support deferred Alphaview loading");
    ready({ qs() { return list; } });
    assert.strictEqual(renderCalls, 1);
    enhance({ vars() { return { type: "sikb/14.9.0" }; }, qs() {
        throw Error("ordinary SIKB data must keep its existing presentation");
    } });
}

console.log("SIKB validation navigation tests passed");
