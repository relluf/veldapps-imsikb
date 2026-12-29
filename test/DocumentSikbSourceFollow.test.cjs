"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { loadAmd } = require("../../veldapps-bxv-parser/test/amd");

const root = path.resolve(__dirname, "..");
const geometry = {
	arrX: value => value == null ? [] : Array.isArray(value) ? value : [value],
	createGeometryCache: () => ({}), openLayersGeometryFrom: () => null
};
const model = loadAmd(path.join(root, "src/DocumentModel.js"), { "./ol/geometry": geometry });
const common = loadAmd(path.join(root, "src/ol/layers/common.js"), {
	ol: {}, "../../DocumentModel": model, "../geometry": geometry
});
const profiles = loadAmd(path.join(root, "src/profiles.js"), {
	"./ol/layers/common": common, "./ol/geometry": geometry, "./guess": () => ""
});
const source = fs.readFileSync(path.join(root, "src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const modeStart = source.indexOf("function sikbUnrelatedProfileMode(");
const modeEnd = source.indexOf("function syncSikbProfileLayoutOptions(", modeStart);
const applyUnrelatedMode = new Function(source.slice(modeStart, modeEnd) +
	"\nreturn applySikbUnrelatedProfileMode;")();
const guid = number => String(number).repeat(8) + "-" + String(number).repeat(4) + "-" +
	String(number).repeat(4) + "-" + String(number).repeat(4) + "-" + String(number).repeat(12);
const object = (number, name) => ({ "@_gml:id": "_" + guid(number), "immetingen:name": name });
const borehole = object(1, "B01"), trench = object(2, "T01"), plot = object(3, "P01");
const generic = object(4, "M01"), analysisSample = object(5, "ASF01");
const sampleA = object(6, "BM1"), sampleB = object(7, "TM1"), analysis = object(8, "Analysis");
const nestedResult = object(9, "Result");
const relation = (role, target) => ({ "sam:SamplingFeatureComplex": {
	"sam:role": { "@_xlink:href": "urn:immetingen:RelatedSamplingFeatureRollen:id:" + role },
	"sam:relatedSamplingFeature": { "@_xlink:href": "#" + target["@_gml:id"] }
} });
sampleA["sam:relatedSamplingFeature"] = [relation(6, borehole), relation(9, analysisSample)];
sampleB["sam:relatedSamplingFeature"] = [relation(6, trench), relation(9, analysisSample)];
analysis["om:featureOfInterest"] = { "@_xlink:href": "#" + analysisSample["@_gml:id"] };
analysis["om:result"] = { "immetingen:MeasureResult": nestedResult };
const parsed = { version: "14.9", view: {
	"imsikb0101:Borehole": [borehole], "imsikb0101:Trench": [trench],
	"imsikb0101:Plot": [plot], "immetingen:MeasurementObject": [generic],
	"imsikb0101:Sample": [analysisSample, sampleA, sampleB], "immetingen:Analysis": [analysis]
} };
const collection = profiles.collectBoreholeProfiles(parsed, { deferIntervals: true });
const state = { profiles: collection.profiles, context: collection.context };
const normalize = value => (String(value || "").match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i) || [""])[0].toLowerCase();
const unique = values => Array.from(new Set(values));
const interest = (analysis, index) => [index[common.normalizedReference(analysis["om:featureOfInterest"])]].filter(Boolean);
// ASF01 has no outgoing sampling relation; the old forward resolver cannot find its fieldwork.
const forwardPairs = () => [];
const analysisStart = source.indexOf("function sikbAnalysisSourceTargets(");
const analysisEnd = source.indexOf("function ensureSikbProfileGuids(", analysisStart);
const analysisTargets = new Function("SikbProfiles", "featureOfInterestTargetsOf", "resolveSampleBoreholes", "uniqueObjects",
	source.slice(analysisStart, analysisEnd) + "\nreturn sikbAnalysisSourceTargets;")(
	profiles, interest, forwardPairs, unique);
const start = source.indexOf("function sikbProfileIndicesForGuid(");
const end = source.indexOf("function focusSikbProfileCard(", start);
const variables = new Map();
const selected = card => card.classes.has("selected");
const cards = state.profiles.map((profile, index) => ({
	classes: new Set(), fragments: new Set(),
	getAttribute(name) { return name === "data-index" ? String(index) :
		name === "data-source-id" ? normalize(profile.borehole["@_gml:id"]) : null; },
	hasAttribute(name) { return name === "data-source-focus-target"; },
	querySelectorAll(selector) {
		if(selector === ".sikb-source-fragment-selected") return [];
		const match = selector.match(/data-sikb-gml-id='([^']+)'/);
		const sample = profile.borehole === borehole ? sampleA : profile.borehole === trench ? sampleB : null;
		return sample && match && match[1] === normalize(sample["@_gml:id"]) ? [{ classList: {
			add(name) { cards[index].fragments.add(name); }
		} }] : [];
	}
}));
cards.forEach(card => { card.classList = {
	toggle(name, enabled) { enabled ? card.classes.add(name) : card.classes.delete(name); },
	contains(name) { return card.classes.has(name); }
}; });
const pans = [];
const grid = { classList: { toggle() {} }, querySelector() { return null; }, querySelectorAll() { return cards; } };
const content = {
	_sikbProfileZoom: { focusProfile(card, follow) { assert.strictEqual(follow, true); pans.push(card); } },
	querySelector(selector) {
		if(selector === ".sikb-profile-card.selected") return cards.find(selected);
		const match = selector.match(/data-source-id(?:~)?="([^"]+)"/);
		return match && cards.find(card => card.getAttribute("data-source-id") === match[1]) || null;
	}
};
const preview = { vars() { return state; }, getNode() { return content; } };
const form = {
	qs() { return preview; },
	vars(key, value) {
		key = Array.isArray(key) ? key[0] : key;
		if(arguments.length > 1) variables.set(key, value);
		return variables.get(key);
	}
};
const navigation = new Function("cachedIdKeysOf", "sikbAnalysisSourceTargets", "resolveCharacteristicTargets",
	"featureOfInterestTargetsOf", "resolveSampleBoreholes", "uniqueObjects", "SikbProfiles", "sikbGuidOf",
	"sikbPreviewGridOf", "materializeSikbProfileBookmark", "attachSikbProfileZoom", "sikbPreviewContentNodeOf",
	"focusSikbProfileCard", "SIKB_NAVIGATION_MATERIALIZE_LIMIT", "applySikbUnrelatedProfileMode", source.slice(start, end) +
	"\nreturn { indices: sikbProfileIndicesForGuid, focus: focusSikbRelatedProfiles }; ")(
	(_context, value) => common.idKeysOf(value), analysisTargets, profiles.resolveCharacteristicTargets,
	interest, forwardPairs, unique, profiles, normalize,
	() => grid, () => { throw Error("de proef heeft al kaarten"); }, () => {}, () => content,
	() => { throw Error("moderne bronselectie gebruikt het relatiemodel"); }, 8, applyUnrelatedMode);

