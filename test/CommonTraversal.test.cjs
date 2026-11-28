"use strict";

const assert = require("assert");
const path = require("path");
const { loadAmd } = require(path.resolve(__dirname, "../../veldapps-bxv-parser/test/amd"));
const src = name => path.resolve(__dirname, "../src/" + name);
const geometry = {
	arrX(value) { return value == null ? [] : (Array.isArray(value) ? value : [value]); },
	createGeometryCache() { return {}; }
};
const model = loadAmd(src("DocumentModel.js"), { "./ol/geometry": geometry });
const common = loadAmd(src("ol/layers/common.js"), {
	ol: {}, "../../DocumentModel": model, "../geometry": geometry
});
const testing = loadAmd(src("botova/Testing.js"), {
	"../ol/layers/common": common,
	"json!../current/imsikb0101/Toetsoordelen": require(src("current/imsikb0101/Toetsoordelen.json")),
	"json!../current/imsikb0101/Toetsmeldingen": require(src("current/imsikb0101/Toetsmeldingen.json")),
	"json!../current/imsikb0101/ToetsingNulniveau": require(src("current/imsikb0101/ToetsingNulniveau.json")),
	"json!../9.1.0/Analyseparameter-groep": require(src("9.1.0/Analyseparameter-groep.json"))
});

{
	const sourceGeometry = { coordinates: [101000, 472000] };
	const sourceFeature = { getGeometry: () => sourceGeometry, get: () => null };
	const sourceEntry = {
		sample: { "@_gml:id": "monster-12" }, name: "Monster 12", features: [sourceFeature]
	};
	const unrelatedEntry = {
		sample: { "@_gml:id": "monster-13" }, name: "Monster 13", features: []
	};
	const judgment = { ID: 69 };
	const resultEntry = {
		sample: { "@_gml:id": "monster-12" }, keys: ["monster-12"], name: "Monster 12",
		mapToetsoordelen: [judgment], informativeToetsoordelen: [judgment], toetsoordelen: [judgment],
		mapConclusions: [{}], conclusions: [{}], calculatedAnalyses: [], toetsmeldingen: [],
		toetsingen: ["T12"], paramGroups: []
	};
	const matched = testing.matchTestingEntries([resultEntry], [unrelatedEntry, sourceEntry]);
	assert.equal(matched.length, 1);
	assert.strictEqual(matched[0].sourceEntry, sourceEntry,
		"a T12 judgment joins its original sample by ID");
	assert.strictEqual(matched[0].sourceEntry.features[0].getGeometry(), sourceGeometry,
		"the joined judgment retains the original map geometry");
	assert.equal(testing.matchTestingEntries([resultEntry], [unrelatedEntry]).length, 0,
		"an unrelated sample cannot be used as a fallback location");
}

// Fixed identifier fields should not repeatedly parse generic property paths.
for(const moduleName of ["DocumentModel.js", "ol/layers/common.js"]) {
	const dependencies = moduleName === "DocumentModel.js" ?
		{ "./ol/geometry": geometry } :
		{ ol: {}, "../../DocumentModel": model, "../geometry": geometry };
	const api = loadAmd(src(moduleName), dependencies, { js: {
		get() { throw new Error("Identifier lookup must use fixed XML fields directly"); }
	} });
	const object = {
		"@_gml:id": "gml", "@gml:id": "gml-alt", "gml:id": "gml-node", gml_id: "gml-flat",
		"immetingen:identification": { "#text": "measurement-id", "immetingen:NEN3610ID": {
			"immetingen:lokaalID": { "#text": "measurement-local" }
		} },
		"imsikb0101:identification": { "#text": "sikb-id", "immetingen:NEN3610ID": {
			"immetingen:lokaalID": "sikb-local"
		} },
		"immetingen:NEN3610ID": { "immetingen:lokaalID": "direct-local" },
		"immetingen:lokaalID": "local-measurement", lokaalID: "local",
		"immetingen:name": "measurement-name", "imsikb0101:name": "sikb-name", name: "name",
		"@_id": "attribute", "@id": "attribute-alt", id: "plain"
	};
	const expected = ["gml", "gml-alt", "gml-node", "gml-flat", "measurement-id", "sikb-id",
		"measurement-local", "sikb-local", "direct-local", "local-measurement", "local",
		"measurement-name", "sikb-name", "name", "attribute", "attribute-alt", "plain"];
	assert.deepStrictEqual(Array.from(api.idKeysOf(object)), expected.concat(expected.map(key => "#" + key)));
	assert.deepStrictEqual(Array.from(api.idKeysOf({ "immetingen:identification": null,
		"imsikb0101:identification": "plain-text", "immetingen:NEN3610ID": 1 })),
		["plain-text", "#plain-text"]);
	assert.deepStrictEqual(Array.from(api.idKeysOf({})), []);
}

