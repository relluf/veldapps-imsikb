const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync('src/vcl-comps/Tabs$/Document.sikb.js', 'utf8');
// Use the VCL connection/listener contract rather than a permissive on/off stub.
const vclRoot = path.resolve(__dirname, '../../../cavalion.org/cavalion-vcl/src');
const jsRoot = path.resolve(__dirname, '../../../cavalion.org/cavalion-js/src/js');
let Method, Listeners;
new Function('define', fs.readFileSync(path.join(jsRoot, 'Method.js'), 'utf8'))(
    (_deps, factory) => { Method = factory({ id: 'js/Method' }, { methods: [] }); });
const defineClass = (_require, spec) => {
    const Type = spec.prototype.constructor;
    Object.assign(Type.prototype, spec.prototype);
    return Type;
};
new Function('define', fs.readFileSync(path.join(vclRoot, 'Listeners.js'), 'utf8'))(
    factory => { Listeners = factory(name => ({ 'js/defineClass': defineClass,
        'js': { keys: Object.keys }, 'js/Method': Method })[name]); });
const componentSource = fs.readFileSync(path.join(vclRoot, 'Component.js'), 'utf8');
const onStart = componentSource.indexOf('            on: function (listeners, asIs) {');
const onEnd = componentSource.indexOf('            hook: function(method, callback) {', onStart);
assert(onStart >= 0 && onEnd > onStart);
const componentListeners = new Function('Listeners', 'return ({' +
    componentSource.slice(onStart, onEnd) + '});')(Listeners);
{
    const readyStart = source.indexOf('async function parsedSikbDocumentForNodeReady(');
    const readyEnd = source.indexOf('function parsedSikbDocumentsFor(', readyStart);
    assert(readyStart >= 0 && readyEnd > readyStart);
    let result = null, created = 0, loaded = 0, localScope;
    const resource = { uri: 'local-result.xml' };
    const control = {
        getForm() { return result && { vars: key => key === 'parser-document-ready' ? Promise.resolve() : null }; },
        forceLoad() { loaded++; result = { result: { testing: true } }; }
    };
    const lazyNode = {
        vars(key, value) {
            if(key === 'resource') return resource;
            if(key === 'document.loading.scope' && arguments.length > 1) localScope = value;
            return null;
        }, getVar: () => null, scope: () => ({ node: 'lazy-result' }),
        apply(method, args) {
            assert.equal(method, 'vcl/ui/Node.getControl');
            assert.equal(args[0].node, 'lazy-result');
            assert.equal(localScope, 'local', 'node scope is set before lazy form construction');
            assert.equal(resource.loadingScope, 'local', 'the result resource uses local loading');
            created++;
            return control;
        }
    };
    const ready = new Function('parsedSikbDocumentForNode', source.slice(readyStart, readyEnd) +
        '; return parsedSikbDocumentForNodeReady;')(() => result);
    ready(lazyNode, { loadingScope: 'local' }).then(parsed => {
        assert.equal(parsed, result, 'the previously lazy result becomes available to map replay');
        assert.equal(created, 1);
        assert.equal(loaded, 1);
        console.log('SIKB lazy result: background form creation and local parse passed');
    }).catch(error => { console.error(error); process.exitCode = 1; });
}
const start = source.indexOf('async function nestedSikbTestingDocuments(');
const end = source.indexOf('let botovaResultSequence', start);
assert(start >= 0 && end > start);
{
    const restoreStart = source.indexOf('async function restoreSikbBotovaMap(');
    const restoreEnd = source.indexOf('async function recreateSikbBotovaInput(', restoreStart);
    assert(restoreStart >= 0 && restoreEnd > restoreStart);
    const children = [{ uri: 'Toetsingsresultaat-T101.xml' },
        { uri: 'Toetsingsresultaat-T101-log.xml' }];
    let options;
    const restore = new Function('showSikbOnMap', restoreStart >= 0 ?
            source.slice(restoreStart, restoreEnd) + '; return restoreSikbBotovaMap;' : '')(
        (_action, mode, evt) => { assert.equal(mode, 'testing'); options = evt; return 17; });
    const sourceDocument = { result: { source: true } };
    const replay = restore({ down: () => ({}), getControls: () => children },
        ['T101', 'T104', 'T130'], sourceDocument);
    replay.then(count => {
        assert.equal(count, 17);
        assert.deepEqual(options.botovaMapSignatures, ['T101', 'T104', 'T130']);
        assert.equal(options.sourceDocument, sourceDocument);
        assert.equal(options.testingDocuments, undefined,
            'the map action itself filters and loads result nodes; logs cannot block replay');
        console.log('SIKB replay: result selection stays with the existing map action');
    }).catch(error => { console.error(error); process.exitCode = 1; });
}
function node(uri, children = []) {
    const values = { resource: { uri } };
    const n = { uri, children, getControls() { return this.children; }, getParent() { return this.parent; },
        vars(key, value) {
            if(arguments.length > 1) return this.setVar(key, value);
            return values[Array.isArray(key) ? key[0] : key];
        },
        setVar(key, value) { values[key] = value; return value; },
        setVars(newValues) { Object.assign(values, newValues); },
        insertControl() {}, removeControl() {},
        emit(method, ...args) { return this[method](...args); },
        listenerCount() { return this._listeners ? Object.keys(this._listeners._listeners).length : 0; }
    };
    Object.assign(n, componentListeners);
    children.forEach(child => child.parent = n);
    return n;
}
const first = node('Toetsingsresultaat-T101-a.xml');
const second = node('renamed-result.xml');
const log = node('Toetsingsresultaat-T101-log-a.xml');
const error = node('BoToVa-fout-T101-a.txt');
const validation = node('validation.xml');
const input = node('BoToVa-heen.xml', [first, second, log, error, validation]);
const sourceNode = node('source.xml', [input]);
const foreign = node('other.xml', [node('Toetsingsresultaat-T130.xml')]);
const docs = new Map([[first, { node: first, result: { testing: true } }],
    [second, { node: second, result: { testing: true } }],
    [validation, { node: validation, result: { testing: true, type: 'sikb/validatieresultaat/1' } }]]);
