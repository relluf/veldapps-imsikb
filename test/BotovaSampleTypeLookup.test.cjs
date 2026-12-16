'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadAmd } = require('../../veldapps-bxv-parser/test/amd');
const src = file => path.resolve(__dirname, '../src', file);
const js = { get: (keys, value) => (Array.isArray(keys) ? keys : keys.split('.'))
    .reduce((result, key) => result == null ? undefined : result[key], value) };
const urns = loadAmd(src('urns.js'), {
    'json!./current/immetingen-all': require(src('current/immetingen-all.json')),
    'json!./current/imsikb0101-all': require(src('current/imsikb0101-all.json'))
}, { js });
const lookup = loadAmd(src('lookup.js'), { './urns': urns }, { js });
const source = fs.readFileSync(src('vcl-comps/Tabs$/Document.sikb.js'), 'utf8');
assert(source.slice(0, source.indexOf('\n')).includes('veldapps-imsikb/lookup'),
    'the codelist is an explicit module dependency, ready before the projection is built');
const start = source.indexOf('const sampleTestingVersionedLookups =');
const end = source.indexOf('function sampleTestingIntervalOverlapsRanges(', start);
assert(start >= 0 && end > start);
const textOf = value => value == null ? '' : typeof value === 'object' ? value['#text'] || value.value || '' : String(value);
const refOf = value => value == null ? '' : typeof value === 'object' ? value['@_xlink:href'] || value['@xlink:href'] || value.href || '' : String(value);
const loads = [];
const helpers = new Function('depthValueFor', 'normalizedReference', 'textOf', 'SikbLookup', 'sampleTestingSourceSamplesForRow',
    'SikbProfiles', 'require', source.slice(start, end) +
    '; return { label: sampleTestingMatrixValueLabel, row: sampleTestingMatrixLabelForRow, request: requestSampleTestingVersionedLookup };')(
    (object, keys) => keys.map(key => object && object[key]).find(value => value != null && value !== ''),
    refOf, textOf, lookup, row => row.samples || [row.sample].filter(Boolean),
    { sikbVersionOf: source => source.version }, (paths, resolve, reject) => loads.push({ paths, resolve, reject }));
const material = value => ({ 'spec:materialClass': value });
const currentContext = { model: { source: { version: 14.9 } }, xml: {} };
const soil = 'urn:immetingen:Compartiment:id:1';
const water = 'urn:immetingen:compartiment:id:2';
const row = { samples: [material({ '@_xlink:href': soil }), material({ '@_xlink:href': soil }),
    { 'imsikb0101:materialClass': { '@xlink:href': water } }] };
const before = JSON.stringify(row);
assert.equal(helpers.row(row, currentContext), 'Bodem/Sediment, Grondwater', 'descriptions come from the real namespace codelist');
assert.equal(JSON.stringify(row), before, 'the source values are not changed');
assert.equal(helpers.row({ sample: { 'immetingen:materialClass': soil } }, currentContext), 'Bodem/Sediment');
assert.equal(helpers.row({ sample: { 'materialClass': 'urn:imsikb0101:Compartiment:id:2' } }, currentContext), 'Grondwater',
    'the established lookup supports its cross-namespace SIKB alias');
assert.equal(helpers.label({ '@_xlink:href': 'urn:immetingen:Compartiment:id:999999' }),
    'urn:immetingen:Compartiment:id:999999', 'an unknown URN remains identifiable');
assert.equal(helpers.label('urn:unrelated:Compartiment:id:1'), 'urn:unrelated:Compartiment:id:1',
    'an unrelated namespace is not interpreted as SIKB');
assert.equal(helpers.label('1'), '1', 'a bare code has no codelist identity and is not guessed');
assert.equal(helpers.label('Grondwater'), 'Grondwater');
assert.equal(helpers.label(soil, { model: { source: { version: 15 } }, xml: {} }), soil,
    'an unavailable document-version codelist is not silently replaced with the current one');