{
	const named = { "immetingen:name": "Boring 1" };
	Object.defineProperty(named, "unusedLargeBranch", { enumerable: true,
		get() { throw new Error("A known first name must not scan later descendants"); }
	});
	assert.equal(common.featureNameOf(named), "Boring 1");
	const nestedName = { group: { "immetingen:name": "Nested" }, "immetingen:name": "Later" };
	assert.equal(common.featureNameOf(nestedName), "Nested",
		"early exit retains the existing depth-first source order");
	assert.equal(common.firstValueForKeys({ name: "", child: { name: "Later" } }, ["name"]), "",
		"an empty first value retains the original lookup contract");
	assert.equal(common.firstValueForKeys({ name: null, child: { name: "Usable" } }, ["name"]), "Usable");
	const depth = { "immetingen:Depth": { "immetingen:value": { "#text": 0 } } };
	assert.equal(common.firstValueForKeys({ depth: [depth] }, ["depth"]), depth,
		"nested XML values retain their original object identity");
	assert.equal(common.firstValueForKeys({ value: 0 }, ["value"]), 0);
	assert.equal(common.firstValueForKeys({}, ["value"]), undefined);
	assert.equal(common.featureNameOf({ name: 0 }), "0");
	const cycle = []; cycle.push(cycle, { name: "After cycle" });
	assert.equal(common.featureNameOf({ child: cycle }), "After cycle");
	const sharedValue = { name: "Shared" };
	const values = { children: [sharedValue, sharedValue] }; values.children.push(values.children);
	assert.deepStrictEqual(Array.from(common.collectValuesForKeys(values, ["name"])), ["Shared"]);
	assert.deepStrictEqual(Array.from(common.collectValuesForKeys(values, ["name"], [], [])), ["Shared"]);
}

const first = { "@_gml:id": "first" };
const second = { "@_gml:id": "second" };
const shared = { "imsikb0101:TestingConclusion": [first, second] };
const xml = { members: [shared, shared] };
xml.members.push(xml);
const result = { xml: xml, type: "sikb/14.9.0" };
assert.deepStrictEqual(Array.from(common.collectObjectsForKeys(xml, ["imsikb0101:TestingConclusion"])),
	[first, second], "shared and cyclic XML keeps each matching object once and in source order");
assert.deepStrictEqual(Array.from(common.collectObjectsForKeys(xml, ["imsikb0101:TestingConclusion"], [], [])),
	[first, second], "callers that pass a legacy seen array still work");
assert.strictEqual(testing.isTestingResult(result), true,
	"a nested testing conclusion remains visible to the map menu");
const ordinary = { members: [{ sample: {} }] };
ordinary.members.push(ordinary);
assert.strictEqual(testing.isTestingResult({ xml: ordinary, type: "sikb/14.9.0" }), false,
	"ordinary SIKB XML without conclusions does not show testing actions");
const fieldSample = { "spec:specimenType": "urn:immetingen:MonsterType:id:1",
	"imsikb0101:TestingConclusion": { "@_gml:id": "field-conclusion" } };
const analysisSample = { "spec:specimenType": "urn:immetingen:MonsterType:id:10",
	"imsikb0101:TestingConclusion": { "@_gml:id": "analysis-conclusion" } };
const reportXml = { "immetingen:Sample": [fieldSample, analysisSample] };
const visited = [];
const linked = testing.linkTestingObservations(reportXml, {
	samplePredicate(sample) { visited.push(sample); return sample === analysisSample; }
});
assert.deepStrictEqual(visited, [fieldSample, analysisSample],
	"report traversal can restrict its expensive linking work to analysis samples");
