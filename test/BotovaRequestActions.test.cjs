"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const start = source.indexOf("let botovaResultSequence = 0;");
const end = source.indexOf("function parseBotovaToetsingen", start);
assert.ok(start >= 0 && end > start);
const menu = source.slice(source.indexOf('("popup-toetsen-sikb")'), source.indexOf('("popup-validate-sikb")'));
assert.match(menu, /toetsen-aangepast-sikb" \}\],\s*\["vcl\/ui\/Element", \{ classes: "seperator botova-xml-separator" \}\],\s*\["vcl\/ui\/Button", \{ action: "prepare-botova-sikb"/);
assert.match(menu, /botova-xml-separator": "display:block;height:1px;border-top:1px/);
assert.match(source, /\("prepare-botova-sikb"\), \{\s*content: "BoToVa-heen\.xml\.\.\."/);

async function run() {
    const posts = [];
    const alerts = [];
    const toasts = [];
    const prints = [];
    const opened = [];
    const resultNodes = [];
    const queuedResponses = [];
    const node = number => ({ number, classes: new Set(),
        addClass(name) { this.classes.add(name); },
        removeClass(name) { this.classes.delete(name); },
        setExpandable(value) { this.expandable = value; }
    });
    const deferred = () => {
        let resolve, reject;
        const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
        return { promise, resolve, reject };
    };
    const flush = () => new Promise(resolve => setImmediate(resolve));
    let sourceXml = "<original/>";
    let preparedXml = "<prepared/>";
    let failure = null;
    let activeResource = null;
    let activeName = "bron.xml";
    let activeNode = node(0);
    let prepareCalls = 0;
    const normalizer = {
        prepare(xml) {
            prepareCalls++;
            assert.equal(xml, sourceXml);
            if(failure) throw failure;
            return {
                xml: preparedXml,
                stats: { removedOtherFeatures: 4, removedAnalyses: 2, removedInvalidAnalyses: 1,
                    removedDanglingReferences: 3,
                    addedLimitSymbols: 0, addedAlphanumericValues: 1 },
                omissions: [{ id: "_A", reason: "geen numerieke meetwaarde" }]
            };
        }
    };
    const session = { post(options) { posts.push(options); return queuedResponses.length ?
        queuedResponses.shift().promise : Promise.resolve("<!-> Toetsingsresultaat.xml\n<result/>"); } };
    const format = (template, ...values) => template.replace(/%[ds]/g, () => String(values.shift()));
    const helpers = new Function("BotovaRequestXml", "Session", "js", "req", "O", "documentNameFor",
        source.slice(start, end) + "; return { toetsBotovaSikb, openPreparedBotovaSikb };")(
        normalizer, session, { sf: format }, name => name, value => { resultNodes.push(value); return value; }, () => activeName);
    const loading = { show() {}, setTimeout() {} };
    const action = {
        app() { return { alert(message) { alerts.push(message); }, toast(message) { toasts.push(message); } }; },
        ud(selector) { return selector === "#ace" ? { getValue() { return sourceXml; } } : loading; },
        up() { return activeNode; },
        vars(name) { return name[0] === "resource" ? activeResource : { id: 42 }; },
        print(...args) { prints.push(args); },
        bubble(name, args) {
            const openedNode = node(opened.length + 1);
            opened.push({ name, args, node: openedNode });
            if(args.callback_node) queueMicrotask(() => args.callback_node(openedNode));
        }
    };

    const firstRound = helpers.toetsBotovaSikb(action, [12, 13]);
    assert.equal(opened.length, 1);
    assert.equal(posts.length, 0, "testing waits until its prepared XML node exists");
    await firstRound;
    assert.equal(posts.length, 2);
    assert.ok(posts.every(post => post.data === preparedXml));
    assert.ok(posts.every(post => post.headers["Content-Type"] === "application/xml"));
    assert.equal(sourceXml, "<original/>");
    assert.equal(toasts.length, 1);
    assert.deepEqual(prints[0][1], [{ id: "_A", reason: "geen numerieke meetwaarde" }]);
    assert.equal(opened.length, 1, "one prepared XML node groups the testing round");
    assert.equal(activeNode.expandable, true, "the source document shows a chevron for its prepared child");
    assert.equal(opened[0].args.params.resource.text, preparedXml);
    assert.equal(resultNodes.length, 2);
    assert.ok(resultNodes.every(result => result.parent === opened[0].node));
    assert.equal(opened[0].node.expandable, true, "the prepared input shows a chevron for result children");

    helpers.openPreparedBotovaSikb(action);
    assert.equal(opened.length, 2);
    assert.equal(opened[1].name, "openform");
    assert.equal(opened[1].args.params.resource.text, preparedXml);
    assert.match(opened[1].args.params.resource.uri, /\.xml$/);
    assert.equal(opened[1].args.params.instance.naam, "BoToVa-heen.xml");
    assert.equal(opened[1].args.params.instance.omschrijving, "BoToVa heen");
    assert.equal(opened[1].args.params.resource.botovaPrepared, true);
    assert.notEqual(opened[0].args.params.resource.uri, opened[1].args.params.resource.uri);
    assert.equal(posts.length, 2, "preparing a tab must not submit a BoToVa request");
    assert.equal(opened[1].node.expandable, undefined,
        "an input without result children is not marked expandable yet");

    activeResource = opened[1].args.params.resource;
    activeName = "BoToVa-heen.xml";
    activeNode = opened[1].node;
    sourceXml = preparedXml;
    await helpers.toetsBotovaSikb(action, [101]);
    assert.equal(opened.length, 2, "testing an existing BoToVa input must not open a second input node");
    assert.equal(resultNodes[2].parent, activeNode, "the result belongs under the current prepared XML node");
    assert.equal(activeNode.expandable, true, "the first result makes an existing input expandable");
    assert.equal(posts[2].data, sourceXml, "the visible prepared XML is submitted as-is");
    assert.equal(prepareCalls, 2, "an existing prepared XML is not prepared again");

    activeResource = Object.assign({}, activeResource, { botovaPrepared: undefined });
    await helpers.toetsBotovaSikb(action, [103]);
    assert.equal(opened.length, 2, "a prepared node created before the marker was added is reused too");
    assert.equal(resultNodes[3].parent, activeNode);

    const first = deferred();
    const second = deferred();
    queuedResponses.push(first, second);
    const pending = helpers.toetsBotovaSikb(action, [12, 13]);
    await flush();
    assert(activeNode.classes.has("loading"), "the prepared input node shows loading while requests run");
    assert.equal(resultNodes.length, 4);
    second.resolve("<!-> T13.xml\n<13/>");
    await flush();
    assert.equal(resultNodes.length, 5, "the first completed response opens before the other finishes");
    assert.equal(resultNodes[4].parent, activeNode);
    assert(activeNode.classes.has("loading"), "the node stays loading while another response is pending");
    first.resolve("<!-> T12.xml\n<12/>");
    await pending;
    assert.equal(resultNodes.length, 6);
    assert(!activeNode.classes.has("loading"), "loading clears after every response has settled");

    const rejected = deferred();
    const remaining = deferred();
    queuedResponses.push(rejected, remaining);
    const failedRound = helpers.toetsBotovaSikb(action, [101, 103]);
    await flush();
    rejected.reject(new Error("T101 mislukt"));
    await flush();
    assert(activeNode.classes.has("loading"), "one failed response does not clear loading while another runs");
    remaining.resolve("<!-> T103.xml\n<103/>");
    await assert.rejects(failedRound, /T101 mislukt/);
    assert(!activeNode.classes.has("loading"));
    assert.equal(resultNodes.length, 7, "a successful peer still opens after another response fails");

    const parallelFirst = deferred();
    const parallelSecond = deferred();
    queuedResponses.push(parallelFirst, parallelSecond);
    const roundOne = helpers.toetsBotovaSikb(action, [12]);
    const roundTwo = helpers.toetsBotovaSikb(action, [13]);
    await flush();
    parallelFirst.resolve("<!-> Parallel-T12.xml\n<12/>");
    await roundOne;
    assert(activeNode.classes.has("loading"), "a second round keeps the shared input node loading");
    parallelSecond.resolve("<!-> Parallel-T13.xml\n<13/>");
    await roundTwo;
    assert(!activeNode.classes.has("loading"), "loading clears when the last parallel round finishes");
    assert.equal(resultNodes.length, 9);

    sourceXml = "<original/>";
    activeResource = null;
    activeName = "bron.xml";
    await helpers.toetsBotovaSikb(action, [101]);
    assert.equal(opened.length, 3);
    assert.notEqual(opened[0].args.params.resource.uri, opened[2].args.params.resource.uri);
    assert.equal(resultNodes[9].parent, opened[2].node, "a later round from the original has its own input node");

    failure = new Error("Ongeldige SIKB XML");
    helpers.toetsBotovaSikb(action, [12]);
    assert.equal(alerts.at(-1), failure.message);
    assert.equal(posts.length, 11, "failed preparation must not submit a BoToVa request");
    assert.equal(opened.length, 3, "failed preparation must not open an XML node");
}

run().catch(error => { console.error(error); process.exitCode = 1; });