const reads = [], mapped = new Set(), calls = [], controls = {}, toasts = [];
const lateDocuments = new Map();
let classificationCalls = 0;
let documentLayers = 0;
const OL = { vars: () => ({}), ud: () => ({ execute() {} }) };
const result = { source: true };
const action = { node: sourceNode, result, vars() { return this.result; }, up: () => ({}), ud: () => ({ udr: () => OL }),
    app: () => ({ toast: item => toasts.push(item.content) }) };
const deps = {
    botovaTestingRuns: new WeakMap(),
    botovaChildUri: n => n.uri,
    documentRootForNode: n => n.form || null,
    parsedSikbDocumentForNodeReady: async n => {
        reads.push(n);
        return lateDocuments.has(n) ? lateDocuments.get(n) : docs.get(n) || null;
    },
    isSikbTestingResult: result => { classificationCalls++; return !!result.testing; },
    nodeForComponent: component => component.node || sourceNode,
    addSikbTestingLayersToMap: async (_ol, _action, _result, _info, options) => {
        calls.push(options); options.testingDocuments.forEach(doc => mapped.add(doc.node.uri));
        return { count: options.testingDocuments.length, info: options.sourceDocument.info };
    },
    sikbLocale: key => key,
    yieldSikbPreviewPaint: async () => {}, sikbModelOfResult: () => {},
    isAltEvent: () => false, activateSikbMapSection: () => {},
    documentMapInfoFor: component => ({ name: component.node === input ? 'BoToVa-heen.xml' : 'source.xml' }),
    SikbDocumentLayers: { addToMap() { documentLayers++; return 1; } },
    sikbMapLayerKeysForMode: () => [], MapState: { scheduleCapture() {} },
    documentUriFor: () => 'source.xml', js: { sf: (format, name) => format.replace('%H', name) }
};
const api = new Function(...Object.keys(deps), source.slice(start, end) +
    '; return { collect: nestedSikbTestingDocuments, menu: syncNestedSikbTestingMenu, watch: watchNestedSikbTestingMenu, stop: stopWatchingNestedSikbTestingMenu, show: showSikbOnMap, remember: rememberSikbTestingNode, runs: botovaTestingRuns };')(...Object.values(deps));
const popup = { ud(selector) { if(selector === '#activate-document-facet') return action;
    return controls[selector] || (controls[selector] = { setVisible(v) { this.visible = v; }, setContent(v) { this.content = v; } }); } };
const popupStart = source.indexOf('["vcl/ui/Popup", ("popup-show-on-map-sikb"), {');
const popupEnd = source.indexOf('    }, [', popupStart);
assert(popupStart >= 0 && popupEnd > popupStart);
const popupMethods = new Function('watchNestedSikbTestingMenu', 'stopWatchingNestedSikbTestingMenu',
    'return ({' + source.slice(source.indexOf('onPopup()', popupStart), popupEnd) + '});')(api.watch, api.stop);