assert.strictEqual(linked.samples, 1, "field samples are excluded from report linking");
const manySamples = Array.from({ length: 48 }, (_, index) => ({
	"@_gml:id": "sample-" + index
}));
const manyAnalyses = Array.from({ length: 3840 }, (_, index) => ({
	"@_gml:id": "analysis-" + index,
	"om:featureOfInterest": { "@_xlink:href": "#sample-" + Math.floor(index / 80) }
}));
const manyConclusions = manySamples.map((sample, index) => ({
	"@_gml:id": "conclusion-" + index,
	"om:featureOfInterest": { "@_xlink:href": "#sample-" + index },
	"om:result": { "immetingen:classifiedResult": "urn:imsikb0101:toetsoordelen:id:5" }
}));
const indexedXml = {
	"immetingen:Sample": manySamples,
	"immetingen:Analysis": manyAnalyses,
	"imsikb0101:TestingConclusion": manyConclusions
};
const indexedOptions = { samples: manySamples };
const indexedStats = testing.linkTestingObservations(indexedXml, indexedOptions);
assert.strictEqual(indexedStats.samples, manySamples.length);
assert.strictEqual(indexedOptions.observationIndex.analyses.length, manyAnalyses.length);
assert.strictEqual(indexedOptions.observationIndex.conclusions.length, manyConclusions.length);
const indexedEntries = testing.testingEntriesOf({ xml: indexedXml }, indexedOptions);
assert.strictEqual(indexedEntries.length, manySamples.length,
	"a single observation index finds conclusions for every sample");
assert(indexedEntries.every((entry, index) => entry.sample === manySamples[index] &&
	entry.conclusions.length === 1 && entry.conclusions[0] === manyConclusions[index]));
const classifiedUrn = "urn:imsikb0101:toetsoordelen:id:5";
const oldConclusion = { "om:result": { "imsikb0101:ClassifiedResult": {
	"imsikb0101:classifiedResult": classifiedUrn
} } };
const newConclusion = { "om:result": {
	"@_xsi:type": "immetingen:ClassifiedResultType",
	"immetingen:classifiedResult": classifiedUrn
} };
assert.strictEqual(testing.toetsoordeelOfConclusion(oldConclusion).ID, 5,
	"SIKB 13.5 classified result remains readable");
assert.strictEqual(testing.toetsoordeelOfConclusion(newConclusion).ID, 5,
	"SIKB 14.x immetingen classified result is readable");
const sourceAnalysis = { "@_gml:id": "_source-analysis" };
const otherSourceAnalysis = { "@_gml:id": "_other-analysis" };
const calculatedAnalysis = {
	"@_gml:id": "_calculated-analysis",
	"om:relatedObservation": { "om:ObservationContext": {
		"om:role": { "@_xlink:href": "urn:immetingen:RelatedObservationRollen:id:1" },
		"om:relatedObservation": { "@_xlink:href": "#_source-analysis" }
	} }
};
const conclusionForSource = id => ({
	"@_gml:id": id,
	"om:relatedObservation": { "om:ObservationContext": {
		"om:role": { "@_xlink:href": "urn:immetingen:RelatedObservationRollen:id:3" },
		"om:relatedObservation": { "@_xlink:href": "#_calculated-analysis" }
	} }
});
const firstConclusion = conclusionForSource("_first-conclusion");
const secondConclusion = conclusionForSource("_second-conclusion");
const sourceXml = { "immetingen:Analysis": [sourceAnalysis, otherSourceAnalysis] };
const testingXml = {
	"immetingen:CalculatedAnalysis": calculatedAnalysis,
	"imsikb0101:TestingConclusion": [firstConclusion, secondConclusion]
};
const crossDocument = testing.linkTestingConclusionsToSourceAnalyses(sourceXml, testingXml);
assert.strictEqual(crossDocument.bySource.size, 1, "only the referenced source analysis is linked");
assert.deepStrictEqual(Array.from(crossDocument.bySource.get(sourceAnalysis).conclusions),
	[firstConclusion, secondConclusion], "multiple conclusions remain attached to the same source analysis");
assert.deepStrictEqual(Array.from(crossDocument.bySource.get(sourceAnalysis).calculatedAnalyses),
	[calculatedAnalysis], "the calculated analysis remains available for its value");
assert.strictEqual(crossDocument.links, 2);
assert.strictEqual(crossDocument.bySource.has(otherSourceAnalysis), false);
assert.strictEqual(sourceAnalysis["imsikb0101:testingConclusion"], undefined,
	"cross-document linking does not mutate the parsed source XML");
console.log("SIKB traversal and testing detection passed");