assert.equal(helpers.row({}, {}), '');
const viewCode = source.slice(source.indexOf('const botovaDataRows ='), source.indexOf('function installBotovaDataFilters('));
const makeView = new Function('SikbAnalysisReport', 'sikbLocale', 'BotovaTesting', 'BotovaRendering',
    'SikbCommon', 'SikbProfiles', 'sampleTestingMatrixLabelForRow', 'sampleTestingMeetpuntenLabelForRow',
    'sampleTestingTrajectoryLabelForRow', 'sampleTestingObservationLabelsForRow', 'collectValuesForKeys',
    'displayLabelOfValue', 'textOf', viewCode + '; return botovaDataView;')(
    { field: () => null }, key => key.replace('-botova-data.', ''),
    { gmlIdOf: sample => sample.id, toetsoordeelOfConclusion() {}, toetsmeldingOfConclusion() {} }, {},
    { featureNameOf: sample => sample.name }, { linkFieldworkTesting: () => ({ bySample: new Map() }) },
    helpers.row, () => '', () => '', () => '', () => [], String, textOf);
const inputSample = { id: 'sample', name: 'M1', 'spec:materialClass': { '@_xlink:href': soil } };
const actual = makeView({ sampleRows: [{ sourceSample: inputSample, conclusions: [], origins: [] }], rows: [] },
    { ...currentContext, sampleIndex: {} });
assert.equal(actual.samples[0].sampleMatrix, 'Bodem/Sediment', 'the actual analysis-sample row displays the codelist description');
assert.equal(inputSample['spec:materialClass']['@_xlink:href'], soil, 'the original XML reference remains unchanged');
const oldContext = { model: { source: { version: 13.5 } }, xml: {} };
const nextContext = { model: { source: { version: 14.8 } }, xml: {} };
const variant = 'urn:immetingen:Compartiment:id:47';
const beforeLoad = helpers.label(variant, oldContext);
assert.equal(beforeLoad, variant, 'a historical code remains identifiable while its own codelist loads');
let refreshed = 0;
helpers.request(oldContext, () => refreshed++);
helpers.request(oldContext, () => refreshed++);
helpers.request(nextContext, () => refreshed++);
assert.equal(loads.length, 2, 'concurrent rows share one request per historical version');
assert(loads[0].paths[0].includes('/13.5/') && loads[1].paths[0].includes('/14.8/'));
loads[1].resolve(require(src('14.8/immetingen-all.json')), require(src('14.8/imsikb0101-all.json')));
Promise.resolve().then(() => {
    assert.equal(helpers.label(variant, nextContext), 'Epilimnion');
    assert.equal(helpers.label(variant, oldContext), variant, 'a different document version is never substituted');
    loads[0].resolve(require(src('13.5/immetingen/lookup/nl_NL.json')),
        require(src('13.5/imsikb0101/lookup/nl_NL.json')));
    return Promise.resolve();
}).then(() => {
    assert.equal(helpers.label(variant, oldContext), 'epilimnion');
    const historicalSample = { id: 'old', name: 'M2', 'spec:materialClass': { '@_xlink:href': variant } };
    const historical = makeView({ sampleRows: [{ sourceSample: historicalSample, conclusions: [], origins: [] }], rows: [] },
        { ...oldContext, sampleIndex: {} });
    assert.equal(historical.samples[0].sampleMatrix, 'epilimnion', 'the real sample projection uses the loaded historical codelist');
    assert.equal(helpers.label(variant, currentContext), 'Epilimnion', 'the current codelist is used for current documents');
    assert.equal(refreshed, 3, 'each waiting view is notified when its codelist becomes available');
    helpers.request(oldContext, () => { throw Error('a ready codelist must not schedule another refresh'); });
    console.log('BoToVa sample type: versioned SIKB lookup, late loading, namespace and fallback passed');
}).catch(error => { console.error(error); process.exitCode = 1; });