Object.assign(popup, popupMethods);
const mark = n => api.remember(n, true);
(async () => {
    const nested = await api.collect(sourceNode);
    assert.deepEqual(nested.documents.map(doc => doc.node), [first, second], 'actual parsed results, including renamed documents');
    assert(!reads.includes(log) && !reads.includes(error) && !reads.includes(foreign.children[0]));
    reads.length = 0;
    classificationCalls = 0;
    popup.onPopup();
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false, 'unknown XML is not assumed to be a result');
    api.runs.set(input, [{ files: [{ kind: 'log', node: log }] }]);
    popup.onPopup();
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false, 'a registered log alone is not a result');
    api.runs.set(input, [{ files: [{ kind: 'result', node: first }] }]);
    popup.onPopup();
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false, 'a filename-derived registration is not a classified result');
    api.runs.set(input, [{ files: [{ kind: 'result', node: first, text: 'already available response' }] }]);
    popup.onPopup();
    assert.equal(controls['#show-sikb-testing-on-map'].visible, true, 'existing result registrations are immediately used');
    api.runs.delete(input);
    popup.onPopup();
    const recordStart = source.indexOf('function recordBotovaRunFiles(');
    const recordEnd = source.indexOf('function escapeBotovaToastText(', recordStart);
    assert(recordStart >= 0 && recordEnd > recordStart);
    const record = new Function('botovaRunFinished', 'normalizeBotovaResultNode', 'rememberSikbTestingNode',
        'refreshBotovaTestingOverview', 'reorderBotovaRoundNodes', 'botovaResponseErrorText',
        source.slice(recordStart, recordEnd) + '; return recordBotovaRunFiles;')(
        () => {}, value => value, api.remember, () => {}, () => {}, error => String(error));
    record(input, { files: [] }, [
        { kind: 'result', node: Promise.resolve(first), uri: first.uri },
        { kind: 'log', node: Promise.resolve(log), uri: log.uri }
    ], false, [], 0, { app: () => ({ alert() {} }), print() {} });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(log.vars('sikb.map.testingResult'), undefined, 'response logs are never marked as results');
    assert.deepEqual(reads, [], 'opening and updating the real popup never loads or parses a document');
    assert.equal(classificationCalls, 0, 'menu opening never scans a parsed XML model to classify it');
    assert.equal(controls['#show-sikb-testing-on-map'].visible, true);
    assert.equal(controls['#show-sikb-document-on-map'].content, '-map-document-with-testing');
    first.setVars({ resource: { uri: first.uri, replacement: true } });
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false, 'replaced resource invalidates old classification');
    mark(second);
    assert.equal(controls['#show-sikb-testing-on-map'].visible, true, 'classification updates an already open menu');
    input.children = [log, error, validation]; input.emit('removeControl');
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false, 'removing the last result updates the open menu');
    const late = node('late-import.xml');
    late.parent = input;
    input.children.push(late); input.emit('insertControl');
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false, 'an unclassified import stays hidden');
    await Promise.resolve();
    mark(late);
    assert.equal(controls['#show-sikb-testing-on-map'].visible, true, 'normal later classification updates the open menu');
    input.children.splice(input.children.indexOf(late), 1); input.emit('removeControl');
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false);
    input.children = [first, second, log, error, validation]; input.emit('insertControl');
    assert.equal(controls['#show-sikb-testing-on-map'].visible, true);
    popup.onClose();
    assert.equal(input.listenerCount(), 0, 'closing the menu removes its listeners');
    action.node = foreign;
    popup.onPopup();
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false, 'another source does not inherit status');
    mark(foreign.children[0]);
    assert.equal(controls['#show-sikb-testing-on-map'].visible, true);
    popup.onClose();
    action.node = foreign.children[0];
    popup.onPopup();
    assert.equal(controls['#show-sikb-testing-on-map'].visible, true, 'a standalone result retains its map choice');
    assert.equal(controls['#show-sikb-document-on-map'].content, '-map-document-all');
    popup.onClose();
    action.node = sourceNode;
    await api.show(action, 'document');
    await api.show(action, 'document');
    assert.equal(documentLayers, 2, 'repeating the document route still inspects newly nested tests');
    assert.deepEqual([...mapped], [first.uri, second.uri], 'stable identities do not duplicate results');
    assert.equal(calls.length, 2);
    assert(calls.every(call => call.sourceDocument.node === sourceNode && call.inputNode === input &&
        call.exactTestingDocuments && call.testingDocuments.length === 2));
    await api.show(action, 'testing');
    assert.equal(documentLayers, 2, 'the separate testing action does not add ordinary document layers');
    const savedSource = { node: sourceNode, result, info: { uri: 'source.xml' } };
    action.node = input;
    action.result = { input: true };
    await api.show(action, 'testing', { restored: true, sourceDocument: savedSource,
        botovaMapSignatures: ['T101'] });
    assert.equal(calls.at(-1).sourceDocument, savedSource,
        'workspace replay keeps the mapped source rather than substituting the BoToVa input');
    assert.equal(calls.at(-1).inputNode, input);
    assert.equal(calls.at(-1).exactTestingDocuments, true);
    const expected = [
        ['T101', 'T104', 'T130'], ['T101', 'T117'], ['T12'],
        ['T101', 'T104', 'T129', 'T130']
    ];
    const executed = [
        expected[0], ['T101', 'T116', 'T117'], ['T12', 'T13'], expected[3]
    ];
    const sources = expected.map((signatures, index) => {
        const results = executed[index].map(signature => node(
            'Toetsingsresultaat-' + signature + '-source' + index + '.xml'));
        results.forEach(resultNode => docs.set(resultNode, {
            node: resultNode, result: { testing: true }
        }));
        const logNode = node('Toetsingsresultaat-T101-log-source' + index + '.xml');
        const inputNode = node('BoToVa-heen-' + index + '.xml', results.concat(logNode));
        const sourceNode = node('source-' + index + '.xml', [inputNode]);
        return { signatures, results, logNode, inputNode, sourceNode };
    });
    let releaseLate;
    lateDocuments.set(sources[2].results[0], new Promise(resolve => { releaseLate = resolve; }));
    reads.length = 0;
    const before = calls.length;
    const restores = sources.map(entry => {
        const localAction = Object.assign({}, action, { node: entry.inputNode, result: { input: true } });
        return api.show(localAction, 'testing', { restored: true,
            sourceDocument: { node: entry.sourceNode, result: { source: true },
                info: { uri: entry.sourceNode.uri } },
            botovaMapSignatures: entry.signatures });
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(calls.length - before, 3,
        'three independent documents map while one result is still parsing');
    assert(sources.every(entry => !reads.includes(entry.logNode)),
        'a log form is never loaded as a test result');
    releaseLate(docs.get(sources[2].results[0]));
    await Promise.all(restores);
    const replayCalls = calls.slice(before);
    assert.equal(replayCalls.length, 4);
    sources.forEach(entry => {
        const call = replayCalls.find(item => item.inputNode === entry.inputNode);
        assert(call, 'each input keeps its own source and result context');
        assert.equal(call.sourceDocument.node, entry.sourceNode);
        assert.deepEqual(call.botovaMapSignatures, entry.signatures,
            'saved map choices exclude merely executed tests');
        assert.equal(call.testingDocuments.length, entry.results.length);
    });
    input.children = [log, error, validation];
    popup.onPopup();
    assert.equal(controls['#show-sikb-testing-on-map'].visible, false);
    assert.equal(controls['#show-sikb-testing-on-map-seperator'].visible, false);
    assert.equal(controls['#show-sikb-document-on-map'].content, '-map-document-all');
    popup.onClose();
    console.log('SIKB nested results: recursive source context, filtering, menu and repeated actions passed');
})().catch(error => { console.error(error); process.exitCode = 1; });

{
    const documentSource = fs.readFileSync('src/ol/layers/Document.js', 'utf8');
    const firstLine = documentSource.indexOf('const addLayerEntriesToMap =');
    const lastLine = documentSource.indexOf('const collectLayerEntries =', firstLine);
    let events = [];
    const parent = { getControls: () => [{ vars: () => ({ key: 'doc/project' }) }] };
    const addEntries = new Function('findDocumentLayerNode', 'eventForEntry', 'layerKeyForInfo',
        documentSource.slice(firstLine, lastLine) + '; return addLayerEntriesToMap;')(
        () => parent, (_info, _parent, entry) => entry.key, () => 'doc');
    const ol = { qs: () => ({ execute(event) { events.push(event); } }) };
    const entries = [{ key: 'project', features: [{}] }, { key: 'borehole', features: [{}, {}] }];
    assert.equal(addEntries(ol, {}, entries, { skipExisting: true }), 3);
    assert.deepEqual(events, ['borehole'], 'existing project is reused and only missing ordinary layers are created');
    events = [];
    assert.equal(addEntries(ol, {}, [entries[0]], { skipExisting: true }), 1);
    assert.deepEqual(events, [], 'an already mapped document is a successful no-op');
}
