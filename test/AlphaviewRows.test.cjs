"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { loadAmd, defaultJs } = require("../../veldapps-bxv-parser/test/amd");
const rootPath = path.resolve(__dirname, "..");
const Rows = loadAmd(path.join(rootPath, "src/AlphaviewRows.js"));
const resolved = "@_xlink:href-resolved";
const borehole = Object.freeze({ "@_gml:id": "_b1", "immetingen:name": "B01" });
const trench = Object.freeze({ "@_gml:id": "_t1", "immetingen:name": "Sleuf 1" });
const lookups = [];
const prepare = Rows.create(href => {
	lookups.push(href);
	return { "#_b1": borehole, "#_t1": trench }[href];
});
const a = Object.freeze({ "@_xlink:href": "#_b1" });
const b = Object.freeze({ "@xlink:href": "#_b1" });
const c = Object.freeze({ "xlink:href": "#_t1" });
const missing = Object.freeze({ "@_xlink:href": "#missing" });
const urn = Object.freeze({ "@_xlink:href": "urn:immetingen:Monstertype:id:10" });
const external = Object.freeze({ "@_xlink:href": "other.xml#_b1" });
const raw = [a, b, c, missing, urn, external, undefined, null, "text"];
const before = JSON.stringify(raw);
const view = prepare(raw);
assert.equal(view[0][resolved], borehole);
assert.equal(view[1][resolved], borehole);
assert.equal(view[2][resolved], trench);
assert.equal(Object.keys(view[0]).includes(resolved), true, "the target is an extra table column");
assert.equal(view[0]["@_xlink:href"], "#_b1", "the original href remains available");
assert.equal(view[3], missing, "unresolved rows stay intact");
assert.equal(view[4], urn, "code-list URNs are not local GML objects");
assert.equal(view[5], external, "external resources are not fetched or guessed locally");
assert.deepEqual(lookups, ["#_b1", "#_t1", "#missing"], "duplicate targets and misses are looked up once");
assert.equal(prepare(raw), view, "reopening a table reuses its prepared array");
assert.equal(prepare(view), view, "preparing an already prepared table is idempotent");
assert.equal(prepare([a])[0], view[0], "a new table reuses the same source object's projection");
prepare([{ "@_xlink:href": "#missing" }, { "@_xlink:href": "#_b1" }]);
assert.equal(lookups.length, 3, "new wrappers reuse successful and unsuccessful target lookups");
assert.equal(JSON.stringify(raw), before, "the parser objects remain serializable and unchanged");
assert.equal(Object.hasOwn(a, resolved), false);

const native = { "@_xlink:href": "#native" };
Object.defineProperty(native, resolved, { value: trench, enumerable: false });
assert.equal(prepare([native])[0][resolved], trench, "existing hidden XML targets are reused");
assert.equal(Object.keys(native).includes(resolved), false, "native metadata stays hidden on the source");
assert.equal(lookups.length, 3, "a pre-resolved target needs no index lookup");
let enumerations = 0;
const observed = new Proxy({ "@_xlink:href": "#_b1" }, {
	ownKeys(value) { enumerations++; return Reflect.ownKeys(value); }
});
const observedView = prepare([observed])[0];
const initialEnumerations = enumerations;
for(let i = 0; i < 20; i++) assert.equal(prepare([observed])[0], observedView);
assert.equal(enumerations, initialEnumerations, "revisiting a source row does not enrich or enumerate it again");
const nested = { "om:featureOfInterest": a, payload: {
	get deeper() { throw new Error("an unopened subtree must not be visited"); }
} };
const nestedView = prepare([nested])[0];
assert.equal(nestedView["om:featureOfInterest"], view[0], "immediate reference cells get the same projection");
assert.equal(nestedView.payload, nested.payload, "ordinary nested objects are not traversed or copied");
assert.equal(nested["om:featureOfInterest"], a);
const mutableArray = [a];
prepare(mutableArray);
mutableArray.push(c);
assert.equal(prepare(mutableArray).length, 2, "an appended row is not hidden by the array cache");
mutableArray[0] = c;
assert.equal(prepare(mutableArray)[0][resolved], trench, "replacing a row at the same length is noticed");

const self = { "@_gml:id": "self", "@_xlink:href": "#self" };
const selfPrepare = Rows.create(() => self);
assert.equal(selfPrepare([self])[0][resolved], self, "cyclic reference targets are not recursively expanded");
assert.doesNotThrow(() => JSON.stringify(self));

const js = defaultJs();
const nameOf = loadAmd(path.resolve(rootPath, "../../cavalion.org/cavalion-js/src/js/nameOf.js"), {}, { js });
js.nameOf = nameOf;
loadAmd(path.join(rootPath, "src/js/nameOf/methods.js"), {
	"veldapps-xml/index": { replaceXmlEntities: value => value },
	"../../lookup": () => null, "../../guess": () => "", "js/nameOf": nameOf
}, { js });
assert.equal(nameOf(view[0][resolved]), "B01", "the existing nameOf rules render a human-readable target");
assert.equal(nameOf(view[2][resolved]), "Sleuf 1");

