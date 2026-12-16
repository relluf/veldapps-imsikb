'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const shared = fs.readFileSync('/Users/ralph/Workspaces/veldoffice.nl/veldoffice-vcl-comps/src/cavalion-blocks/veldapps/OpenLayers.js', 'utf8');
const testing = fs.readFileSync('src/ol/layers/Testing.js', 'utf8');
const control = fs.readFileSync('/Users/ralph/Workspaces/cavalion.org/cavalion-vcl/src/Control.js', 'utf8');
const nodeSource = fs.readFileSync('/Users/ralph/Workspaces/cavalion.org/cavalion-vcl/src/ui/Node.js', 'utf8').replace(/\r\n/g, '\n');
const treeSource = fs.readFileSync('/Users/ralph/Workspaces/cavalion.org/cavalion-vcl/src/ui/Tree.js', 'utf8').replace(/\r\n/g, '\n');
const section = (source, start, end) => {
    const a = source.indexOf(start), b = source.indexOf(end, a);
    assert(a >= 0 && b > a, start);
    return source.slice(a, b);
};
const visibility = new Function(section(testing, 'const testingVisibilityClick =', 'const worstTestingAssessment =') + '; return testingVisibilityClick;')();
const groupSyncCode = section(shared, 'const hasUncheckedLayerGroupAncestor =', 'const applyMapLayerState =');
const setters = section(shared, 'var forEachLayerNode = (node, callback) => {', 'var setDescendantLayerNodesChecked =');
const handler = section(shared, 'onTap(evt) {\n\n\t\t\t\t\tvar node =', '\n\t\t\t},\n\t\t\t\tonDblClick(evt)');
const update = section(shared, 'const updateLayerNodeControl =', 'const updateLayerSummaryLegend =');
const clickCode = section(control, '\t\t\tonclick: function(evt) {', '\n\t\t\tondblclick: function(evt) {').replace(/^\s*onclick:\s*/, '').replace(/,\s*$/, '');
const nodeClickCode = section(nodeSource, '\t\t\tonclick: function(evt, force) {', '\n\t\t\tondblclick: function(evt) {').replace(/^\s*onclick:\s*/, '').replace(/,\s*$/, '');
const controlClick = new Function('return (' + clickCode + ');')();
const nodeClick = new Function('return (' + nodeClickCode + ');')();
class TreeNode {}
const treeDispatchCode = section(treeSource, 'dispatchChildEvent: function (component, name, evt, f, args) {',
    '\n            loaded: function() {').replace(/^dispatchChildEvent:\s*/, '').replace(/,\s*$/, '');
const treeDispatch = new Function('Node', 'HtmlElement', 'return (' + treeDispatchCode + ');')(
    TreeNode, { getAbsoluteRect: () => ({ left: 0, width: 10, top: 0, height: 10 }) });
const tree = { inherited: () => true, setSelection(nodes) { this.selection = nodes; } };
const values = [];
const collection = { getArray: () => values, insertAt(index, item) { values.splice(index, 0, item); },
    remove(item) { const i = values.indexOf(item); if(i >= 0) values.splice(i, 1); } };
const map = { getLayers: () => collection };
const rootFeatures = { children: [], vars() {}, getControls() { return this.children; }, getParent: () => null };
const rootLayers = { children: [], vars() {}, getControls() { return this.children; }, getParent: () => null };
let captured = 0, labelActions = 0;
function makeNode(parent, config, checked) {
    const data = { layer: config };
    const input = { checked: !!checked, disabled: false, indeterminate: false,
        classList: { contains: () => false }, matches: () => false };
    const ol = { visible: true, getVisible() { return this.visible; }, setVisible(value) { this.visible = value; }, changed() {} };
    data.ol = ol;
    const node = Object.assign(new TreeNode(), { parent, children: [], input, ol, _nodes: { icon: {} },
        _node: { down(selector) { return selector === 'input' ? input : null; } },
        getNode() { return { qs: selector => selector === 'input' ? input : null }; },
        getParent() { return this.parent; }, getControls() { return this.children; },
        hasVar(name) { return Object.prototype.hasOwnProperty.call(data, name); },
        vars(path, value) {
            const keys = (Array.isArray(path) ? path[0] : path).split('.'); let current = data;
            for(let i = 0; i < keys.length - 1; i++) {
                if(arguments.length > 1 && !current[keys[i]]) current[keys[i]] = {};
                current = current && current[keys[i]];
                if(!current) return undefined;
            }
            if(arguments.length > 1) current[keys.at(-1)] = value;
            return current[keys.at(-1)];
        },
        isExpandable: () => false, isEnabled: () => true,
        fire(name, args) { if(name === 'onTap') return tap.call(this, args[0]); },
        dispatch(name, event) { if(name === 'tap') return this.fire('onTap', [event]); },
        inherited(args) { return controlClick.call(this, ...args); },
        udr(selector) { return selector === '#root-features' ? rootFeatures : rootLayers; }
    });
    parent.children.push(node);
    if(checked && !config.fixed) values.push(ol);
    return node;
}
const host = { udr: selector => selector === '#root-features' ? rootFeatures : rootLayers };
const createHandler = new Function('map', 'group', 'rootFeatures', 'rootLayers', 'host', 'isCloseClick',
    'isLayerCountElement', 'propagateChange', 'scheduleLayerCountUpdate', 'getLayerInsertIndex',
    'uncheckExclusiveLayerNodes', 'setDescendantLayerNodesChecked', 'documentUriOfLayerNode',
    'executeLayerTreeClickAction', 'mapStateOf',
    update + '\n' + groupSyncCode + '\n' +
    section(shared, 'const hasDescendantLayerNode =', 'const fitLayerGroupNode =') + '\n' +
    'const layerNodeKey = node => node.vars("layer").name;\n' + setters + '\n' +
    'return { tap: function(evt) {' + handler.slice('onTap(evt) {'.length) + '\n}, sync: syncLayerGroupCheckboxes };');
