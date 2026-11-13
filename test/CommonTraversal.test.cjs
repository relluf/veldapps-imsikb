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