const packages = path.resolve(rootPath, "..");
const Xml = loadAmd(path.join(packages, "veldapps-xml/src/index.js"), {
	"./fast-xml-parser/parser": require(path.join(packages, "veldapps-xml/src/fast-xml-parser/parser")),
	"./comment-parser": {}, "js/nameOf": nameOf
}, { js });
const xml = Xml.parse('<imsikb0101:FeatureCollectionIMSIKB0101 xmlns:imsikb0101="http://www.sikb.nl/imsikb0101" xmlns:immetingen="http://www.sikb.nl/immetingen" xmlns:sam="http://www.opengis.net/sampling/2.0" xmlns:gml="http://www.opengis.net/gml/3.2" xmlns:xlink="http://www.w3.org/1999/xlink"><imsikb0101:featureMember><imsikb0101:Borehole gml:id="_b1"><immetingen:name>B01</immetingen:name></imsikb0101:Borehole></imsikb0101:featureMember><imsikb0101:featureMember><imsikb0101:Sample gml:id="_s1"><sam:sampledFeature xlink:href="#_b1"/></imsikb0101:Sample></imsikb0101:featureMember></imsikb0101:FeatureCollectionIMSIKB0101>', { defaultNSPrefix: false });
const nativeRows = Xml.gml(xml)["imsikb0101:Sample"];
const nativeRef = nativeRows[0]["sam:sampledFeature"];
const xmlBefore = JSON.stringify(xml);
const fromXml = Rows.create(() => { throw new Error("the existing XML target must be reused"); });
const fromXmlRef = fromXml(nativeRows)[0]["sam:sampledFeature"];
assert.equal(fromXmlRef[resolved], nativeRef[resolved]);
assert.equal(Object.keys(fromXml([nativeRef])[0]).includes(resolved), true);
assert.equal(nameOf(fromXmlRef[resolved]), "B01", "native featureMember wrappers retain readable SIKB names");
assert.equal(JSON.stringify(xml), xmlBefore, "real XML stays serializable after preparing reference cells");

const source = fs.readFileSync(path.join(rootPath, "src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const helper = (startName, endName) => source.slice(source.indexOf("function " + startName + "("),
	source.indexOf("function " + endName + "("));
const prepareHook = new Function("SikbAlphaviewRows", "sikbXmlOfResult", "ensureSikbResolveGmlIdInterface",
	helper("sikbAlphaviewPrepareRows", "sikbAlphaviewTransform") + "\nreturn sikbAlphaviewPrepareRows;")(
	Rows, result => result.xml, () => href => {
		lookupCount++;
		return href === "#_b1" ? currentTarget : null;
	});
assert(source.includes("presentation: { prepareRows: sikbAlphaviewPrepareRows }"), "the facet installs the generic hook");
assert(source.split("\n")[0].includes("veldapps-imsikb/AlphaviewRows"), "source and bundle loaders see the dependency");
let lookupCount = 0, currentTarget = borehole;
let document = { xml: {} };
const variables = new Map();
const root = { vars(key, value) {
	if(key === "parser-document-result") return document;
	if(arguments.length > 1) variables.set(key, value);
	return variables.get(key);
} };
const host = { up: () => root };
const first = prepareHook.call(host, raw);
prepareHook.call(host, raw);
prepareHook.call(host, [a, missing]);
assert.equal(lookupCount, 3);
document = { xml: document.xml };
currentTarget = trench;
const second = prepareHook.call(host, raw);
assert.notEqual(second, first, "a new parser document invalidates table projections even if XML is reused");
assert.equal(second[0][resolved], trench);
assert.equal(lookupCount, 6, "the new document retries both hits and misses");
document.xml = {};
assert.notEqual(prepareHook.call(host, raw), second, "replacing XML within a result also invalidates projections");

let scans = 0;
const indexApi = new Function("sikbXmlOfResult", "collectIdentifiedObjects", "idKeysOf",
	helper("registerSikbGmlLookupKey", "sikbLocalGmlIdResolverForRoot") +
	"\nreturn { index: sikbGmlIndexForRoot, lookup: lookupSikbGmlId };")(
	result => result.xml, () => { scans++; return [borehole]; }, value => [value["@_gml:id"]]);
const index = indexApi.index;
const firstIndex = index(root);
assert.equal(index(root), firstIndex);
assert.equal(scans, 1, "the GML index is built once for the document version");
assert.equal(indexApi.lookup(firstIndex, "#_b1"), borehole);
assert.equal(indexApi.lookup(firstIndex, "#constructor"), null, "inherited JavaScript properties are not GML objects");
assert.equal(indexApi.lookup(firstIndex, "#__proto__"), null);
document = { xml: document.xml };
assert.notEqual(index(root), firstIndex);
assert.equal(scans, 2, "a new document also invalidates its index");
console.log("PASS SIKB resolved columns, readable targets, shallow projection, cached hits/misses and document lifetime");