const impl = createHandler(map, { getLayers: () => collection }, rootFeatures, rootLayers, host, () => false,
    (_node, target) => target.classList.contains('count'), () => {}, () => {}, (_root, _node, layers) => layers.getArray().length,
    () => {}, () => { throw Error('user toggle must retain radio selection'); }, () => null,
    () => { labelActions++; }, () => ({ scheduleCapture() { captured++; } }));
const tap = impl.tap;
const doc = makeNode(rootFeatures, { name: 'document', group: { checked: true } }, false);
const test = (name, checked) => {
    const parent = makeNode(doc, { name, checked, runtime: true, workspace: { layerType: 'testing' }, onVisibilityClick: visibility }, checked);
    const depth = makeNode(parent, { name: 'ground', checked: true, fixed: true }, true);
    const radio = makeNode(depth, { name: 'metals', checked: true, fixed: true }, true);
    return { parent, depth, radio };
};
const a = test('T101', true), b = test('T104', false), c = test('T117', false);
a.parent.expanded = false; b.parent.expanded = true; c.parent.expanded = false;
const otherDoc = makeNode(rootFeatures, { name: 'other', group: { checked: true } }, false);
const other = makeNode(otherDoc, { name: 'T130', checked: true, runtime: true, workspace: { layerType: 'testing' }, onVisibilityClick: visibility }, true);
const bore = makeNode(doc, { name: 'Boringen', checked: true, runtime: true }, true);
function userClick(node, modifiers = {}, label = false) {
    if(node.input.disabled) throw Error('disabled checkbox cannot receive a real user click');
    const target = label ? { classList: { contains: name => name === 'label' }, matches: () => false } : node.input;
    if(!label) node.input.checked = !node.input.checked; // browser checkbox pre-activation
    const event = { target, isTrusted: true, clientX: 99, clientY: 99,
        preventDefault() { throw Error('do not reverse native checkbox activation'); }, stopPropagation() {}, ...modifiers };
    treeDispatch.call(tree, node, 'click', event);
    nodeClick.call(node, event);
    assert.equal(tree.selection[0], node, 'the VCL tree selection route does not swallow the click');
}
function states() { return [a,b,c].map(item => [item.parent.input.checked, values.includes(item.parent.ol), item.parent.input.disabled]); }
impl.sync(rootFeatures);
assert.deepEqual(states(), [[true,true,false],[false,false,false],[false,false,false]], 'sync must treat testing layers as atomic despite selected child radios');
userClick(b.parent);
assert.deepEqual(states(), [[false,false,false],[true,true,false],[false,false,false]]);
assert(a.radio.ol.visible && b.radio.ol.visible, 'sibling switches retain underlying radio choices');
userClick(c.parent, { shiftKey: true }, true);
assert.deepEqual(states(), [[false,false,false],[true,true,false],[true,true,false]]);
userClick(b.parent, { altKey: true });
assert.deepEqual(states(), [[true,true,false],[true,true,false],[false,false,false]]);
assert(values.includes(other.ol) && values.includes(bore.ol), 'other document and ordinary layer remain untouched');
assert.deepEqual([a.parent.expanded, b.parent.expanded, c.parent.expanded], [false, true, false],
    'manual visibility clicks do not rewrite user-selected expansion');
