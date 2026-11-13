"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { loadAmd } = require(path.resolve(__dirname, "../../veldapps-bxv-parser/test/amd"));
const FastXml = require(path.resolve(__dirname, "../../veldapps-xml/src/fast-xml-parser/parser.js"));
const src = name => path.resolve(__dirname, "../src/" + name);
const parse = text => FastXml.parse(text, { ignoreAttributes: false, parseTrueNumberOnly: true });
const scanner = loadAmd(src("botova/stream-result.js"), {
	"veldapps-xml/index": { parse: parse }
});
const informative = code => !/[#:](?:1|2)$/.test(code);
assert.equal(scanner.hasInformativeClassification(`<root>
    <!-- <TestingConclusion><classifiedResult>urn:id:57</classifiedResult></TestingConclusion> -->
    <TestingConclusion><classifiedResult>urn:imsikb0101:toetsoordelen:id:2</classifiedResult></TestingConclusion>
</root>`, informative), false, "Gtm is not an informative result");
assert.equal(scanner.hasInformativeClassification(`<root>
    <classifiedResult>urn:id:57</classifiedResult>
    <TestingConclusion><ClassifiedResult><classifiedResult>urn:id:1</classifiedResult></ClassifiedResult></TestingConclusion>
    <TestingConclusion><result><classifiedResult>urn:id:57</classifiedResult></result></TestingConclusion>
</root>`, informative), true, "only a real conclusion makes the result informative");
assert.equal(scanner.hasInformativeClassification(`<root><![CDATA[
    <TestingConclusion><classifiedResult>urn:id:57</classifiedResult></TestingConclusion>
]]></root>`, informative), false, "CDATA is not a conclusion");
const geometry = {
	arrX(value) { return value == null ? [] : Array.isArray(value) ? value : [value]; },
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
const analysisReport = loadAmd(src("testing/analysis-report.js"), {
	"../ol/layers/common": common, "../botova/Testing": testing
});
const source = {
	"immetingen:Sample": { "@_gml:id": "sample-1", "gml:name": "MM01" },
	"immetingen:Analysis": [
		{ "@_gml:id": "source-1", "om:featureOfInterest": { "@_xlink:href": "#sample-1" } },
		{ "@_gml:id": "source-2", "om:featureOfInterest": { "@_xlink:href": "#sample-1" } }
	]
};
const xml = `<root xmlns:x="urn:immetingen" xmlns:y="urn:imsikb0101">
	<!-- <x:CalculatedAnalysis/> -->
	<note><![CDATA[<y:TestingConclusion/>]]></note>
	<featureMember>
		<x:CalculatedAnalysis g:id="calc-1">
			<o:relatedObservation><o:ObservationContext>
				<o:role l:href="urn:immetingen:RelatedObservationRollen:id:1"/>
				<o:relatedObservation l:href="#source-1"/>
			</o:ObservationContext></o:relatedObservation>
			<o:result><x:numericValue>12</x:numericValue></o:result>
		</x:CalculatedAnalysis>
	</featureMember>
	<featureMember>
		<y:TestingConclusion g:id="conclusion-1">
			<o:relatedObservation><o:ObservationContext>
				<o:role l:href="urn:immetingen:RelatedObservationRollen:id:3"/>
				<o:relatedObservation l:href="#calc-1"/>
			</o:ObservationContext></o:relatedObservation>
			<o:result><x:classifiedResult>urn:imsikb0101:toetsoordelen:id:5</x:classifiedResult></o:result>
		</y:TestingConclusion>
	</featureMember>
	<featureMember>
		<y:TestingConclusion g:id="conclusion-2">
			<o:relatedObservation><o:ObservationContext>
				<o:role l:href="urn:immetingen:RelatedObservationRollen:id:3"/>
				<o:relatedObservation l:href="#calc-1"/>
			</o:ObservationContext></o:relatedObservation>
			<o:result><x:classifiedResult>urn:imsikb0101:toetsoordelen:id:7</x:classifiedResult></o:result>
		</y:TestingConclusion>
	</featureMember>
</root>`;
const compact = scanner.collect(xml);
assert.equal(compact.stats.calculatedAnalyses, 1);
assert.equal(compact.stats.conclusions, 2);
assert.equal(compact.xml["immetingen:CalculatedAnalysis"][0]["@_gml:id"], "calc-1");
assert.equal(compact.xml["imsikb0101:TestingConclusion"][0]["@_gml:id"], "conclusion-1");
const linked = testing.linkTestingConclusionsToSourceAnalyses(source, compact.xml);
assert.equal(linked.links, 2, "both conclusions attach to the canonical source analysis");
assert.equal(linked.bySource.size, 1);
assert.equal(linked.missingCalculatedRefs.length, 0);
assert.equal(linked.missingSourceRefs.length, 0);
const report = analysisReport.buildReport(source, [
	{ uri: "/T12.xml", code: "12", result: compact.xml }
]);
assert.equal(report.stats.sourceAnalyses, 2);
assert.equal(report.stats.testedAnalyses, 1);
assert.equal(report.stats.conclusions, 2);
assert.equal(report.rows[0].sample, source["immetingen:Sample"]);
assert.equal(report.rows[0].conclusions.length, 2);
assert.equal(report.rows[1].conclusions.length, 0, "an untested source analysis stays visible");
const sampleOnly = scanner.collect(`<root>
    <y:TestingConclusion g:id="sample-conclusion">
        <o:featureOfInterest l:href="#sample-1"/>
        <o:result><x:classifiedResult>urn:imsikb0101:toetsoordelen:id:5</x:classifiedResult></o:result>
    </y:TestingConclusion>
    <y:TestingConclusion g:id="unknown-sample-conclusion">
        <o:featureOfInterest l:href="#unknown-sample"/>
    </y:TestingConclusion>
</root>`);
const sampleLinks = testing.linkTestingConclusionsToSourceAnalyses(source, sampleOnly.xml);
assert.equal(sampleLinks.bySource.size, 0, "a sample conclusion must not be assigned to an analysis");
assert.equal(sampleLinks.bySample.get(source["immetingen:Sample"]).conclusions.length, 1);
assert.deepEqual(sampleLinks.missingResultSampleRefs, ["unknown-sample"]);
const sampleReport = analysisReport.buildReport(source, [{ uri: "/T13.xml", code: "13", result: sampleOnly.xml }]);
assert.equal(sampleReport.stats.testedSamples, 1);
assert.equal(sampleReport.stats.sampleConclusions, 1);
assert.equal(sampleReport.sampleRows[0].sourceSample, source["immetingen:Sample"]);
assert.equal(sampleReport.rows[0].conclusions.length, 0);
const missingSample = analysisReport.buildReport({
    "immetingen:Analysis": {
        "@_gml:id": "orphan", "om:featureOfInterest": { "@_xlink:href": "#unknown-sample" }
    }
}, []);
assert.deepEqual(Array.from(missingSample.stats.missingSampleRefs), ["unknown-sample"]);
const missing = scanner.collect(`<root>
	<x:CalculatedAnalysis g:id="calc-missing">
		<o:relatedObservation><o:ObservationContext>
			<o:role l:href="urn:immetingen:RelatedObservationRollen:id:1"/>
			<o:relatedObservation l:href="#no-source"/>
		</o:ObservationContext></o:relatedObservation>
	</x:CalculatedAnalysis>
	<y:TestingConclusion>
		<o:relatedObservation><o:ObservationContext>
			<o:role l:href="urn:immetingen:RelatedObservationRollen:id:3"/>
			<o:relatedObservation l:href="#calc-missing"/>
		</o:ObservationContext></o:relatedObservation>
	</y:TestingConclusion>
	<y:TestingConclusion>
		<o:relatedObservation><o:ObservationContext>
			<o:role l:href="urn:immetingen:RelatedObservationRollen:id:3"/>
			<o:relatedObservation l:href="#no-calculation"/>
		</o:ObservationContext></o:relatedObservation>
	</y:TestingConclusion>
</root>`);
const diagnostics = testing.linkTestingConclusionsToSourceAnalyses(source, missing.xml);
assert.deepEqual(Array.from(diagnostics.missingCalculatedRefs), ["no-calculation"]);
assert.deepEqual(Array.from(diagnostics.missingSourceRefs), ["no-source"]);
const ambiguous = {
    "immetingen:Analysis": [
        { "@_gml:id": "_same" },
        { "@_gml:id": "same" }
    ]
};
const ambiguousResult = JSON.parse(JSON.stringify(compact.xml));
ambiguousResult["immetingen:CalculatedAnalysis"][0]["om:relatedObservation"]
    ["om:ObservationContext"]["om:relatedObservation"]["@_xlink:href"] = "#_same";
const ambiguousLinks = testing.linkTestingConclusionsToSourceAnalyses(ambiguous, ambiguousResult);
assert.deepEqual(Array.from(ambiguousLinks.duplicateSourceIds), ["same"]);
assert.equal(ambiguousLinks.links, 0, "ambiguous IDs are not attached to a random source analysis");
assert.throws(() => scanner.collect("<root><x:CalculatedAnalysis><a></root>"), /Onvolledig|Ongeldige/);
assert.throws(() => scanner.collect("<!DOCTYPE root><root/>"), /DOCTYPE/);
console.log("Compact BoToVa result scan and source analysis links passed");
