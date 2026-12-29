"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const modeStart = source.indexOf("function sikbUnrelatedProfileMode(");
const modeEnd = source.indexOf("function syncSikbProfileLayoutOptions(", modeStart);
const modes = new Function(source.slice(modeStart, modeEnd) +
    "; return { get: sikbUnrelatedProfileMode, apply: applySikbUnrelatedProfileMode }; ")();
const validationCss = fs.readFileSync(path.join(root, "src/vcl-comps/Tabs$/Document.sikb.css.js"), "utf8");
assert.match(validationCss, /sikb-validation-data \.\{ListRow\}\.selected\.selected\.selected \.Column-message-content\": \"color:white;/);
assert.match(validationCss, /sikb-validation-data \.\{ListRow\}\.selected\.selected\.selected \.Column-message-content \*\": \"color:inherit;/);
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
    "SIKB_NAVIGATION_MATERIALIZE_LIMIT", "applySikbUnrelatedProfileMode",
    source.slice(start, end) + "; return { indices: sikbProfileIndicesForGuid, focus: focusSikbRelatedProfiles };"
)(
    (unused, item) => item["@_gml:id"] ? [item["@_gml:id"]] : [],
    () => [boreA, boreB],
    () => [layer, boreB],
    () => [],
    () => [],
    values => Array.from(new Set(values)),
    { sampleProfileTargets(value) { return [value]; },
        relatedProfileTargets(profile) { return profile.related; },
        resolveRelationTargets(value) { return value === layer || value === filter ? [boreA] : []; } },
    value => (String(value).match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i) || [""])[0].toLowerCase(),
    preview => preview.grid,
    () => { materialized++; return true; },
    () => {},
    preview => preview.content,
    () => { throw Error("modern navigation must use the relation selector"); },
    8, modes.apply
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

state.profiles = [profileA, profileB];
state.profileRelationCache = null;
grid.querySelector = () => null;
const dimStart = source.indexOf("function setSikbUnrelatedProfileMode(");
const dimEnd = source.indexOf("function setSikbProfileLayout(", dimStart);
let reflows = 0;
let restored = 0;
const setMode = new Function("sikbUnrelatedProfileMode", "syncSikbProfileLayoutOptions", "sikbPreviewGridOf",
    "applySikbUnrelatedProfileMode", "updateSikbProfileGridColumns", "attachSikbProfileZoom", "restoreSikbCurrentProfile",
    source.slice(dimStart, dimEnd) + "; return setSikbUnrelatedProfileMode;")(
    modes.get, () => {}, () => grid, modes.apply, () => { reflows++; }, () => {}, () => { restored++; });
assert.strictEqual(modes.get(sourceForm), "dim", "the previous dim choice remains the initial mode");
setMode(sourceForm, "none");
assert(!classes.has("dim-unrelated") && !classes.has("hide-unrelated"), "the bullet removes both effects");
setMode(sourceForm, "dim");
assert(classes.has("dim-unrelated") && !classes.has("hide-unrelated"), "dim only makes unrelated cards lighter");
setMode(sourceForm, "hide");
assert(classes.has("hide-unrelated") && !classes.has("dim-unrelated"), "hide replaces the dim effect");
navigation.focus(sourceForm, guid.boreB);
assert.deepStrictEqual(Array.from(selected), [1], "a cursor move changes the visible target while hide remains active");
assert(classes.has("hide-unrelated"));
navigation.focus(sourceForm, guid.missing);
assert(!classes.has("hide-unrelated") && !classes.has("dim-unrelated"), "no proven target leaves all profiles visible");
navigation.focus(sourceForm, guid.layer);
assert(classes.has("hide-unrelated"), "a later proven target restores the chosen hide mode");
setMode(sourceForm, "none");
assert(!classes.has("dim-unrelated") && !classes.has("hide-unrelated"));
assert.strictEqual(reflows, 2, "entering and leaving hide updates the profile layout");
assert.strictEqual(restored, 2, "the current profile is restored after either reflow");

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

async function testValidationData() {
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
        "sikbValidationMessageHtml", "installSikbValidationSourceLinks",
        source.slice(start, end) + "; return enhanceSikbValidationData;")(
        name => String(name).split(":").pop().toLowerCase(),
        value => value && typeof value === "object" ? String(value["#text"] || "") : String(value || ""),
        { createElement() { return {}; } }, MessageColumn, renderMessage,
        (root, container) => { container.linksInstalled = (container.linksInstalled || 0) + 1; }
    );
    let columnInitCalls = 0;
    let renderCalls = 0;
    let inheritedCalls = 0;
    const vars = { "autoColumns.onColumnInit": function() {
        assert.strictEqual(this, list);
        columnInitCalls++;
    } };
    const columns = [];
    const column = (attribute, collection = columns) => ({
        state: {},
        vars(name, value) {
            const key = Array.isArray(name) ? name[0] : name;
            if(arguments.length === 2) this.state[key] = value;
            return this.state[key];
        },
        chain(name, handler) {
            assert.strictEqual(name, "onRenderCell");
            const inherited = this.renderer;
            this.renderer = (...args) => {
                this.inherited = passed => inherited.apply(this, passed);
                return handler.apply(this, args);
            };
        },
        getAttribute() { return attribute; },
        getIndex() { return collection.indexOf(this); },
        setIndex(index) {
            collection.splice(collection.indexOf(this), 1);
            collection.splice(index, 0, this);
        },
        getClassNameCells() { return this.cellClasses || "existing-class"; },
        setClassNameCells(value) { this.cellClasses = value; },
        setRowHeight(value) { this.height = value; },
        setOnRenderCell(value) { this.renderer = value; },
        setAutoWidth(value) { this.auto = value; },
        setWidth(value) { this.width = value; },
        autoWidth(label) { this.measured = label; }
    });
    columns.push(column("a:GroupName"), column("a:Message"), column("a:MessageType"));
    const list = {
        getOwner() { return container; },
        addClass(name) { assert.strictEqual(name, "sikb-validation-data"); },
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
    const containerState = {};
    const container = {
        vars(name, value) {
            const key = Array.isArray(name) ? name[0] : name;
            if(arguments.length === 2) containerState[key] = value;
            return containerState[key];
        },
        override(name, handler) {
            assert.strictEqual(name, "insertComponent");
            this[name] = handler;
        },
        inherited() {},
        qsa() { return [list]; }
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
    assert.strictEqual(messageColumn.cellClasses, "existing-class details",
        "an explicitly sized Message bypasses Alphaview's generic max-width without dropping classes");
    assert.strictEqual(messageColumn.height, 69, "the Message column requests three 23px rows");
    assert.strictEqual(messageColumn.auto, false, "content must wrap within the wider column");
    const messageCell = {
        ownerDocument: { createElement() { return { style: {} }; } },
        appendChild(node) { this.content = node; },
        querySelector() { return this.content; }
    };
    const fullMessage = "<melding> ".repeat(200) + "Einde _" + guid.layer + " (regel 681, positie 7)";
    assert.strictEqual(messageColumn.renderer(messageCell, fullMessage.slice(0, 1024),
        messageColumn, 0, null, { "#text": fullMessage }), false);
    assert.strictEqual(messageCell.content.textContent, fullMessage,
        "scrolling must retain the original text beyond the generic 1024-character limit");
    assert.strictEqual(messageCell.content.innerHTML, renderMessage(fullMessage),
        "Data and Weergave share safe formatting, GUID and source-position links, without truncation");
    assert(!messageCell.content.innerHTML.includes("<melding>"), "message HTML stays escaped");
    assert.strictEqual(container.linksInstalled, 1, "Data installs its own delegated source handler once");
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
    assert.strictEqual(rebuiltMessage.cellClasses, "existing-class details");
    assert.strictEqual(typeof rebuiltMessage.renderer, "function");
    vars["autoColumns.onColumnInit"].call(list, rebuiltMessage);
    assert.strictEqual(rebuiltMessage.state["sikb.validation.messageEnhanced"], true);
    const freshVars = {};
    const freshColumns = [];
    freshColumns.push(column("Message", freshColumns), column("MessageType", freshColumns));
    const freshList = Object.assign({}, list, {
        _owner: container,
        onColumnRenderCell: undefined,
        vars(name, value) {
            const key = Array.isArray(name) ? name[0] : name;
            if(arguments.length === 2) freshVars[key] = value;
            // Real VCL vars fall back to the owner: its marker must not hide a new list.
            return freshVars[key] === undefined ? container.vars(name) : freshVars[key];
        },
        getColumns() { return freshColumns; }
    });
    container.insertComponent(freshList);
    await Promise.resolve();
    assert.strictEqual(freshColumns[0].getAttribute(), "MessageType");
    assert.strictEqual(typeof freshColumns[1].renderer, "function",
        "drilling into Messages configures the new list too");
    assert.strictEqual(container.linksInstalled, 1, "new lists reuse the container click handler");
    let ready;
    enhance({
        vars: root.vars,
        qs() { return { qs() { return null; }, once(event, callback) {
            assert.strictEqual(event, "container-ready");
            ready = callback;
        } }; }
    });
    assert.strictEqual(typeof ready, "function", "support deferred Alphaview loading");
    ready(container);
    assert.strictEqual(renderCalls, 2);
    enhance({ vars() { return { type: "sikb/14.9.0" }; }, qs() {
        throw Error("ordinary SIKB data must keep its existing presentation");
    } });
}

async function testNestedValidationSource() {
    const helperStart = source.indexOf("function documentRootForNode(");
    const helperEnd = source.indexOf("function parsedSikbDocumentsFor(", helperStart);
    const start = source.indexOf("async function nestedSikbValidationSource(");
    const end = source.indexOf("function installSikbValidationSourceLinks(", start);
    assert(helperStart !== -1 && helperEnd > helperStart && start !== -1 && end > start);
    const calls = [];
    const open = new Function("nodeForComponent", "isSikbResult", "documentMapInfoFor",
        "isSikbTestingResult", "focusSikbProfileSource", "window",
        source.slice(helperStart, helperEnd) + source.slice(start, end) +
        "; return openSikbValidationSource;")(
        root => root.node,
        result => !!result && String(result.type).startsWith("sikb/"),
        () => ({}), result => result.type === "sikb/toetsingsresultaat",
        (form, guid) => calls.push(["profile", form, guid]),
        { setTimeout(callback) { callback(); } }
    );
    const values = object => ({ vars(name) {
        return object[Array.isArray(name) ? name[0] : name];
    } });
    const editor = {
        find(value, options) { calls.push(["find", value, options.regExp]); },
        execCommand(value) { calls.push(["command", value]); },
        gotoLine(line, column) { calls.push(["line", line, column]); },
        focus() { calls.push(["focus"]); }
    };
    const ace = { show() { calls.push(["show"]); }, getEditor() { return editor; } };
    const toggle = { getState() { return false; }, execute() { calls.push(["toggle"]); } };
    const formValues = {};
    const form = {
        vars(name, value) {
            const key = Array.isArray(name) ? name[0] : name;
            if(arguments.length === 2) formValues[key] = value;
            return formValues[key];
        },
        qs(selector) { return selector === "#ace" ? ace : toggle; }
    };
    let loaded = 0;
    let parse;
    formValues["parser-document-ready"] = new Promise(resolve => { parse = resolve; });
    const control = {
        _form: null,
        forceLoad() { loaded++; this._form = form; },
        getForm() { return this._form; }
    };
    const folder = Object.assign(values({}), {
        setExpanded(value) { calls.push(["expand", value]); },
        getParent() { return null; }
    });
    const parent = Object.assign(values({ control }), {
        _parent: folder,
        getParent() { return folder; },
        makeVisible() { calls.push(["visible"]); },
        getTree() { return { setSelection(nodes) { calls.push(["select", nodes[0]]); } }; }
    });
    const testing = Object.assign(values({ control: { _form: values({
        "parser-document-result": { type: "sikb/toetsingsresultaat" }
    }) } }), { getParent() { return parent; } });
    const log = Object.assign(values({ control: { _form: values({
        "parser-document-result": { type: "sikb/log-toetsingsresultaat" }
    }) } }), { getParent() { return testing; } });
    const wrapper = Object.assign(values({ control: { _form: values({
        "parser-document-result": { type: "sikb/validatieresultaat/1.0" }
    }) } }), { getParent() { return log; } });
    const root = Object.assign(values({}), {
        node: { getParent() { return wrapper; } },
        print() { throw Error("unexpected source error"); },
        app() { throw Error("must not search unrelated open documents"); }
    });
    const pending = open(root, 0, 0, guid.analysis);
    // Traverse the intermediate validation/log nodes and start loading the original.
    for(let attempt = 0; !loaded && attempt < 10; attempt++) await Promise.resolve();
    assert.strictEqual(loaded, 1, "an unopened containing document is loaded on demand");
    assert.deepStrictEqual(calls, [], "selection and Ace navigation wait for parsing");
    formValues["parser-document-result"] = { type: "sikb/14.9.0" };
    parse();
    assert.strictEqual(await pending, true);
    assert(calls.some(call => call[0] === "select" && call[1] === parent),
        "the original SIKB document is selected instead of its nested validation/log files");
    assert(calls.some(call => call[0] === "find" && call[1] === guid.analysis));
    assert(calls.some(call => call[0] === "profile" && call[1] === form && call[2] === guid.analysis),
        "imported validation links also focus the related source profile");

    calls.length = 0;
    assert.strictEqual(await open(root, 681, 7, null), true);
    assert(calls.some(call => call[0] === "line" && call[1] === 681 && call[2] === 6),
        "nested source-position links use the same line/column navigation");
    assert.strictEqual(loaded, 1, "the already parsed parent is reused");

    calls.length = 0;
    const explicit = Object.assign(values({ "sikb.validation.sourceForm": form }), {
        node: { getParent() { throw Error("explicit source binding takes precedence"); } }
    });
    assert.strictEqual(open(explicit, 9, 3, null), true);
    assert(calls.some(call => call[0] === "line" && call[1] === 9 && call[2] === 2));

    calls.length = 0;
    const embedded = Object.assign(values({ "document.validationSource": { node: parent, form } }), {
        node: { getParent() { throw Error("embedded source binding takes precedence"); } }
    });
    assert.strictEqual(open(embedded, 27, 4, null), true);
    assert(calls.some(call => call[0] === "select" && call[1] === parent));
    assert(calls.some(call => call[0] === "line" && call[1] === 27 && call[2] === 3),
        "links in an embedded result navigate to that result's original document");

    calls.length = 0;
    const unrelated = Object.assign(values({ control: { _form: values({
        "parser-document-result": { type: "xml" }
    }) } }), { getParent() { return folder; } });
    root.node = { getParent() { return unrelated; } };
    assert.strictEqual(await open(root, 0, 0, guid.analysis), false,
        "a standalone result has no inferred source outside its own ancestor chain");
    assert.deepStrictEqual(calls, []);

    const errors = [];
    root.node = { getParent() { return Object.assign(values({ control: {
        forceLoad() { return Promise.reject(Error("load failed")); }
    } }), { getParent() { return null; } }); } };
    root.print = (message, error) => errors.push(error.message);
    root.app = () => ({ toast(options) { errors.push(options.content); } });
    assert.strictEqual(await open(root, 0, 0, guid.analysis), false);
    assert.deepStrictEqual(errors, ["load failed", "Het bovenliggende SIKB-document kon niet worden geopend."]);
}

Promise.all([testValidationData(), testNestedValidationSource()]).then(() =>
    console.log("SIKB validation navigation tests passed")).catch(error => {
    console.error(error);
    process.exitCode = 1;
});