doc.vars('layer.group.checked', false);
impl.sync(rootFeatures);
assert(states().every(state => !state[2]), 'a parent previously switched off must not disable testing inputs');
userClick(c.parent);
assert.equal(doc.vars('layer.group.checked'), true, 'choosing a testing layer reactivates its document group');
assert.deepEqual(states(), [[false,false,false],[false,false,false],[true,true,false]]);
const mapStateSource = fs.readFileSync('/Users/ralph/Workspaces/veldoffice.nl/veldoffice-js/src/veldoffice/Onderzoek/MapState.js', 'utf8');
const checkedOf = new Function(section(mapStateSource, 'const checkedOf =', 'const expandedOf =') + '; return checkedOf;')();
assert.deepEqual([a,b,c].map(item => checkedOf(item.parent)), [false, false, true],
    'the actual MapState reader captures the same selection as the map and checkboxes');
userClick(c.parent);
impl.sync(rootFeatures);
assert.deepEqual(states(), [[false,false,false],[false,false,false],[false,false,false]],
    'clicking the last checked test clears the selection through the native checkbox route');
assert.deepEqual([a,b,c].map(item => checkedOf(item.parent)), [false, false, false],
    'workspace capture records the empty selection');
assert(c.radio.ol.visible && values.includes(other.ol) && values.includes(bore.ol));
userClick(c.parent, {}, true);
assert.deepEqual(states(), [[false,false,false],[false,false,false],[true,true,false]],
    'an ordinary label click selects a test again');
const before = states();
tap.call(c.parent, { target: { classList: { contains: name => name === 'label' } }, preventDefault() {}, stopPropagation() {} });
assert.deepEqual(states(), before, 'synthetic reveal has no exclusive-click side effect');
assert.equal(labelActions, 1);
assert.equal(captured, 6);
{
    const parent = { children: [], getControls() { return this.children; } };
    const created = [];
    const layerNeeded = { execute(event) {
        const layer = event.layer;
        const node = { config: layer, vars(key) { return key === 'layer' ? layer : undefined; },
            on() {}, getNode() { return { qs: () => null }; } };
        if(event.parent === parent) parent.children.push(node);
        created.push(node);
        return node;
    } };
    const add = new Function('createLayerForItems', 'testingLayerKeyForItems', 'testingDocumentUrisForItems',
        'defaultParamGroupForDepth', 'cleanupLegacyTestingNodes', 'documentPathForInfo', 'testingLegendForFeatures',
        'testingVisibilityClick', 'updateTestingLegendSummaries', 'renderedTestingCounts',
        section(testing, 'const addToMap =', '\n\treturn {') + '; return addToMap;')(
        () => ({ layer: {}, rootSource: {}, rootFeatures: [{}], depthItems: [] }),
        () => 'key', () => [], () => null, () => {}, () => [], () => [], visibility, () => {},
        () => ({ total: 0, depths: new Map() }));
    const ol = { qs: () => layerNeeded, vars: () => ({}) };
    for(let i = 0; i < 4; i++) add(ol, {}, [{}], { parent });
    assert.deepEqual(created.map(node => node.config.checked), [true, false, false, false],
        'the first newly added test is the sole default selection');
    assert.deepEqual(created.map(node => node.config.expanded), [true, false, false, false],
        'only the initially visible test is expanded');
    parent.children[0].config.checked = false;
    parent.children[1].config.checked = true;
    parent.children[2].config.checked = true;
    add(ol, {}, [{}], { parent });
    assert.deepEqual(created.map(node => node.config.checked), [false, true, true, false, false],
        'adding another test preserves an existing deliberate multiple selection');
    add(ol, {}, [{}], { parent, checked: true, expanded: false, restored: true });
    assert.equal(created.at(-1).config.checked, true, 'an explicitly restored checked state is honored');
    assert.equal(created.at(-1).config.expanded, false, 'a deliberate collapsed state is honored');
    const disabledParent = { children: [], getControls() { return this.children; },
        vars: key => key === 'layer.group.checked' ? false : undefined };
    const execute = layerNeeded.execute;
    layerNeeded.execute = function(event) {
        const result = execute.call(this, event);
        if(event.parent === disabledParent) disabledParent.children.push(result);
        return result;
    };
    add(ol, {}, [{}], { parent: disabledParent });
    assert.equal(created.at(-1).config.expanded, false,
        'a test hidden by its document group does not start expanded');
}
console.log('BoToVa tree UI contract: VCL click, native checkbox, nested group sync and one initial selection passed');
