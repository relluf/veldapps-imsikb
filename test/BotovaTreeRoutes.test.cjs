'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const sikb = fs.readFileSync('src/vcl-comps/Tabs$/Document.sikb.js', 'utf8');
const home = fs.readFileSync('/Users/ralph/Workspaces/veldoffice.nl/veldoffice-vcl-comps/src/vcl-comps/Home$/Onderzoek.js', 'utf8');
const treeSource = fs.readFileSync('/Users/ralph/Workspaces/cavalion.org/cavalion-vcl/src/prototypes/ui/forms/Home.tree.js', 'utf8').replace(/\r\n/g, '\n');
const sourceNode = (component) => component.up(Node);
class Node {
    constructor(owner) { this.owner = owner; this.children = []; this.data = {}; this.expanded = false; this._destroyed = false; }
    setVars(values) { Object.assign(this.data, values); }
    setVar(key, value) { this.data[key] = value; }
    getVar(key) { return this.data[key]; }
    vars(key, value) { if(Array.isArray(key)) key = key[0]; if(arguments.length > 1) this.data[key] = value; return this.data[key]; }
    setParent(parent) { this.parent = parent; parent.children.push(this); }
    getParent() { return this.parent; }
    getControls() { return this.children; }
    getTree() { return tree; }
    set(properties) { Object.entries(properties).forEach(([k,v]) => k === 'parent' ? this.setParent(v) : this[k] = v); }
    setText(value) { this.text = value; }
    setExpandable(value) { this.expandable = value; }
    setExpanded(value) { this.expanded = value; }
    isVisible() { return true; }
    addClass() {} removeClass() {} addClasses() {} hasClass() { return false; }
    override() {} update(callback) { if(callback) callback(); }
    getUri() { return '/'; }
}
Node.prototype.set = function(props) { Object.entries(props).forEach(([k,v]) => k === 'parent' ? this.setParent(v) : this[k] = v); };
class CloseableNode extends Node {}
class FormContainer {
    constructor(node) { this.node = node; }
    setFormUri() {} setFormParams() {} setVisible() {} setParent() {} on() {} getForm() { return null; }
}
const tree = { selection: [], setSelection(value) { this.selection = value; } };
const start = treeSource.indexOf('\tonMessage: function(name, message, sender) {');
const finish = treeSource.indexOf('\n\t}\n}, [', start);
const onMessage = new Function('require', 'window', 'return ' + treeSource.slice(start + '\tonMessage: '.length, finish + '\n\t}'.length))(
    name => name === 'vcl/ui/Node-closeable' ? CloseableNode : FormContainer, {});
const opener = { getScope: () => ({ tree, client: {} }), vars: () => '', bubble(_name, opts) { return onMessage.call(this, 'openform', opts); } };
const openStart = sikb.indexOf('async function openPreparedBotovaSikb(');
const openEnd = sikb.indexOf('function toetsBotovaSikb(', openStart);
const open = new Function('DocumentContentReuse', 'documentNameFor', 'findPreparedBotovaInput', 'botovaInputNodeReusable',
    'markBotovaNodeExpandable', 'nodeForComponent', 'const botovaInputNodes = new WeakMap(); let botovaResultSequence = 0;\n' +
    sikb.slice(openStart, openEnd) + '; return openPreparedBotovaSikb;')(
    { hashText: async () => 'sha256:' + 'a'.repeat(64) }, () => 'source.xml', () => null, () => false,
    node => node.setExpandable(true), sourceNode);
const providerStart = home.indexOf('\tonNodesNeeded: function() {');
const providerEnd = home.indexOf('\n\t}\n};', providerStart);
const providerMethod = new Function('Resources', 'Nodes_scenario_io', 'JSZip', 'batchNodeInsertions', 'js',
    'return (' + home.slice(providerStart + '\tonNodesNeeded: '.length, providerEnd + '\n\t}'.length) + ');')(
    { list: async () => [{ name: 'source.xml', uri: 'file://source.xml' }] },
    { normalizeResourcesForTree: resources => resources, isIgnoredResource: () => false, isExpandableResource: () => false,
      isDocumentResource: () => false, isDirectoryEntry: () => false, getResourceByteSize: () => null,
      copyPackageEntry: resource => ({ ...resource }), getResourceNodeText: resource => resource.name },
    {}, (_parent, callback) => callback(), { normalize: (_base, path) => path, sf: (_format, part) => part });
const openDocStart = home.indexOf('\t\tconst openDoc = (doc, opts) => {');
const openDocEnd = home.indexOf('\n\t\tthis.vars("openDoc", openDoc);', openDocStart);
const scenario = { SELECTOR_PARENT_NODE: '#node_document', isExpandableResource: () => false,
    isDocumentResource: () => false, isDirectoryEntry: () => false, getResourceByteSize: () => null };
const openDoc = new Function('Nodes_scenario_io', 'VO', 'js', 'MapState', 'enableDocumentNodeDragging',
    'selectDocumentNode', 'root', 'return function(){' + home.slice(openDocStart, openDocEnd) + '; return openDoc;}.call(root);')(
    scenario, { em: { toInstance: doc => doc } }, { sf: () => 'Tabs<Document>', nameOf: doc => doc.naam },
    { scheduleCapture() {} }, () => {}, () => { throw Error('background result selected'); }, opener);
(async () => {
    for(const route of ['import-export', 'documenten']) {
        let source, parent;
        if(route === 'documenten') {
            const folder = new Node(opener); parent = folder; folder.vars('resource', { uri: 'file://folder' });
            await providerMethod.call(folder);
            source = folder.children[0];
            assert(!(source instanceof CloseableNode), 'the resource provider may create a regular node');
        } else {
            const imported = new CloseableNode(opener); parent = imported;
            onMessage.call(opener, 'openform', { uri: 'Tabs<Document>', parent: imported,
                activate: false, lazyLoad: true, expandParent: false, expandNode: false,
                callback_node(node) { source = node; } });
            assert(source instanceof CloseableNode, 'import/export source uses the shared form opener');
        }
        assert.equal(source.parent, parent);
        const action = { up(ctor) { return ctor === Node ? source : parent; }, bubble: opener.bubble.bind(opener) };
        const input = await open(action, { xml: '<input/>' }, { hash: 'sha256:' + 'a'.repeat(64), select: false });
        assert.equal(input.parent, source, route + ': prepared input belongs to selected XML');
        assert.equal(source.expanded, false, route + ': pending preserves closed source');
        assert.equal(input.expanded, false, route + ': pending input remains closed');
        source.setExpanded(true);
        source.setExpanded(false); // the user's most recent choice during the request
        const result = await openDoc({ naam: 'Toetsingsresultaat.xml', resource_: { name: 'Toetsingsresultaat.xml', uri: '/result.xml' } },
            { parent: input, selected: false, capture: false, expandParent: false, expandNode: false });
        assert.equal(result.parent, input);
        assert.equal(source.expanded, false, route + ': completion preserves closed source');
        assert.equal(input.expanded, false, route + ': result insertion keeps input closed');
        source.setExpanded(true); // user's later deliberate choice
        await openDoc({ naam: 'result-2.xml', resource_: { name: 'result-2.xml', uri: '/result-2.xml' } },
            { parent: input, selected: false, capture: false, expandParent: false, expandNode: false });
        assert.equal(source.expanded, true, route + ': later user expansion survives');
    }
    console.log('BoToVa tree: both resource-provider and direct-open routes retain parent and input expansion');
})().catch(error => { console.error(error); process.exitCode = 1; });