assert.deepStrictEqual(navigation.indices(state, guid(5)), [0, 3],
	"ASF01 vindt beide profielkaarten via de omgekeerde InMengMonster-relaties op veldmonsters");
assert.deepStrictEqual(navigation.indices(state, guid(8)), [0, 3],
	"een Analysis vindt dezelfde kaarten via zijn analysemonster");
assert.deepStrictEqual(navigation.indices(state, guid(9)), [0, 3],
	"een genest resultaat volgt zijn Analysis naar de veldmonsters");
assert.strictEqual(navigation.focus(form, guid(5)), true);
assert.deepStrictEqual(cards.map(selected), [true, false, false, true]);
assert(cards[0].fragments.has("sikb-source-fragment-selected") && cards[3].fragments.has("sikb-source-fragment-selected"),
	"de concrete veldmonsterfragmenten lichten blauw op");
assert.strictEqual(cards[0].classes.has("document-source-focus-selected"), true,
	"de domeinselectie bevestigt ook de gedeelde bookmarkselectie");
assert.strictEqual(form.vars(["document.sourceIdentity.aliases"])[guid(5)], guid(1),
	"een analysemonster zonder eigen SVG verwijst naar de eerste bewezen profielkaart");
const sharedSource = fs.readFileSync(path.resolve(root,
	"../../veldoffice.nl/veldoffice-vcl-comps/src/vcl-comps/Tabs$/Document.js"), "utf8");
const sharedStart = sharedSource.indexOf("function documentSourceIdentityKey(");
const sharedEnd = sharedSource.indexOf("function documentSourceIdentityContext(", sharedStart);
const applied = new Function("window", sharedSource.slice(sharedStart, sharedEnd) +
	"\nreturn documentSourceIdentityFocusApplied;")({ console });
variables.set("document.sourceIdentity.svgDiagnostics", true);
assert.strictEqual(applied(form, guid(5)), true,
	"de echte generieke bookmarkcontrole bevestigt de domeinselectie en het eerste profieldoel");
assert.strictEqual(pans[0], cards[0], "de geselecteerde kaart wordt in het interne viewport gebracht");
for(const number of [2, 3, 4]) {
	assert.deepStrictEqual(navigation.indices(state, guid(number)), [number === 2 ? 3 : number === 3 ? 2 : 1],
		"ook Trench, Plot en MeasurementObject hebben een rechtstreeks profieldoel");
}
navigation.focus(form, guid(2));
assert.deepStrictEqual(cards.map(selected), [false, false, false, true]);
navigation.focus(form, guid(5));
assert.deepStrictEqual(cards.map(selected), [true, false, false, true]);
assert.strictEqual(applied(form, guid(5)), true,
	"terugkeren naar dezelfde analysemonsteridentiteit herstelt ook de gedeelde selectie");
assert.strictEqual(navigation.focus(form, "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"), false);
assert(cards.every(card => !card.classes.has("selected") && !card.classes.has("document-source-focus-selected")),
	"een onbekende identiteit laat geen vorige blauwe selectie achter");
assert(state.profiles.every(profile => profile.intervalsPrepared === false),
	"bronrelaties vereisen geen brede hydratatie van alle profielintervallen");

console.log("SIKB source following resolves analysis samples, all measurement types and shared selection");
