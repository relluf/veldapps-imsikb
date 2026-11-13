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
assert.match(menu, /toetsen-aangepast-sikb" \}\],\s*\["vcl\/ui\/Element", \{ classes: "seperator botova-xml-separator" \}\],\s*\["vcl\/ui\/Button", \{ action: "prepare-botova-sikb"/);
assert.match(source, /\("prepare-botova-sikb"\), \{\s*content: "BoToVa-heen\.xml\.\.\."/);

async function run() {
    const posts = [];
    const ensures = [];
    const opened = [];
    const resultNodes = [];
    const alerts = [];
    const toasts = [];
    const prints = [];
    const tree = {
        selected: null,
        focused: null,
        setSelection(nodes) {
            this.selected = nodes;
            this.focused = nodes[0] || null;
        }
    };
    const node = (number, parent = null, resource = null) => ({
        number, parent, resource, classes: new Set(), dirty: false,
        detailLoading: { shown: 0, hidden: 0,
            show() { this.shown++; }, setTimeout() { this.hidden++; } },
        getParent() { return this.parent; },
        getTree() { return tree; },
        getVar() {
            return { getForm: () => ({ qs: selector => selector === "#loading" ? this.detailLoading : ({
                getValue: () => this.resource.text,
                vars: () => this.dirty ? true : undefined
            }) }) };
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
    const flush = () => new Promise(resolve => setTimeout(resolve, 2));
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
    let activeNode = node(0);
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
            Promise.resolve("<!-> Toetsingsresultaat.xml\n<result/>");
    } };
    const temporary = { ensure(onderzoek, xml, hash, upload) {
        ensures.push({ onderzoek, xml, hash, upload });
        return ensureFailure ? Promise.reject(ensureFailure) : Promise.resolve(731);
    } };
    const format = (template, ...values) => template.replace(/%[ds]/g, () => String(values.shift()));
    const helpers = new Function("BotovaRequestXml", "BotovaTemporaryDocument",
        "DocumentContentReuse", "Session", "js", "req", "O", "documentNameFor",
        "uploadOnderzoekDocument", "sikbLocale", "isSikbTestingResult",
        "BotovaTesting", "BotovaStreamResult",
        source.slice(start, end) + "; return { toetsBotovaSikb, openPreparedBotovaSikb, escapeBotovaToastText, botovaTestingProgressToast, reorderBotovaRoundNodes, renderBotovaTestingOverview, openBotovaOverviewFile, botovaRun, botovaRunFinished };")(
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
        key => key, value => value && value.isTestingResult === true,
        { nulToetsoordeelIdsOfToetsing: () => ["1", "2"] }, resultScanner);
    const loading = { shown: 0, show() { this.shown++; }, setTimeout() {} };
    const app = {
        alert(message) { alerts.push(message); },
        toast(options) {
            const toast = {
                options, contents: [options.content], removedAfter: null,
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
            opened.push({ name, args, node: openedNode });
            queueMicrotask(() => args.callback_node(openedNode));
        }
    };

    const firstRound = helpers.toetsBotovaSikb(action, [12, 13]);
    assert.equal(helpers.escapeBotovaToastText("<bron & 'test'>"),
        "&lt;bron &amp; &#39;test&#39;&gt;");
    const firstProgress = toasts[0];
    assert.match(firstProgress.options.content, /<b>Bezig met toetsen\.\.\.<\/b>/);
    assert.match(firstProgress.options.content, /bron\.xml \(0\/2 toetsen afgerond\)/);
    assert.match(firstProgress.options.content,
        /T12 <small style='font-size:0\.8em'>\(0s\)<\/small>, T13 <small style='font-size:0\.8em'>\(0s\)<\/small>/);
    assert.equal(firstProgress.options.timeout, false, "progress toast stays until testing finishes");
    assert.equal(loading.shown, 0, "the source detail does not enter loading state");
    assert(!activeNode.classes.has("loading"), "the source node stays ready while preparing the input");
    assert.equal(prepareCalls, 0, "XML work waits until after the loading state");
    assert.equal(posts.length, 0, "document lookup precedes testing");
    await firstRound;
    assert.equal(opened.length, 1);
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
    assert.equal(resultNodes.length, 2);
    assert.ok(resultNodes.every(result => result.parent === opened[0].node));
    const firstOverview = helpers.renderBotovaTestingOverview(opened[0].node);
    assert.match(firstOverview, /<h3>T12<\/h3>/);
    assert.match(firstOverview, /<h3>T13<\/h3>/);
    assert.match(firstOverview, /data-botova-file='0'/);
    assert.equal((firstOverview.match(/data-botova-map=/g) || []).length, 2,
        "only result documents offer a map action");
    assert.match(firstOverview, /data-botova-refresh/);
    assert.doesNotMatch(firstOverview, /-botova-overview.empty/);
    assert.doesNotMatch(firstOverview, /-botova-overview.round/,
        "a single round does not need a round label");
    opened[0].node.expanded = false;
    const openedFromOverview = helpers.openBotovaOverviewFile({
        up() { return opened[0].node; }
    }, {
        target: { closest(selector) { return selector === "[data-botova-file]" ? { getAttribute() { return "0"; } } : null; } },
        preventDefault() {}, stopPropagation() {}
    });
    assert.equal(openedFromOverview, true);
    assert.deepEqual(tree.selected, [resultNodes[0]]);
    const mapEvents = [];
    let mapResultParsed = false;
    const resultForm = {
        vars(name) { return name === "parser-document-result" && mapResultParsed ? { isTestingResult: true } : null; },
        down(selector) {
            assert.equal(selector, "#show-sikb-testing-on-map");
            return { execute() { mapEvents.push({ selected: tree.selected[0], selector }); } };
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
    assert.deepEqual(mapEvents, [{ selected: resultNodes[0], selector: "#show-sikb-testing-on-map" }],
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
    assert.match(restoredOverview, /<h3>T12<\/h3>/);
    assert.match(restoredOverview, /<h3>T103<\/h3>/);
    assert.match(restoredOverview, /botova-overview-run unchecked/);
    assert.match(restoredOverview, /botova-overview-run error/);
    assert.equal((restoredOverview.match(/botova-overview-run/g) || []).length, 2,
        "result and log from one old round stay together");
    assert.doesNotMatch(restoredOverview, /botova-overview-round/,
        "each T-code has only one round");
    assert.equal((restoredOverview.match(/data-botova-file=/g) || []).length, 3,
        "duplicate child URIs do not create duplicate buttons");
    assert.match(restoredOverview, /-botova-overview.log-link/);
    assert.equal((restoredOverview.match(/data-botova-map=/g) || []).length, 1,
        "log and error documents have no map action");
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
    assert.match(outcomeOverview, /<h3>T101<\/h3><div class='botova-overview-run result'>/,
        "an informative T101 judgment is ready");
    assert.match(outcomeOverview, /<h3>T116<\/h3><div class='botova-overview-run no-results'>/,
        "Gtm alone does not count as a result");
    assert.match(outcomeOverview, /<h3>T117<\/h3><div class='botova-overview-run no-results'>/,
        "a result file without judgments has no results");
    assert.match(outcomeOverview, /<h3>T103<\/h3><div class='botova-overview-run error'>/,
        "a failed test remains a failure");
    assert.match(outcomeOverview, /-botova-overview.no-results/);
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
    helpers.botovaRunFinished(liveParent, liveRun, [{ kind: "result", node: resultNodes[0] }], false);
    assert.match(liveHtml, /botova-overview-run no-results/);
    assert.equal(sourceXml, "<original/>");
    assert.equal(toasts.length, 2, "preparation message and progress toast are both shown");
    assert.match(firstProgress.contents.at(-1), /bron\.xml \(2\/2 toetsen afgerond\)/);
    assert.match(firstProgress.contents.at(-1), /BoToVa-toetsing afgerond/);
    assert.equal(firstProgress.removedAfter, 1800);
    assert.deepEqual(prints[0][1], [{ id: "_A", reason: "geen numerieke meetwaarde" }]);

    await helpers.openPreparedBotovaSikb(action);
    assert.equal(opened.length, 1, "manual preview reuses the same input node");
    assert.deepEqual(tree.selected, [opened[0].node]);
    assert.equal(posts.length, 2, "preview does not test");

    await helpers.toetsBotovaSikb(action, [101]);
    assert.equal(opened.length, 1, "a second source round reuses the input node");
    assert.equal(resultNodes[2].parent, opened[0].node);
    assert.equal(posts.length, 3);
    assert.equal(prepareCalls, 2, "equal source XML reuses the prepared input");
    assert.equal(hashCalls, 3, "equal source XML is not hashed again");

    activeResource = opened[0].args.params.resource;
    activeName = "BoToVa-heen.xml";
    activeNode = opened[0].node;
    sourceXml = preparedXml;
    await helpers.toetsBotovaSikb(action, [103]);
    assert.equal(opened.length, 1, "testing the prepared editor keeps its node");
    assert.equal(resultNodes[3].parent, activeNode);
    assert.equal(prepareCalls, 2, "a prepared editor is not normalized again");

    const first = deferred();
    const second = deferred();
    queuedResponses.push(first, second);
    const pending = helpers.toetsBotovaSikb(action, [12, 13]);
    await flush();
    const pendingProgress = toasts.filter(toast =>
        toast.options.content.includes("Bezig met toetsen...")).at(-1);
    const testingNode = activeNode;
    activeNode = node(99);
    tree.setSelection([activeNode]);
    assert.match(pendingProgress.contents.at(-1), /BoToVa-heen\.xml \(0\/2 toetsen afgerond\)/,
        "toast remains visible after another tree node is selected");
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
    assert.match(pendingProgress.contents.at(-1), /BoToVa-heen\.xml \(1\/2 toetsen afgerond\)/);
    assert(testingNode.classes.has("loading"));
    first.resolve("<!-> T12.xml\n<12/>");
    await pending;
    assert.match(pendingProgress.contents.at(-1), /BoToVa-heen\.xml \(2\/2 toetsen afgerond\)/);
    assert.equal(pendingProgress.removedAfter, 1800);
    assert.deepEqual(tree.selected, [activeNode], "all late results preserve the selected node");
    assert.equal(tree.focused, activeNode, "all late results preserve keyboard focus");
    activeNode = testingNode;
    assert(!activeNode.classes.has("loading"));

    activeNode.dirty = true;
    await helpers.toetsBotovaSikb(action, [12]);
    assert.equal(opened.length, 2, "editing the prepared input makes a new snapshot");
    assert.equal(resultNodes.at(-1).parent, opened[1].node);
    assert.equal(opened[1].node.parent, opened[0].node.parent);
    assert.notEqual(opened[0].args.params.resource.uri, opened[1].args.params.resource.uri);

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
    assert(opened[2].node.classes.has("loading"));
    parallelFirst.resolve("<!-> Parallel-T12.xml\n<12/>");
    await roundOne;
    assert(opened[2].node.classes.has("loading"), "one pending round keeps loading visible");
    parallelSecond.resolve("<!-> Parallel-T13.xml\n<13/>");
    await roundTwo;
    assert(!opened[2].node.classes.has("loading"));

    queuedResponses.push({ promise: Promise.resolve("BoToVa antwoord: MAX_SAMPLES_EXCEEDED") });
    await helpers.toetsBotovaSikb(action, [12]);
    assert.match(resultNodes.at(-1).uri, /BoToVa-fout-T12.*\.txt$/);
    assert.match(resultNodes.at(-1).text, /MAX_SAMPLES_EXCEEDED/);
    assert.equal(resultNodes.at(-1).selected, false);
    assert.equal(resultNodes.at(-1).parent, opened[2].node);
    assert.match(toasts.at(-1).contents.at(-1), /afgerond met fouten/);
    assert.match(helpers.renderBotovaTestingOverview(opened[2].node),
        /botova-overview-run error/);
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
    assert.equal(slowInput.parent, sourceDocument);
    assert(!slowInput.classes.has("loading"),
        "testing from the source clears loading when a result document is still opening");
    assert.match(toasts.filter(toast => toast.options.content.includes("Bezig met toetsen..."))
        .at(-1).contents.at(-1), /1\/1 toetsen afgerond/);
    slowNode.resolve(slowNode.value);
    await flush();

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
    assert.match(alerts.at(-1), /Resultaatformulier kon niet openen/);
    assert.match(helpers.renderBotovaTestingOverview(activeNode),
        /botova-overview-run error/);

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
    const timed = helpers.botovaTestingProgressToast(action, "bron.xml", [12, 13], {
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
    timed.start(0);
    elapsed = 65000;
    tick();
    assert.match(toasts.at(-1).contents.at(-1), /T12 <small[^>]*>\(1m 5s\)<\/small>/);
    timed.advance(0);
    timed.start(1);
    elapsed = 67000;
    tick();
    assert.match(toasts.at(-1).contents.at(-1), /T12 <small[^>]*>\(1m 5s\)<\/small>, T13 <small[^>]*>\(2s\)<\/small>/,
        "completed duration stays fixed while the next T-code runs");
    timed.finish("partial");
    assert(cancelled, "the timer stops on completion or error");
    assert.match(toasts.at(-1).contents.at(-1), /afgerond met fouten/);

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
}

run().catch(error => { console.error(error); process.exitCode = 1; });
