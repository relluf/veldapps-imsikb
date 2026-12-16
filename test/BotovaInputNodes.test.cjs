"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = fs.readFileSync("src/vcl-comps/Tabs$/Document.sikb.js", "utf8");
const section = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)));
const hash = "sha256:" + "a".repeat(64);
const uri = "veldoffice://onderzoek/document/731/BoToVa-heen-" + hash.slice(7) + ".zip/BoToVa-heen.xml";
let openings = 0;
const children = [];
const parent = { getControls: () => children, setExpandable() {} };
const tree = { setSelection(nodes) { this.selected = nodes; } };
const makeNode = (resource, editor) => ({
    resource, editor,
    getParent: () => parent,
    getTree: () => tree,
    vars: () => resource,
    getVar() { return { getForm: () => this.editor && { qs: () => this.editor } }; }
});
const action = {
    up: () => parent,
    bubble(event, options) {
        openings++;
        const node = makeNode(options.params.resource);
        children.push(node);
        queueMicrotask(() => options.callback_node(node));
    }
};
const open = new Function("DocumentContentReuse", "documentNameFor", "isBotovaInputResource",
    "markBotovaNodeExpandable", "nodeForComponent",
    "const botovaInputNodes = new WeakMap(); let botovaResultSequence = 0;\n" +
    section("function sikbTestingInputNodes(", "function reconcileBotovaTestingRuns(") +
    section("function botovaInputNodeReusable(", "function botovaResponseErrorText(") +
    section("async function openPreparedBotovaSikb(", "function toetsBotovaSikb(") +
    "return openPreparedBotovaSikb;")(
    { hashText: async () => hash }, () => "source.xml", resource => !!resource && /BoToVa-heen/.test(resource.uri), () => {}, action => action.up("vcl/ui/Node")
);

async function run() {
    const restored = makeNode({ uri });
    children.push(restored);
    assert.equal(await open(action, { xml: "<input/>" }, { hash }), restored,
        "a restored URI identifies the input before this session has populated its cache");
    assert.equal(openings, 0);
    assert.equal(tree.selected[0], restored);

    let editorXml = "<input/>";
    restored.editor = { getValue: () => editorXml, vars: () => true };
    assert.equal(await open(action, { xml: editorXml }, { hash, select: false }), restored,
        "a dirty marker with identical current XML does not require another node");
    editorXml = "<changed/>";
    const [first, second] = await Promise.all([
        open(action, { xml: "<input/>" }, { hash, select: false }),
        open(action, { xml: "<input/>" }, { hash, select: false })
    ]);
    assert.equal(first, second, "concurrent stale-cache replacement opens one node");
    assert.equal(openings, 1);
    assert.notEqual(first, restored, "different current XML remains a separate snapshot");
    assert.equal(editorXml, "<changed/>");
    assert.equal(tree.selected[0], restored, "background opening preserves selection");

    first._destroyed = true;
    const replacement = await open(action, { xml: "<input/>" }, { hash, select: false });
    assert.notEqual(replacement, first, "destroyed cached nodes cannot be reused");
    assert.equal(openings, 2);
    const recovered = await open(action, { xml: "<input/>" }, { hash, select: false, excludeNode: replacement });
    assert.notEqual(recovered, replacement, "the failed input explicitly being recovered cannot be reused");
    assert.equal(openings, 3);
    children.splice(children.indexOf(restored), 1);
    const alreadyRecovered = await open(action, { xml: "<input/>" }, { hash, select: false, excludeNode: replacement });
    assert.equal(alreadyRecovered, recovered, "recovery can reuse another matching healthy input");
    assert.equal(openings, 3);
    console.log("BoToVa input nodes reuse restored and unchanged XML and serialize stale-cache replacement.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
