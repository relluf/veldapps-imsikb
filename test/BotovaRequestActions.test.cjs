"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { loadAmd } = require(path.resolve(__dirname, "../../veldapps-bxv-parser/test/amd"));

const source = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const resultScanner = loadAmd(path.resolve(__dirname, "../src/botova/stream-result.js"), {
    "veldapps-xml/index": { parse() { throw new Error("Full XML parse is not needed for status"); } }
});
const start = source.indexOf("let botovaResultSequence = 0;");
const end = source.indexOf("function parseBotovaToetsingen", start);
assert.ok(start >= 0 && end > start);
const menu = source.slice(source.indexOf('("popup-toetsen-sikb")'), source.indexOf('("popup-validate-sikb")'));
assert.match(menu, /toetsen-aangepast-sikb[\s\S]*botova-technical-separator[\s\S]*botova-technical-input[\s\S]*prepare-botova-sikb/);
assert.match(source, /\("prepare-botova-sikb"\), \{\s*content: "BoToVa-heen\.xml\.\.\."/);
const sourceNameStart = source.indexOf("function botovaSourceDocumentName(");
const sourceNameEnd = source.indexOf("function botovaTestingProgressToast(", sourceNameStart);
const sourceNameOf = new Function(source.slice(sourceNameStart, sourceNameEnd) +
    "; return botovaSourceDocumentName;")();
assert.equal(sourceNameOf({ getVar() { return {
    getForm: () => null,
    getFormParamsValue: () => ({ instance: { naam: "Hersteld SIKB.xml" } }),
    forceLoad() { throw new Error("Reading the toast name must not load the source"); }
}; } }, "BoToVa-heen.xml"), "Hersteld SIKB.xml",
    "restored sources expose their original filename before their form is loaded");
assert.equal(sourceNameOf(null, "BoToVa-heen.xml"), "BoToVa-heen.xml");
const normalizeCode = source.slice(source.indexOf("function normalizeBotovaResultNode("),
    source.indexOf("function prepareBotovaSikb("));
const normalizeResultNode = new Function(normalizeCode + "; return normalizeBotovaResultNode;")();
for(const parentOpen of [false, true]) {
    for(const kind of ["result", "log", "error"]) {
        const leaf = { kind, parentOpen, expanded: true, expandable: true, children: [], updates: 0,
            getControls() { return this.children; }, setExpanded(value) { this.expanded = value; },
            setExpandable(value) { this.expandable = value; }, update() { this.updates++; } };
        assert.equal(normalizeResultNode(leaf), leaf);
        assert.equal(leaf.expanded, true, kind + " leaf preserves an explicit expansion state");
        assert.equal(leaf.expandable, "auto", "actual children determine future expandability");
        assert.equal(leaf.updates, 1, "the rendered chevron is refreshed");
    }
}
const branch = { getControls: () => [{}], setExpanded() { throw Error("branch must retain its state"); } };
assert.equal(normalizeResultNode(branch), branch, "existing child nodes keep their expandability");

async function run() {
    const posts = [];
    const ensures = [];
    const opened = [];
    const resultNodes = [];
    const workspaceCaptures = [];
    const alerts = [];
    const toasts = [];
    const prints = [];
    const observable = object => {
        const listeners = new Set();
        return Object.assign(object, {
            listeners,
            on(name, handler) {
                const listener = { name, handler };
                listeners.add(listener);
                return listener;
            },
            un(listener) { listeners.delete(listener); },
            emit(name) {
                for(const listener of listeners) if(listener.name === name) listener.handler();
            }
        });
    };
    const tree = observable({
        selected: [],
        focused: null,
        getSelection() { return this.selected.slice(); },
        setSelection(nodes) {
            if(nodes.length === this.selected.length && nodes.every((item, index) => item === this.selected[index])) return;
            this.selected = nodes;
            this.focused = nodes[0] || null;
            this.emit("selectionchange");
        }
    });
    const busyControl = () => ({ enabled: true, getEnabled() { return this.enabled; }, setEnabled(value) { this.enabled = value; } });
    const node = (number, parent = null, resource = null) => ({
        testingControls: [busyControl(), busyControl()],
        number, parent, resource, classes: new Set(), dirty: false, formAvailable: true,
        workspaceToetsingen: [],
        vars(name, value) {
            const key = Array.isArray(name) ? name[0] : name;
            if(key === "resource") return this.resource;
            if(key === "botova.workspace.toetsingen") {
                if(arguments.length > 1) this.workspaceToetsingen = value;
                return this.workspaceToetsingen;
            }
            return undefined;
        },
        previewTab: { selected: false, setSelected(value) { this.selected = value; } },
        testingTab: { selected: false, visible: true,
            getVisible() { return this.visible; }, setSelected(value) { this.selected = value; } },
        detailLoading: { shown: 0, hidden: 0,
            show() { this.shown++; }, setTimeout() { this.hidden++; } },
        getParent() { return this.parent; },
        getTree() { return tree; },
        getVar() {
            this.form ||= observable({
                isShowing: () => tree.selected.includes(this),
                vars: key => key === "sikb.botova.dataRefreshPending" ? this.dataRefreshPending : undefined,
                qs: selector => ({
                    "#loading": this.detailLoading, "#tab-preview": this.previewTab,
                    "#tab-sikb-testing": this.testingTab,
                    "#ace": { getValue: () => this.resource.text, vars: () => this.dirty ? true : undefined }
                })[selector]
            });
            return { getForm: () => this.formAvailable ? this.form : null };
        },
        addClass(name) { this.classes.add(name); },
        removeClass(name) { this.classes.delete(name); },
        setExpandable(value) { this.expandable = value; }
    });
    const deferred = () => {
        let resolve, reject;
        const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
        return { promise, resolve, reject };
    };
    const flush = () => new Promise(resolve => setTimeout(resolve, 10));
    let hashCalls = 0;
    const hashText = text => {
        hashCalls++;
        return Promise.resolve("sha256:" +
            crypto.createHash("sha256").update(text).digest("hex"));
    };
    let sourceXml = "<original/>";
    let preparedXml = "<prepared/>";
    let failure = null;
    let activeResource = null;
    let activeName = "bron.xml";
    let activeNode = node(0, null, { name: "bron.xml" });
    let suppressNextOpen = false;
    let prepareCalls = 0;
    let ensureFailure = null;
    const queuedResponses = [];
    let heldNode = null;
    const normalizer = {
        prepare(xml) {
            prepareCalls++;
            assert.equal(xml, sourceXml);
            if(failure) throw failure;
            return {
                xml: preparedXml,
                stats: { removedOtherFeatures: 4, removedAnalyses: 2,
                    removedInvalidAnalyses: 1, removedDanglingReferences: 3,
                    addedLimitSymbols: 0, addedAlphanumericValues: 1 },
                omissions: [{ id: "_A", reason: "geen numerieke meetwaarde" }]
            };
        }
    };
    const session = { get(options) {
        posts.push(options);
        return queuedResponses.length ? queuedResponses.shift().promise :
            Promise.resolve("<!-> Toetsingsresultaat.xml\n<TestingConclusion><result>" +
                "<classifiedResult>urn:imsikb0101:toetsoordelen:id:57</classifiedResult>" +
                "</result></TestingConclusion>");
    } };
    const temporary = { resourceUri(id, hash) {
        return "veldoffice://onderzoek/document/" + id + "/BoToVa-heen-" +
            hash.slice(7) + ".zip/BoToVa-heen.xml";
    }, ensure(onderzoek, xml, hash, upload) {
        ensures.push({ onderzoek, xml, hash, upload });
        return ensureFailure ? Promise.reject(ensureFailure) : Promise.resolve(731);
    } };
    const format = (template, ...values) => template.replace(/%[ds]/g, () => String(values.shift()));
    const mapSelection = { context: () => null, entries: () => [], watch: () => () => {} };
    let mapWorkspaceState = { state: { documents: { opened: [] } } };
    const helpers = new Function("BotovaRequestXml", "BotovaTemporaryDocument",
        "DocumentContentReuse", "Session", "js", "req", "O", "documentNameFor",
        "uploadOnderzoekDocument", "sikbLocale", "isSikbTestingResult",
        "BotovaTesting", "BotovaStreamResult", "SikbSampleTestingRendering", "MapState",
        "setTimeout", "clearTimeout", "enhanceBotovaInputData", "BotovaMapSelection", "parsedSikbDocumentForNodeReady", "nodeForComponent",
        source.slice(start, end) + "; return { toetsBotovaSikb, openPreparedBotovaSikb, activateBotovaTestingPreview, escapeBotovaToastText, botovaTestingProgressToast, reorderBotovaRoundNodes, renderBotovaTestingOverview, openBotovaOverviewFile, botovaOverviewLinks, botovaRun, botovaRunFinished, botovaTestingRuns, updateBotovaOverviewElapsed };")(
        normalizer, temporary, { hashText }, session, { sf: format },
        name => name, value => {
            value.getTree = () => tree;
            value.getParent = () => value.parent;
            value.vars = () => ({ uri: value.uri });
            resultNodes.push(value);
            if(value.selected !== false) tree.setSelection([value]);
            if(heldNode) {
                const held = heldNode;
                heldNode = null;
                held.value = value;
                return held.promise;
            }
            return Promise.resolve(value);
        },
        () => activeName, () => { throw new Error("Upload is mocked by ensure"); },
        key => ({ "-botova-duration.less-than-second": "<1 s", "-botova-duration.second": "s",
            "-botova-duration.minute": "min", "-botova-duration.hour": "u",
            "-botova-duration.day": "d", "-botova-overview.map-remove-confirm": "Verwijder %s?" })[key] || key,
        value => value && value.isTestingResult === true,
        { nulToetsoordeelIdsOfToetsing: () => ["1", "2"] }, resultScanner,
        { renderBadgeItems: items => items.map(item => item.label).join(""),
            renderReportSvg: () => "<svg></svg>" },
        { load: () => Promise.resolve(mapWorkspaceState), scheduleCapture(value) { workspaceCaptures.push(value); } },
        (callback, delay) => {
            const timer = setTimeout(callback, delay);
            if(delay === 120000) timer.unref();
            return timer;
        }, clearTimeout, () => {}, mapSelection, async (input, options) => {
            assert.deepEqual(options, { loadingScope: "local" });
            input.formAvailable = true;
            return { root: input.getVar().getForm() };
        }, action => action.up("vcl/ui/Node"));
    const loading = { shown: 0, show() { this.shown++; }, setTimeout() {} };
    const app = {
        alert(message) { alerts.push(message); },
        toast(options) {
            const events = {};
            const elementNode = {};
            const toast = {
                options, contents: [options.content], removedAfter: null, events, elementNode,
                element: {
                    getNode() { return elementNode; },
                    on(name, handler) { events[name] = handler; }
                },
                update(content) { this.contents.push(content); },
                remove(delay) { this.removedAfter = delay; }
            };
            toasts.push(toast);
            return toast;
        }
    };
    const action = {
        app() { return app; },
        ud(selector) {
            if(selector === "#toetsen-sikb") return activeNode.testingControls[0];
            if(selector === "#popup-toetsen-sikb") return activeNode.testingControls[1];
            return selector === "#ace" ? {
                getValue() { return sourceXml; },
                vars() { return activeNode.dirty ? true : undefined; }
            } : loading;
        },
        up() { return activeNode; },
        vars(name) { return name[0] === "resource" ? activeResource : { id: 42 }; },
        print(...args) { prints.push(args); },
        bubble(name, args) {
            if(suppressNextOpen) {
                suppressNextOpen = false;
                return;
            }
            const openedNode = node(opened.length + 1, args.parent, args.params.resource);
            openedNode.formAvailable = args.lazyLoad !== true;
            opened.push({ name, args, node: openedNode });
            queueMicrotask(() => args.callback_node(openedNode));
        }
    };

    tree.setSelection([activeNode]);
    const firstView = deferred();
    activeNode.dataRefreshPending = firstView.promise;
    const firstRound = helpers.toetsBotovaSikb(action, [12, 13]);
    assert.equal(helpers.escapeBotovaToastText("<bron & 'test'>"),
        "&lt;bron &amp; &#39;test&#39;&gt;");
    const firstProgress = toasts[0];
    assert.match(firstProgress.options.content, /<b>Bezig met toetsen\.\.\.<\/b>/);
    assert.match(firstProgress.options.content, /bron\.xml \(0\/2 toetsen afgerond\)/);
    assert.match(firstProgress.options.content, /role='progressbar'[^>]*aria-valuemax='2' aria-valuenow='0'/);
    assert.match(firstProgress.options.content, /height:3px;[^>]*background:rgba\(0,0,0,0\.14\)/);
    assert.match(firstProgress.options.content, /width:0%;background:#3478d4/);
    assert.match(firstProgress.options.content,
        /T12 <small style='font-size:0\.8em'>\(0s\)<\/small>, T13 <small style='font-size:0\.8em'>\(0s\)<\/small>/);
    assert.equal(firstProgress.options.timeout, false, "progress toast stays until testing finishes");
    assert.equal(loading.shown, 0, "the source detail does not enter loading state");
    assert(!activeNode.classes.has("loading"), "the source node stays ready while preparing the input");
    assert.equal(prepareCalls, 0, "XML work waits until after the loading state");
    assert.equal(posts.length, 0, "document lookup precedes testing");
    await flush();
    assert.equal(activeNode.previewTab.selected, false, "starting does not switch to Profielen");
    assert.equal(activeNode.testingTab.selected, false, "completion waits for the projected testing tables");
    const updatedView = deferred();
    activeNode.dataRefreshPending = updatedView.promise;
    firstView.resolve();
    await flush();
    assert.equal(activeNode.testingTab.selected, false, "completion also waits for a newer pending result view");
    updatedView.resolve();
    await firstRound;
    assert.equal(opened.length, 1);
    const completedRuns = helpers.botovaTestingRuns.get(opened[0].node);
    assert.equal(completedRuns.length, 2);
    assert(completedRuns.every(run => Number.isFinite(run.startedAt) &&
        Number.isFinite(run.finishedAt) && run.finishedAt >= run.startedAt),
        "each request stores its actual start and completion for the expanded detail");

    assert.deepEqual(tree.selected, [activeNode],
        "starting from a source document keeps the original SIKB document selected");
    assert.equal(activeNode.previewTab.selected, false);
    assert.equal(activeNode.testingTab.selected, true, "completion selects Toetsing on the initiating source");
    assert.equal(tree.listeners.size, 0, "completion removes the navigation watcher");
    assert.equal(activeNode.form.listeners.size, 0);
    assert.equal(opened[0].args.params.tabToken, "tab-preview",
        "a new input requests its preview during form creation");
    assert.equal(opened[0].args.activate, false,
        "testing suppresses openform's unconditional tree centering");
    assert.equal(opened[0].args.lazyLoad, true, "background input form is not instantiated");
    assert.equal(opened[0].args.expandParent, false, "background input leaves the source node unchanged");
    assert.equal(opened[0].args.expandNode, false, "background input starts collapsed");
    assert.equal(opened[0].node.formAvailable, false, "testing and result creation work without an input form");
    opened[0].node.formAvailable = true;
    const body = {};
    const viewport = {
        parentElement: body, scrollHeight: 600, clientHeight: 200, clientTop: 0,
        getBoundingClientRect() { return { top: 100, bottom: 300 }; }
    };
    let rowBounds = { top: 150, bottom: 170 };
    const scrollCalls = [];
    const row = {
        parentElement: viewport, isConnected: true,
        getBoundingClientRect() { return rowBounds; },
        scrollIntoView(options) { scrollCalls.push(options); }
    };
    const previousWindow = global.window;
    const previousDocument = global.document;
    global.window = { getComputedStyle() { return { overflowY: "auto" }; } };
    global.document = { body };
    opened[0].node.getNode = name => name === "text" ? row : null;
    opened[0].node.update = callback => callback();
    try {
        helpers.activateBotovaTestingPreview(opened[0].node);
        assert.equal(scrollCalls.length, 0, "a visible input stays at its current tree position");
        rowBounds = { top: 350, bottom: 370 };
        helpers.activateBotovaTestingPreview(opened[0].node);
        assert.deepEqual(scrollCalls, [{
            behavior: "auto", block: "nearest", inline: "nearest", container: "nearest"
        }], "an offscreen input is revealed in the nearest tree scroller");
    } finally {
        delete opened[0].node.getNode;
        delete opened[0].node.update;
        global.window = previousWindow;
        global.document = previousDocument;
    }
    assert.equal(opened[0].node.detailLoading.shown, 0,
        "testing never opens the form-wide loading overlay");
    assert(!opened[0].node.classes.has("loading"),
        "the input node clears its progress indicator after testing");
    opened[0].node.addClass("loading");
    helpers.renderBotovaTestingOverview(opened[0].node);
    assert(!opened[0].node.classes.has("loading"),
        "a completed overview clears a loading class left by the document lifecycle");
    assert.equal(posts.length, 2);
    assert.ok(posts.every(post => post.url.includes("document=731") &&
        !post.url.includes("input=xml") && post.json === false));
    assert.equal(ensures[0].xml, preparedXml);
    assert.equal(ensures[0].onderzoek.id, 42);
    assert.equal(ensures[0].hash, await hashText(preparedXml));
    assert.match(opened[0].args.params.resource.uri,
        /^veldoffice:\/\/onderzoek\/document\/731\/BoToVa-heen-[0-9a-f]{64}\.zip\/BoToVa-heen\.xml$/);
    assert.deepEqual(opened[0].node.workspaceToetsingen, ["12", "13"]);
    assert.equal(workspaceCaptures.length, 0, "testing does not schedule a map workspace capture");
    assert.equal(resultNodes.length, 2);
    assert.ok(resultNodes.every(result => result.parent === opened[0].node));
    assert.ok(resultNodes.every(result => result.expandParent === false && result.expandNode === false),
        "background result nodes do not expand their input or themselves");
    assert.ok(resultNodes.every(result => result.capture === false), "generated result nodes do not schedule workspace captures");
    const firstOverview = helpers.renderBotovaTestingOverview(opened[0].node);
    const overviewGroup = (html, toets) => html
        .split(/<section class='botova-overview-group(?: collapsed)?'>/)
        .find(section => section.includes("data-botova-toggle='" + toets + "'") ||
            section.includes("class='botova-overview-code'>T" + toets + "</span>"))
        .split("</section>")[0];
    assert.match(firstOverview, /data-botova-toggle='12' aria-expanded='false'/);
    assert.match(firstOverview, /data-botova-toggle='13' aria-expanded='false'/);
    assert.equal((firstOverview.match(/botova-overview-compact botova-overview-run/g) || []).length, 2,
        "all results are initially collapsed");
    assert.match(firstOverview, /data-botova-file='0'/);
    assert.equal((firstOverview.match(/data-botova-map=/g) || []).length, 2,
        "only results with an informative judgment offer a map action");
    assert.match(firstOverview, /data-botova-map='0' aria-pressed='false'/);
    assert.match(firstOverview, /data-botova-refresh/);
    assert.match(firstOverview, /data-botova-expand-all/);
    assert.match(firstOverview, /data-botova-collapse-all/);
    const overviewAction = { up() { return opened[0].node; } };
    const overviewClick = (selector, attribute) => helpers.openBotovaOverviewFile(
        overviewAction, {
            target: { closest(candidate) {
                return candidate === selector ? { getAttribute() { return attribute; } } : null;
            } },
            preventDefault() {}, stopPropagation() {}
        });
    const context = { ol: {}, map: {}, uri: opened[0].args.params.resource.uri };
    let mapEntries = [{ node: {}, signature: "T12+T13", visible: true }], confirmAnswer = false, prompt = "";
    mapWorkspaceState = { state: { documents: { opened: [{ uri: context.uri,
        botovaMapSignatures: ["T12+T13", "T101"] }] } } };
    const savedWindow = global.window;
    global.window = { confirm(message) { prompt = message; return confirmAnswer; } };
    mapSelection.context = () => context;
    mapSelection.entries = (ctx, code) => ctx === context && ["12", "13"].includes(code) ? mapEntries : [];
    mapSelection.remove = (ctx, entries) => {
        assert.equal(ctx, context);
        mapEntries = mapEntries.filter(entry => !entries.includes(entry));
    };
    mapSelection.forget = (state, uri, signatures) => {
        const entry = state.documents.opened.find(item => item.uri === uri);
        entry.botovaMapSignatures = entry.botovaMapSignatures.filter(signature => !signatures.includes(signature));
    };
    try {
        const selectedOverview = helpers.renderBotovaTestingOverview(opened[0].node);
        assert.match(selectedOverview, /data-botova-map='0' aria-pressed='true' class='selected'/);
        assert.match(selectedOverview, /data-botova-map='1' aria-pressed='true' class='selected'/);
        const capturesBeforeCancel = workspaceCaptures.length;
        assert.equal(overviewClick("[data-botova-map]", "0"), true);
        assert.match(prompt, /T12, T13/, "confirmation identifies every code in the combined layer");
        assert.equal(mapEntries.length, 1, "cancelling leaves the layer on the map");
        assert.deepEqual(mapWorkspaceState.state.documents.opened[0].botovaMapSignatures, ["T12+T13", "T101"]);
        assert.equal(workspaceCaptures.length, capturesBeforeCancel, "cancelling does not save a change");
        confirmAnswer = true;
        assert.equal(overviewClick("[data-botova-map]", "0"), true);
        await flush();
        assert.equal(mapEntries.length, 0, "confirmation removes the selected layer");
        assert.deepEqual(mapWorkspaceState.state.documents.opened[0].botovaMapSignatures, ["T101"],
            "removed combined signatures are also removed from the current persisted selection");
        assert.equal(workspaceCaptures.at(-1), context.ol, "removal schedules the correct workspace capture");
        assert.match(helpers.renderBotovaTestingOverview(opened[0].node),
            /data-botova-map='0' aria-pressed='false'/);
        const restore = deferred();
        mapEntries = [{ node: {}, signature: "T12+T13", visible: true,
            config: { workspace: { botovaRestored: true } } }];
        mapWorkspaceState.state.documents.opened[0].botovaMapSignatures = ["T12+T13", "T101"];
        mapWorkspaceState.botovaMapRestorePromises = { [context.uri]: restore.promise };
        mapWorkspaceState.restoring = true;
        helpers.renderBotovaTestingOverview(opened[0].node);
        assert.equal(overviewClick("[data-botova-map]", "0"), true);
        await flush();
        assert.equal(mapEntries.length, 0, "the current layer is removed while workspace restoration runs");
        assert.deepEqual(mapWorkspaceState.state.documents.opened[0].botovaMapSignatures, ["T101"],
            "an in-flight restore sees the updated map selection");
        const manuallyAdded = { node: {}, signature: "T12+T13", visible: true,
            config: { workspace: { botovaRestored: false } } };
        mapEntries = [{ node: {}, signature: "T12+T13", visible: true,
            config: { workspace: { botovaRestored: true } } }, manuallyAdded];
        mapWorkspaceState.restoring = false;
        restore.resolve();
        await flush();
        assert.deepEqual(mapEntries, [manuallyAdded],
            "a late restore is removed without deleting a layer explicitly re-added meanwhile");
        assert.equal(workspaceCaptures.at(-1), context.ol);
        mapEntries = [];
    } finally {
        global.window = savedWindow;
        mapSelection.context = () => null;
        mapSelection.entries = () => [];
        delete mapSelection.remove;
        delete mapSelection.forget;
    }
    helpers.botovaOverviewLinks.get(opened[0].node)[0].summary = {
        status: "ready", worst: [{ Omschrijving: "Industrie", Afkorting: "I",
            Kleur: "#ff0000" }], byOordeel: [{ label: "Industrie", count: 1 }],
        testedSamples: 1, totalSamples: 1, analyses: 1
    };
    assert.equal(overviewClick("[data-botova-collapse-all]"), true);
    const compactOverview = helpers.renderBotovaTestingOverview(opened[0].node);
    assert.equal((compactOverview.match(/botova-overview-compact botova-overview-run/g) || []).length, 2);
    assert.match(compactOverview, /data-botova-toggle='12' aria-expanded='false'/);
    assert.match(compactOverview, /data-botova-map='0'[\s\S]*?botova-overview-worst[^>]*>Industrie/,
        "the worst judgment closes the single compact row after its actions");
    assert.equal(overviewClick("[data-botova-toggle]", "12"), true);
    assert.match(helpers.renderBotovaTestingOverview(opened[0].node),
        /data-botova-toggle='12' aria-expanded='true'/);
    assert.match(helpers.renderBotovaTestingOverview(opened[0].node),
        /data-botova-toggle='13' aria-expanded='false'/,
        "background rerenders preserve each T-code's collapsed state");
    assert.equal(overviewClick("[data-botova-expand-all]"), true);
    assert.doesNotMatch(helpers.renderBotovaTestingOverview(opened[0].node),
        /aria-expanded='false'/);
    assert.doesNotMatch(firstOverview, /-botova-overview.empty/);
    assert.doesNotMatch(firstOverview, /-botova-overview.round/,
        "a single round does not need a round label");
    opened[0].node.expanded = false;
    const openedFromOverview = helpers.openBotovaOverviewFile({
        up() { return opened[0].node; }
    }, {
        target: { closest(selector) { return selector === "[data-botova-file]" ?
                { getAttribute() { return "0"; } } : null; } },
        preventDefault() {}, stopPropagation() {}
    });
    assert.equal(openedFromOverview, true);
    assert.deepEqual(tree.selected, [resultNodes[0]],
        "a result link in the BoToVa input overview opens the result node");
    const mapEvents = [];
    let mapResultParsed = false;
    const resultForm = {
        vars(name) { return name === "parser-document-result" && mapResultParsed ? { isTestingResult: true } : null; },
        down(selector) {
            assert.equal(selector, "#show-sikb-testing-on-map");
            return { execute(options) { mapEvents.push({ selected: tree.selected[0], selector, options }); } };
        }
    };
    resultNodes[0].vars = name => name === "control" ? { getForm() { return resultForm; } } : null;
    assert.equal(helpers.openBotovaOverviewFile({
        up() { return opened[0].node; }, app() { return app; }
    }, {
        target: { closest(selector) {
            return selector === "[data-botova-map]" ? { getAttribute() { return "0"; } } : null;
        } },
        preventDefault() {}, stopPropagation() {}
    }), true);
    await flush();
    assert.deepEqual(mapEvents, [], "the map action waits for the selected document to parse");
    mapResultParsed = true;
    await new Promise(resolve => setTimeout(resolve, 110));
    assert.deepEqual(mapEvents, [{ selected: resultNodes[0], selector: "#show-sikb-testing-on-map",
        options: { botovaMapToets: "12" } }],
        "the result is selected before its existing map action executes");
    tree.setSelection([opened[0].node]);
    const restoredParent = node(88);
    restoredParent.getControls = () => [
        { vars() { return { uri: "/Toetsingsresultaat-T12-round.xml" }; }, getTree: () => tree },
        { vars() { return { uri: "/Toetsingsresultaat-T12-round.xml" }; }, getTree: () => tree },
        { vars() { return { uri: "/Toetsingsresultaat-T12-log-round.xml" }; }, getTree: () => tree },
        { vars() { return { uri: "/BoToVa-fout-T103-round.txt" }; }, getTree: () => tree }
    ];
    const restoredOverview = helpers.renderBotovaTestingOverview(restoredParent);
    assert.match(restoredOverview, /data-botova-toggle='12' aria-expanded='false'/);
    assert.match(restoredOverview, /botova-overview-code'>T103<\/span>/);
    assert.doesNotMatch(overviewGroup(restoredOverview, "103"), /data-botova-toggle/,
        "failed tests have no empty disclosure control");
    assert.match(restoredOverview, /botova-overview-run unchecked/);
    assert.match(restoredOverview, /botova-overview-run error/);
    assert.equal((restoredOverview.match(/botova-overview-run/g) || []).length, 2,
        "result and log from one old round stay together");
    assert.doesNotMatch(restoredOverview, /botova-overview-round/,
        "each T-code has only one round");
    assert.equal((restoredOverview.match(/data-botova-file=/g) || []).length, 3,
        "duplicate child URIs do not create duplicate buttons");
    assert.match(restoredOverview, /-botova-overview.log-link/);
    assert.equal((restoredOverview.match(/data-botova-map=/g) || []).length, 0,
        "unreadable results, logs and errors have no map action");
    assert.equal((helpers.renderBotovaTestingOverview(restoredParent).match(/botova-overview-run/g) || []).length, 2,
        "re-reading nodes does not duplicate old rounds");
    assert.equal((helpers.renderBotovaTestingOverview(restoredParent).match(/data-botova-file=/g) || []).length, 3,
        "re-reading nodes does not duplicate result, log or error buttons");
    const outcomeParent = node(91);
    const resultXml = code => "<root><TestingConclusion><result><classifiedResult>" +
        "urn:imsikb0101:toetsoordelen:id:" + code +
        "</classifiedResult></result></TestingConclusion></root>";
    outcomeParent.getControls = () => [
        { uri: "/Toetsingsresultaat-T101-answer-0.xml", text: resultXml(57) },
        { uri: "/Toetsingsresultaat-T116-answer-1.xml", text: resultXml(2) },
        { uri: "/Toetsingsresultaat-T117-answer-2.xml", text: "<root/>" },
        { uri: "/BoToVa-fout-T103-answer-3.txt", text: "fout" }
    ].map(child => ({ ...child, vars() { return { uri: child.uri, text: child.text }; } }));
    const outcomeOverview = helpers.renderBotovaTestingOverview(outcomeParent);
    assert.match(overviewGroup(outcomeOverview, "101"), /botova-overview-run result/,
        "an informative T101 judgment is ready");
    assert.match(overviewGroup(outcomeOverview, "116"), /botova-overview-run no-results/,
        "Gtm alone does not count as a result");
    assert.match(overviewGroup(outcomeOverview, "117"), /botova-overview-run no-results/,
        "a result file without judgments has no results");
    assert.match(overviewGroup(outcomeOverview, "103"), /botova-overview-run error/,
        "a failed test remains a failure");
    ["116", "117", "103"].forEach(toets => {
        assert.doesNotMatch(overviewGroup(outcomeOverview, toets), /data-botova-toggle/,
            "T" + toets + " without expandable details has no chevron");
        assert.doesNotMatch(overviewGroup(outcomeOverview, toets), /botova-overview-summary/);
    });
    assert.doesNotMatch(outcomeOverview, /data-botova-retry='103'/,
        "a failure with a concrete explanation does not offer the ambiguous-failure retry");
    assert.match(outcomeOverview, /-botova-overview.no-results/);
    assert.equal((outcomeOverview.match(/data-botova-map=/g) || []).length, 1,
        "only T101 with a genuine judgment can be shown on the map");
    const emptyParent = node(92);
    emptyParent.getControls = () => [
        { uri: "/Toetsingsresultaat-T12-empty-0.xml", text: "no" },
        { uri: "/Toetsingsresultaat-T12-log-empty-0.xml", text: "<log/>" }
    ].map(child => ({ ...child, vars() { return { uri: child.uri, text: child.text }; } }));
    const emptyOverview = helpers.renderBotovaTestingOverview(emptyParent);
    assert.match(overviewGroup(emptyOverview, "12"), /botova-overview-run no-results/,
        "a literal no response contains no test judgment");
    assert.doesNotMatch(overviewGroup(emptyOverview, "12"), /data-botova-toggle/);
    assert.doesNotMatch(emptyOverview, /data-botova-map=/,
        "an empty answer with a log cannot be shown on the map");
    assert.equal(helpers.openBotovaOverviewFile({ up() { return emptyParent; } }, {
        target: { closest(selector) {
            return selector === "[data-botova-map]" ?
                { getAttribute() { return "0"; } } : null;
        } }
    }), false, "a stale map action cannot open an empty result");
    const duplicateParent = node(89);
    const duplicateChild = {
        uri: "/Toetsingsresultaat-T116-stamp-0.xml",
        getParent() { return duplicateParent; },
        getTree() { return tree; },
        vars() { return { uri: this.uri }; }
    };
    const duplicateLog = {
        uri: "/Toetsingsresultaat-T116-log-stamp-0.xml",
        getParent() { return duplicateParent; },
        getTree() { return tree; },
        vars() { return { uri: this.uri }; }
    };
    duplicateParent.getControls = () => [duplicateChild, duplicateLog];
    const duplicateRun = helpers.botovaRun(duplicateParent, 116, "stamp-0");
    helpers.renderBotovaTestingOverview(duplicateParent);
    helpers.botovaRunFinished(duplicateParent, duplicateRun, [
        { kind: "result", uri: duplicateChild.uri, node: duplicateChild },
        { kind: "result", uri: duplicateChild.uri, node: duplicateChild },
        { kind: "result", uri: duplicateLog.uri, node: duplicateLog }
    ], false);
    const deduplicatedOverview = helpers.renderBotovaTestingOverview(duplicateParent);
    assert.equal((deduplicatedOverview.match(/botova-overview-run/g) || []).length, 1,
        "result and log with the exact response ID stay in one round");
    assert.equal((deduplicatedOverview.match(/data-botova-file='/g) || []).length, 2);
    assert.match(deduplicatedOverview, /-botova-overview.log-link/);
    assert.equal(opened[0].node.expandable, true);
    assert.equal(activeNode.expandable, true);
    let liveHtml = "";
    const liveTarget = { set outerHTML(value) { liveHtml = value; } };
    const liveParent = {
        getVar() {
            return { getForm() {
                return { qs(selector) {
                    return selector === "#sikb_preview_html" ?
                        { getNode() { return { querySelector() { return liveTarget; } }; } } : null;
                } };
            } };
        }
    };
    const liveRun = helpers.botovaRun(liveParent, 116, "live");
    assert.match(liveHtml, /botova-overview-run pending/);
    helpers.botovaRunFinished(liveParent, liveRun,
        [{ kind: "result", node: outcomeParent.getControls()[1] }], false);
    assert.match(liveHtml, /botova-overview-run no-results/);
    assert.equal(sourceXml, "<original/>");
    assert.equal(toasts.length, 2, "preparation message and progress toast are both shown");
    assert.match(firstProgress.contents.at(-1), /bron\.xml<\/a> \(2\/2 toetsen afgerond\)/);
    assert.match(firstProgress.contents.at(-1), /BoToVa-toetsing afgerond/);
    assert.equal(firstProgress.removedAfter, 1800);
    assert.deepEqual(prints[0][1], [{ id: "_A", reason: "geen numerieke meetwaarde" }]);

    await helpers.openPreparedBotovaSikb(action);
    assert.equal(opened.length, 1, "manual preview reuses the same input node");
    assert.deepEqual(tree.selected, [opened[0].node]);
    assert.equal(posts.length, 2, "preview does not test");

    tree.setSelection([activeNode]);
    activeNode.previewTab.selected = false;
    await helpers.toetsBotovaSikb(action, [101]);
    assert.equal(opened.length, 1, "a second source round reuses the input node");
    assert.deepEqual(tree.selected, [activeNode]);
    assert.equal(activeNode.previewTab.selected, false);
    assert.equal(resultNodes[2].parent, opened[0].node);
    assert.equal(posts.length, 3);
    assert.equal(prepareCalls, 2, "equal source XML reuses the prepared input");
    assert.equal(hashCalls, 3, "equal source XML is not hashed again");

    activeResource = opened[0].args.params.resource;
    activeName = "BoToVa-heen.xml";
    activeNode = opened[0].node;
    sourceXml = preparedXml;
    tree.setSelection([activeNode]);
    activeNode.previewTab.selected = false;
    await helpers.toetsBotovaSikb(action, [103]);
    assert.equal(opened.length, 1, "testing the prepared editor keeps its node");
    assert.deepEqual(tree.selected, [activeNode], "testing from BoToVa-heen.xml stays on that node");
    assert.equal(activeNode.previewTab.selected, false);
    assert.equal(activeNode.testingTab.selected, true, "completion selects Toetsing on the open input");
    assert.equal(resultNodes[3].parent, activeNode);
    assert.equal(prepareCalls, 2, "a prepared editor is not normalized again");

    const first = deferred();
    const second = deferred();
    queuedResponses.push(first, second);
    activeNode.testingTab.selected = false;
    const pending = helpers.toetsBotovaSikb(action, [12, 13]);
    await flush();
    const pendingProgress = toasts.filter(toast =>
        toast.options.content.includes("Bezig met toetsen...")).at(-1);
    const testingNode = activeNode;
    assert.deepEqual(tree.selected, [testingNode], "starting the next round keeps the open input selected");
    activeNode = node(99);
    tree.setSelection([activeNode]);
    assert.match(pendingProgress.contents.at(-1),
        /<a href='#' class='botova-testing-progress-link'[^>]*>bron\.xml<\/a> \(0\/2 toetsen afgerond\)/,
        "testing from the input keeps the original filename after another tree node is selected");
    assert.match(pendingProgress.contents.at(-1), /width:0%;background:#3478d4/, "a new round starts at zero");
    const link = {
        classList: { contains(name) { return name === "botova-testing-progress-link"; } },
        parentNode: pendingProgress.elementNode,
        style: {}
    };
    pendingProgress.events.mouseover({ target: link });
    assert.equal(link.style.textDecoration, "underline", "the filename is underlined on hover");
    pendingProgress.events.mouseout({ target: link });
    assert.equal(link.style.textDecoration, "none", "the underline clears after hover");
    let prevented = false;
    let stopped = false;
    testingNode.getParent().previewTab.selected = false;
    pendingProgress.events.click({ target: link,
        preventDefault() { prevented = true; },
        stopPropagation() { stopped = true; }
    });
    assert(prevented && stopped, "the toast link handles its own click");
    assert.deepEqual(tree.selected, [testingNode.getParent()],
        "the filename link returns to the original SIKB document during testing");
    assert.equal(testingNode.getParent().previewTab.selected, true,
        "the filename link reopens the original Weergave tab");
    tree.setSelection([activeNode]);
    assert(testingNode.classes.has("loading"), "input remains loading during requests");
    const waitingOverview = helpers.renderBotovaTestingOverview(testingNode);
    assert.match(waitingOverview, /botova-overview-run pending/);
    assert(testingNode.classes.has("loading"),
        "rendering an overview must retain loading while a test is pending");
    second.resolve("<!-> T13.xml\n<13/>");
    await flush();
    assert.equal(resultNodes.length, 5, "completed result opens before its peer");
    assert.equal(resultNodes[4].selected, false);
    const partialOverview = helpers.renderBotovaTestingOverview(testingNode);
    assert.match(partialOverview, /botova-overview-run no-results/);
    assert.match(partialOverview, /botova-overview-run pending/);
    assert.deepEqual(tree.selected, [activeNode], "a late result preserves the selected node");
    assert.equal(tree.focused, activeNode, "a late result preserves keyboard focus");
    assert.match(pendingProgress.contents.at(-1), /bron\.xml<\/a> \(1\/2 toetsen afgerond\)/);
    assert.match(pendingProgress.contents.at(-1), /aria-valuemax='2' aria-valuenow='1'/);
    assert.match(pendingProgress.contents.at(-1), /width:50%;background:#3478d4/);
    assert(testingNode.classes.has("loading"));
    first.resolve("<!-> T12.xml\n<12/>");
    await pending;
    assert.match(pendingProgress.contents.at(-1), /bron\.xml<\/a> \(2\/2 toetsen afgerond\)/);
    assert.match(pendingProgress.contents.at(-1), /aria-valuemax='2' aria-valuenow='2'/);
    assert.match(pendingProgress.contents.at(-1), /width:100%;background:#3478d4/);
    assert.equal(pendingProgress.removedAfter, 1800);
    assert.deepEqual(tree.selected, [activeNode], "all late results preserve the selected node");
    assert.equal(tree.focused, activeNode, "all late results preserve keyboard focus");
    activeNode = testingNode;
    assert(!activeNode.classes.has("loading"));

    activeNode.dirty = true;
    await helpers.toetsBotovaSikb(action, [12]);
    assert.equal(opened.length, 1, "a dirty editor with unchanged input bytes keeps its node");
    assert.equal(resultNodes.at(-1).parent, opened[0].node);
    sourceXml = "<edited-input/>";
    await helpers.toetsBotovaSikb(action, [12]);
    assert.equal(opened.length, 2, "editing the prepared input makes a new snapshot");
    assert.equal(resultNodes.at(-1).parent, opened[1].node);
    assert.equal(opened[1].node.parent, opened[0].node.parent);
    assert.notEqual(opened[0].args.params.resource.uri, opened[1].args.params.resource.uri,
        "changed input bytes keep a different uploaded document URI");

    activeResource = null;
    activeName = "bron.xml";
    activeNode = node(0);
    preparedXml = "<changed/>";
    await helpers.toetsBotovaSikb(action, [129]);
    assert.equal(opened.length, 3, "changed prepared bytes create a new input");
    assert.equal(resultNodes.at(-1).parent, opened[2].node);
    assert.notEqual(ensures.at(-1).hash, ensures[0].hash);

    const parallelFirst = deferred();
    const parallelSecond = deferred();
    queuedResponses.push(parallelFirst, parallelSecond);
    const roundOne = helpers.toetsBotovaSikb(action, [12]);
    const roundTwo = helpers.toetsBotovaSikb(action, [13]);
    await flush();
    assert.equal(opened.length, 3, "concurrent equal rounds share one input node");
    assert(activeNode.testingControls.every(control => !control.enabled), "only this document's testing UI is blocked");
    assert(opened[0].node.testingControls.every(control => control.enabled), "an unrelated document remains usable");
    assert(opened[2].node.classes.has("loading"));
    parallelFirst.resolve("<!-> Parallel-T12.xml\n<12/>");
    await roundOne;
    assert(activeNode.testingControls.every(control => !control.enabled), "another pending round keeps the initiating UI blocked");
    assert(opened[2].node.classes.has("loading"), "one pending round keeps loading visible");
    parallelSecond.resolve("<!-> Parallel-T13.xml\n<13/>");
    await roundTwo;
    assert(activeNode.testingControls.every(control => control.enabled), "the last round releases the testing UI");
    assert(!opened[2].node.classes.has("loading"));

    const duplicateResponse = deferred();
    queuedResponses.push(duplicateResponse);
    const postsBeforeDuplicate = posts.length;
    const duplicateFirst = helpers.toetsBotovaSikb(action, [12]);
    const duplicateSecond = helpers.toetsBotovaSikb(action, ["T12"]);
    assert.equal(duplicateSecond, duplicateFirst, "a repeated start shares the active request");
    await flush();
    assert.equal(posts.length, postsBeforeDuplicate + 1, "a double click sends only one test request");
    assert(opened[2].node.classes.has("loading"));
    duplicateResponse.resolve("<!-> Parallel-T12.xml\n<12/>");
    await duplicateFirst;
    assert(!opened[2].node.classes.has("loading"), "the shared busy state clears on success");

    const abortedResponse = deferred();
    queuedResponses.push(abortedResponse);
    const abortedRound = helpers.toetsBotovaSikb(action, [13]);
    await flush();
    const aborted = new Error("Aanvraag afgebroken");
    aborted.name = "AbortError";
    abortedResponse.reject(aborted);
    await abortedRound;
    assert(activeNode.testingControls.every(control => control.enabled), "abort releases the testing UI");
    assert(!opened[2].node.classes.has("loading"), "an aborted request clears its busy state");
    assert.match(helpers.renderBotovaTestingOverview(opened[2].node), /botova-overview-run error/);

    queuedResponses.push({ promise: Promise.resolve("BoToVa antwoord: MAX_SAMPLES_EXCEEDED") });
    await helpers.toetsBotovaSikb(action, [12]);
    assert.match(resultNodes.at(-1).uri, /BoToVa-fout-T12.*\.txt$/);
    assert.match(resultNodes.at(-1).text, /MAX_SAMPLES_EXCEEDED/);
    assert.equal(resultNodes.at(-1).selected, false);
    assert.equal(resultNodes.at(-1).parent, opened[2].node);
    assert.match(toasts.at(-1).contents.at(-1), /afgerond met fouten/);
    assert.match(helpers.renderBotovaTestingOverview(opened[2].node),
        /botova-overview-run error/);
    assert.doesNotMatch(helpers.renderBotovaTestingOverview(opened[2].node),
        /data-botova-retry='12'/,
        "a concrete service limit does not offer the ambiguous-failure retry");
    assert.equal(toasts.at(-1).removedAfter, 4000);

    const rejectedResponse = deferred();
    queuedResponses.push(rejectedResponse);
    const rejectedRound = helpers.toetsBotovaSikb(action, [13]);
    await flush();
    rejectedResponse.reject(new Error("HTTP 400: toets geweigerd"));
    await rejectedRound;
    assert.match(resultNodes.at(-1).text, /HTTP 400: toets geweigerd/);
    assert.equal(resultNodes.at(-1).selected, false);
    assert.equal(resultNodes.at(-1).parent, opened[2].node);
    assert.match(toasts.at(-1).contents.at(-1), /afgerond met fouten/);

    ensureFailure = new Error("Documentupload mislukt");
    await assert.rejects(helpers.toetsBotovaSikb(action, [12]), /Documentupload mislukt/);
    assert(!opened[2].node.classes.has("loading"), "upload failure clears loading");
    assert.equal(alerts.at(-1), "Documentupload mislukt");
    assert.match(toasts.at(-1).contents.at(-1), /BoToVa-toetsing mislukt/);
    assert.match(toasts.at(-1).contents.at(-1), /width:0%;background:#3478d4/,
        "an error before any completed test retains the empty progress track");
    const postsBeforeInvalid = posts.length;
    failure = new Error("Ongeldige SIKB XML");
    sourceXml = "<invalid/>";
    await helpers.toetsBotovaSikb(action, [12]);
    assert.equal(alerts.at(-1), failure.message);
    assert.equal(posts.length, postsBeforeInvalid, "invalid input is never submitted");

    failure = null;
    ensureFailure = null;
    sourceXml = "<original/>";
    preparedXml = "<source-with-slow-node/>";
    activeResource = null;
    activeName = "bron.xml";
    activeNode = node(100);
    const sourceDocument = activeNode;
    const slowNode = deferred();
    heldNode = slowNode;
    const slowRound = helpers.toetsBotovaSikb(action, [116]);
    await Promise.race([slowRound, new Promise((_, reject) =>
        setTimeout(() => reject(new Error("A result node must not keep testing pending")), 100))]);
    const slowInput = opened.at(-1).node;
    assert(!slowInput.workspaceToetsingen.includes("116"),
        "a result whose document node is still opening is not saved for restoration");
    assert.equal(slowInput.parent, sourceDocument);
    assert(!slowInput.classes.has("loading"),
        "testing from the source clears loading when a result document is still opening");
    assert.match(toasts.filter(toast => toast.options.content.includes("Bezig met toetsen..."))
        .at(-1).contents.at(-1), /1\/1 toetsen afgerond/);
    slowNode.resolve(slowNode.value);
    await flush();
    assert(slowInput.workspaceToetsingen.includes("116"),
        "a successfully opened result is saved for restoration");

    activeResource = opened.at(-1).args.params.resource;
    activeName = "BoToVa-heen.xml";
    activeNode = slowInput;
    sourceXml = preparedXml;
    const brokenNode = deferred();
    heldNode = brokenNode;
    await helpers.toetsBotovaSikb(action, [117]);
    assert(!activeNode.classes.has("loading"),
        "testing an existing BoToVa input also clears loading before node activation");
    brokenNode.reject(new Error("Resultaatformulier kon niet openen"));
    await flush();
    assert(!activeNode.workspaceToetsingen.includes("117"),
        "a result whose document node failed to open is not saved for restoration");
    assert.match(alerts.at(-1), /Resultaatformulier kon niet openen/);
    assert.match(helpers.renderBotovaTestingOverview(activeNode),
        /botova-overview-run error/);

    const emptyNode = deferred();
    heldNode = emptyNode;
    queuedResponses.push({ promise: Promise.resolve(
        "<!-> Toetsingsresultaat-T12.xml\nno\n<!-> Toetsingsresultaat-T12-log.xml\n<log/>") });
    await helpers.toetsBotovaSikb(action, [12]);
    const emptyRoundHtml = () => overviewGroup(
        helpers.renderBotovaTestingOverview(activeNode), "12");
    assert.match(emptyRoundHtml(), /botova-overview-run no-results/,
        "the response body is checked before its document node finishes opening");
    assert.doesNotMatch(emptyRoundHtml(), /data-botova-map=/);
    emptyNode.resolve(emptyNode.value);
    await flush();
    assert.doesNotMatch(emptyRoundHtml(), /data-botova-map=/,
        "the empty response remains off the map after the document opens");

    const retryHash = "sha256:" + "f".repeat(64);
    suppressNextOpen = true;
    await assert.rejects(helpers.openPreparedBotovaSikb(action, { xml: "<retry/>" }, {
        sourceNode: sourceDocument, hash: retryHash, timeoutMs: 5, select: false
    }), /kon niet worden geopend/);
    const openedBeforeRetry = opened.length;
    await helpers.openPreparedBotovaSikb(action, { xml: "<retry/>" }, {
        sourceNode: sourceDocument, hash: retryHash, timeoutMs: 5, select: false
    });
    assert.equal(opened.length, openedBeforeRetry + 1,
        "an absent openform callback must not poison the cached input-node promise");

    let elapsed = 0;
    let tick;
    let cancelled = false;
    const elapsedCells = [0, 1].map(index => ({
        hidden: true, textContent: "", getAttribute() { return String(index); }
    }));
    const elapsedParent = { getVar: () => ({ getForm: () => ({ qs: () => ({
        getNode: () => ({ querySelectorAll: () => elapsedCells })
    }) }) }) };
    const elapsedRuns = [
        { status: "pending", startedAt: 0 },
        { status: "pending" }
    ];
    helpers.botovaTestingRuns.set(elapsedParent, elapsedRuns);
    const timed = helpers.botovaTestingProgressToast(action, "bron.xml", [12, 13], {
        onUpdate: now => helpers.updateBotovaOverviewElapsed(elapsedParent, now),
        now: () => elapsed,
        setInterval(callback, delay) {
            assert.equal(delay, 1000);
            tick = callback;
            return 7;
        },
        clearInterval(id) {
            assert.equal(id, 7);
            cancelled = true;
        }
    });
    timed.setTarget(opened[0].node);
    const timedToast = toasts.at(-1);
    const timedLink = {
        classList: { contains(name) { return name === "botova-testing-progress-link"; } },
        parentNode: timedToast.elementNode,
        style: {}
    };
    timedToast.events.mouseover({ target: timedLink });
    timed.start(0);
    assert.match(timedToast.contents.at(-1), /text-decoration:underline;cursor:pointer/,
        "a clock update keeps the filename underlined while hovered");
    timedToast.events.mouseout({ target: timedLink });
    assert.equal(elapsedCells[0].textContent, "<1 s", "timestamp zero is a valid start");
    assert.equal(elapsedCells[0].hidden, false);
    assert.equal(elapsedCells[1].hidden, true, "unstarted runs have no invented duration");
    elapsed = 65000;
    tick();
    assert.match(toasts.at(-1).contents.at(-1), /T12 <small[^>]*>\(1m 5s\)<\/small>/);
    assert.match(timedToast.contents.at(-1), /width:0%;background:#3478d4/, "elapsed time does not advance the bar");
    assert.match(timedToast.contents.at(-1), /text-decoration:none;cursor:pointer/,
        "the next update keeps the filename unadorned after hover");
    assert.equal(elapsedCells[0].textContent, "1 min 5 s");
    elapsedRuns[0].finishedAt = elapsed;
    timed.advance(0);
    elapsedRuns[1].startedAt = elapsed;
    timed.start(1);
    elapsed = 67000;
    tick();
    assert.match(toasts.at(-1).contents.at(-1), /T12 <small[^>]*>\(1m 5s\)<\/small>, T13 <small[^>]*>\(2s\)<\/small>/,
        "completed duration stays fixed while the next T-code runs");
    assert.equal(elapsedCells[0].textContent, "1 min 5 s", "answered durations stop growing");
    assert.equal(elapsedCells[1].textContent, "2 s", "each run has its own starting time");
    elapsedRuns[0].status = "result";
    tick();
    assert.equal(elapsedCells[0].hidden, true, "completed rows no longer show a running timer");
    timed.finish("partial");
    const contentsAtFinish = toasts.at(-1).contents.length;
    tick();
    assert.equal(toasts.at(-1).contents.length, contentsAtFinish, "stale callbacks cannot update after finish");
    assert(cancelled, "the timer stops on completion or error");
    assert.match(toasts.at(-1).contents.at(-1), /afgerond met fouten/);
    assert.match(timedToast.contents.at(-1), /width:50%;background:#3478d4/,
        "the final toast shows the actual count at the time it finished");

    const orderParent = {
        children: ["existing"],
        getControls() { return this.children; }
    };
    const orderedNode = name => ({
        name,
        getParent() { return orderParent; },
        setIndex(index) {
            const children = orderParent.children;
            const previous = children.indexOf(this);
            if(previous !== -1) children.splice(previous, 1);
            children.splice(index, 0, this);
        }
    });
    const t13Result = orderedNode("T13-result");
    const t13Log = orderedNode("T13-log");
    const t12Result = orderedNode("T12-result");
    const t12Log = orderedNode("T12-log");
    orderParent.children.push(t13Result, t13Log, t12Result, t12Log);
    helpers.reorderBotovaRoundNodes(orderParent, [
        { files: [{ kind: "log", node: t12Log }, { kind: "result", node: t12Result }] },
        { files: [{ kind: "log", node: t13Log }, { kind: "result", node: t13Result }] }
    ], 1);
    assert.deepEqual(orderParent.children.map(child => child.name || child),
        ["existing", "T12-result", "T12-log", "T13-result", "T13-log"],
        "tree children follow menu order even when T13 arrives first");

    activeNode = opened[2].node;
    activeResource = opened[2].args.params.resource;
    activeName = "BoToVa-heen.xml";
    sourceXml = preparedXml;
    queuedResponses.push({ promise: Promise.resolve("no") });
    await helpers.toetsBotovaSikb(action, [116]);
    assert.match(helpers.renderBotovaTestingOverview(activeNode),
        /data-botova-retry='116'/,
        "an unexplained failure offers a retry for that T-code");
    const retryResponse = deferred();
    queuedResponses.push(retryResponse);
    const retryAction = {
        up() { return activeNode; },
        ud(selector) { return selector === "#toetsen-aangepast-sikb" ? action : null; },
        print(...args) { prints.push(args); }
    };
    const retryEvent = {
        target: { closest(selector) {
            return selector === "[data-botova-retry]" ?
                { getAttribute() { return "116"; } } : null;
        } },
        preventDefault() {}, stopPropagation() {}
    };
    const postsBeforeRetry = posts.length;
    assert.equal(helpers.openBotovaOverviewFile(retryAction, retryEvent), true);
    assert.equal(helpers.openBotovaOverviewFile(retryAction, retryEvent), true,
        "a double click is handled without starting another request");
    await flush();
    assert.equal(posts.length, postsBeforeRetry + 1,
        "retry starts one request for only the failed T-code");
    assert.match(posts.at(-1).url, /type=116&/);
    assert.doesNotMatch(helpers.renderBotovaTestingOverview(activeNode),
        /data-botova-retry='116'/,
        "retry is hidden while the new round is pending");
    retryResponse.resolve("<!-> Toetsingsresultaat-T116.xml\n<TestingConclusion><result>" +
        "<classifiedResult>urn:imsikb0101:toetsoordelen:id:57</classifiedResult>" +
        "</result></TestingConclusion>");
    await new Promise(resolve => setTimeout(resolve, 20));
    const afterRetry = helpers.renderBotovaTestingOverview(activeNode);
    assert.match(afterRetry, /data-botova-toggle='116' aria-expanded='false'/);
    assert.doesNotMatch(afterRetry, /data-botova-retry='116'/,
        "a successful later round leaves the old ambiguous failure without a retry button");
    const compactRetry = overviewGroup(afterRetry, "116");
    assert.equal((compactRetry.match(/botova-overview-run/g) || []).length, 1,
        "a T-code with several rounds occupies one compact row");
    assert.match(compactRetry, /-botova-overview.round 2/,
        "the compact row represents the latest round");
    assert.doesNotMatch(compactRetry, /botova-overview-summary/);
    assert.equal(helpers.openBotovaOverviewFile({ up() { return activeNode; } }, {
        target: { closest(selector) {
            return selector === "[data-botova-toggle]" ?
                { getAttribute() { return "116"; } } : null;
        } },
        preventDefault() {}, stopPropagation() {}
    }), true);
    assert.match(helpers.renderBotovaTestingOverview(activeNode),
        /data-botova-toggle='116' aria-expanded='true'/);
    const previewReady = deferred();
    let previewPaints = 0;
    const previewTab = { isSelected: () => true, setSelected(value) { assert.equal(value, true); } };
    const previewForm = {
        qs: () => previewTab,
        vars(key) {
            if(key === "parser-document-ready") return previewReady.promise;
            assert.deepEqual(key, ["document.previewOnSelect"]);
            return form => { assert.equal(form, previewForm); previewPaints++; };
        }
    };
    const previewNode = { getVar: () => ({ getForm: () => previewForm }) };
    helpers.activateBotovaTestingPreview(previewNode);
    assert.equal(previewPaints, 0, "automatic BoToVa selection waits for parsing");
    previewReady.resolve();
    await flush();
    assert.equal(previewPaints, 1, "an already selected preview explicitly renders without a tab round trip");
    helpers.activateBotovaTestingPreview(previewNode);
    await flush();
    assert.equal(previewPaints, 2, "a reused input also invokes its idempotent preview hook");

    const documentSource = fs.readFileSync(path.resolve(__dirname,
        "../../../veldoffice.nl/veldoffice-vcl-comps/src/vcl-comps/Tabs$/Document.js"), "utf8");
    const genericStart = documentSource.slice(documentSource.indexOf("const startLoading ="),
        documentSource.indexOf("const endLoading ="));
    let unrelatedLoaders = 0, sharedWrites = 0, backgroundLoads = 0, backgroundSelections = 0;
    const concurrentApp = { vars(key, value) {
        if(arguments.length > 1) sharedWrites++;
        return 0;
    } };
    const startOtherDocument = new Function("B", genericStart + "; return startLoading;")({
        i(name) { assert.equal(name, "Loading"); unrelatedLoaders++; return Promise.resolve({}); }
    });
    const unrelatedDocument = { app: () => concurrentApp, vars() {},
        up: () => ({ addClass() {} }) };
    const unopened = { vars: () => ({ name: "bron.xml" }), getVar: () => ({
        getForm: () => null, forceLoad() { backgroundLoads++; }
    }), getTree: () => ({ setSelection() { backgroundSelections++; } }) };
    assert.equal(helpers.activateBotovaTestingPreview(unopened, true, concurrentApp), false);
    assert.equal(helpers.activateBotovaTestingPreview(unopened, false, concurrentApp), false);
    assert.equal(backgroundLoads, 0, "an unloaded source is never forced in the background");
    assert.equal(backgroundSelections, 0, "selection cannot implicitly load that source");

    const sourceSuccess = deferred(), sourceFailure = deferred(), sourceAbort = deferred();
    const loadedNode = ready => ({ vars: () => ({ name: "bron.xml" }), getVar: () => ({
        getForm: () => ({ qs: () => ({ setSelected() {}, isSelected: () => true }),
            vars: key => key === "parser-document-ready" ? ready.promise : undefined })
    }) });
    // Keep form identity stable, as it is in a real FormContainer.
    const stableNode = ready => {
        const node = loadedNode(ready);
        const form = node.getVar().getForm();
        node.getVar = () => ({ getForm: () => form });
        return node;
    };
    const previousConsoleError = console.error;
    console.error = () => {};
    try {
        helpers.activateBotovaTestingPreview(stableNode(sourceSuccess), true, concurrentApp);
        helpers.activateBotovaTestingPreview(stableNode(sourceFailure), true, concurrentApp);
        helpers.activateBotovaTestingPreview(stableNode(sourceAbort), true, concurrentApp);
        startOtherDocument(unrelatedDocument);
        sourceSuccess.resolve();
        sourceFailure.reject(new Error("parsefout"));
        sourceAbort.reject(Object.assign(new Error("afgebroken"), { name: "AbortError" }));
        await flush();
        startOtherDocument(unrelatedDocument);
        assert.equal(unrelatedLoaders, 2, "other documents keep their normal loader during and after overlapping work");
        assert.equal(sharedWrites, 0, "success, failure and abort never change an application-wide loading flag");
    } finally {
        console.error = previousConsoleError;
    }

    activeNode = opened[0].node;
    activeNode.dirty = false;
    activeResource = opened[0].args.params.resource;
    delete activeResource.botovaPrepared;
    delete activeResource.botovaHash;
    activeName = "BoToVa-heen.xml";
    sourceXml = "<prepared/>";
    const routeSelection = node(999);
    tree.setSelection([routeSelection]);
    const openedBeforeRestore = opened.length;
    await helpers.toetsBotovaSikb(action, [12], { restored: true });
    assert.equal(opened.length, openedBeforeRestore,
        "a restored ZIP-backed input runs its test without opening another input");
    assert.deepEqual(tree.selected, [routeSelection],
        "rerunning tests does not replace the document selected by the URL");

    const delayedRestoreNode = deferred();
    heldNode = delayedRestoreNode;
    let replayReady = false;
    const replay = helpers.toetsBotovaSikb(action, [101, 104, 117, 130], { restored: true })
        .then(() => { replayReady = true; });
    await flush();
    assert.equal(replayReady, false,
        "map replay waits for a late result node instead of inspecting an empty input branch");
    delayedRestoreNode.resolve(delayedRestoreNode.value);
    await replay;
    assert.equal(replayReady, true);
    assert(["101", "104", "117", "130"].every(code =>
        activeNode.workspaceToetsingen.includes(code)),
        "all restored tests are recorded before map replay continues");

    activeResource.uri = "pouchdb://restored/input-731";
    const callsBeforeRestoredTest = prepareCalls;
    const restoredResponse = deferred();
    queuedResponses.push(restoredResponse);
    activeNode.parent.formAvailable = false;
    tree.setSelection([activeNode]);
    const restoredTest = helpers.toetsBotovaSikb(action, [101]);
    await flush();
    assert.deepEqual(tree.selected, [activeNode],
        "testing from an input keeps its loaded pane when the original source is unopened");
    assert.equal(opened.length, openedBeforeRestore,
        "starting a test on restored BoToVa-heen.xml does not create a nested input node");
    assert.equal(prepareCalls, callsBeforeRestoredTest,
        "an existing input is not prepared as a new source document");
    restoredResponse.resolve("<!-> Toetsingsresultaat-T101.xml\n<TestingConclusion/>");
    await restoredTest;
    activeNode.parent.formAvailable = true;
    assert.equal(resultNodes.at(-1).parent, activeNode,
        "new test results are attached directly to the existing restored input");
    activeNode.testingControls[1].enabled = false;
    await helpers.toetsBotovaSikb(action, [12]);
    assert.equal(activeNode.testingControls[0].enabled, true);
    assert.equal(activeNode.testingControls[1].enabled, false, "cleanup preserves an originally disabled control");
    activeNode.testingTab.selected = false;
    const returnedResponse = deferred();
    queuedResponses.push(returnedResponse);
    const returnedRound = helpers.toetsBotovaSikb(action, [13]);
    tree.setSelection([routeSelection]);
    tree.setSelection([activeNode]);
    returnedResponse.resolve("<!-> Toetsingsresultaat-T13.xml\n<TestingConclusion/>");
    await returnedRound;
    assert.equal(activeNode.testingTab.selected, false, "returning to the starting node does not rearm the switch");

    const delayedTables = deferred();
    activeNode.dataRefreshPending = delayedTables.promise;
    const delayedRound = helpers.toetsBotovaSikb(action, [13]);
    await flush();
    assert.equal(activeNode.testingTab.selected, false);
    activeNode.form.emit("hide");
    delayedTables.resolve();
    await delayedRound;
    assert.equal(activeNode.testingTab.selected, false, "leaving the document while tables load suppresses the switch");
    assert.equal(tree.listeners.size, 0);
    assert.equal(activeNode.form.listeners.size, 0);

    await helpers.toetsBotovaSikb(action, [12], { restored: true });
    assert.equal(activeNode.testingTab.selected, false, "restoration never selects the Testing tab automatically");
    const errorResponse = deferred();
    queuedResponses.push(errorResponse);
    const errorRound = helpers.toetsBotovaSikb(action, [12]);
    errorResponse.resolve("Geen toetsingsresultaat");
    await errorRound;
    assert.equal(activeNode.testingTab.selected, false, "an error-only round leaves the active tab alone");

    activeNode.dirty = true;
    sourceXml = "<new-edited-input/>";
    const editedResponse = deferred();
    queuedResponses.push(editedResponse);
    const editedRound = helpers.toetsBotovaSikb(action, [12]);
    await flush();
    assert.deepEqual(tree.selected, [activeNode], "a technical input replacement opens in the background");
    editedResponse.resolve("<!-> Toetsingsresultaat-T12.xml\n<TestingConclusion/>");
    await editedRound;
    const replacement = resultNodes.at(-1).parent;
    assert.notEqual(replacement, activeNode);
    assert.deepEqual(tree.selected, [replacement], "completion reveals the input belonging to the edited test");
    assert.equal(replacement.testingTab.selected, true);
    assert(resultNodes.every(file => file.resource.loadingScope === "local"), "results and error documents use document-local loading");
    assert(opened.every(file => file.args.params.resource.loadingScope === "local"), "prepared inputs load locally");

}

run().catch(error => { console.error(error); process.exitCode = 1; });
