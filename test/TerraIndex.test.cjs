"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const bxv = path.resolve(__dirname, "../../veldapps-bxv-parser");
const xml = path.resolve(__dirname, "../../veldapps-xml/src");
const { createHarness } = require(path.join(bxv, "test/ParserHarness"));
const { assertInstallIdempotent } = require(path.join(bxv, "test/Contract"));
const harness = createHarness();
const amd = (name, deps) => harness.loadAmd(path.resolve(__dirname, "../src", name + ".js"), deps);
const RealXml = harness.loadAmd(path.join(xml, "index.js"), {
	"./fast-xml-parser/parser": require(path.join(xml, "fast-xml-parser/parser")),
	"./comment-parser": {},
	"js/nameOf": { methods: [] }
});
Object.assign(harness.Xml, { parse: RealXml.parse, skipPrologue: RealXml.skipPrologue, textOf: RealXml.textOf });

const TerraIndexDocument = amd("terraindex/Document", {
	"veldapps-xml/index": RealXml,
	"bxv/Parser": harness.Parser
});
const urns = amd("urns", {
	"json!./current/immetingen-all": require("../src/current/immetingen-all.json"),
	"json!./current/imsikb0101-all": require("../src/current/imsikb0101-all.json")
});
const Analysis = amd("terraindex/Analysis", {
	"veldapps-xml/index": RealXml,
	"../urns": urns,
	"./Document": TerraIndexDocument
});
const Preview = amd("terraindex/SikbPreview", { "./Analysis": Analysis });
const Document = amd("Document", { "veldapps-xml/index": RealXml });
const SikbProfiles = amd("profiles/xml", {
	"veldapps-xml/index": RealXml, "../Document": Document, "../classifiers/log-toetsingsresultaat": {}
});
const Integration = amd("bxv", {
	"bxv/Profiles": harness.Profiles,
	"./profiles/xml": SikbProfiles.slice(1),
	"./profiles/csv": [],
	"./terraindex/Document": TerraIndexDocument,
	"./terraindex/Analysis": Analysis,
	"./terraindex/SikbPreview": Preview,
	"./xlsx/BknComparison": harness.loadAmd(path.resolve(__dirname, "../src/xlsx/BknComparison.js"), {
		"bxv/xlsx/Document": harness.loadAmd(path.resolve(__dirname, "../../veldapps-bxv-parser/src/xlsx/Document.js"))
	})
});
const source = `<?xml version="1.0"?>
<VeldData>
	<tblProjects><PrID>001</PrID><PrCode>PROEF</PrCode><PrName>Grond &amp; water</PrName><PrTypeCode>AA</PrTypeCode><PrCoordinateSystem>RD</PrCoordinateSystem></tblProjects>
	<tblMeasurementPoints><MpID>01</MpID><PrID>001</PrID><MpName>Peilbuis</MpName><MpTypeCode>P</MpTypeCode><MpXCoord>266652.56</MpXCoord><MpYCoord>573579.36</MpYCoord><MpGroundLevelTypeCode>BR</MpGroundLevelTypeCode><MpReferencePointTypeCode>MA</MpReferencePointTypeCode></tblMeasurementPoints>
	<tblLayers><LaID>22</LaID><MpID>01</MpID><LaFrom>0</LaFrom><LaTo>10</LaTo><LaSoilTypeCode>Z</LaSoilTypeCode><LaAd1TypeCode>S</LaAd1TypeCode><LaAd1GradationCode>1</LaAd1GradationCode><LaMedianCode>3</LaMedianCode><LaColourMainCode>BR</LaColourMainCode><LaSc1GradationCode>7</LaSc1GradationCode></tblLayers>
	<tblLayers><LaID>23</LaID><MpID>1</MpID><LaFrom>0</LaFrom><LaTo>10</LaTo></tblLayers>
	<tblJars><JrID>7</JrID><JrName>Grondveldmonster</JrName><JrFrom>0</JrFrom><JrTo>10</JrTo><JrMatrixCode>GR</JrMatrixCode><JrPackingTypeCode>PO</JrPackingTypeCode><JrBarcode>GR-7</JrBarcode><MpID>01</MpID></tblJars>
	<tblAnalysisSamples><AnID>3</AnID><AnName>Analyse grond</AnName><AnMatrix>1</AnMatrix><AnDatum>2026-12-09T08:00:00</AnDatum></tblAnalysisSamples>
	<tblSampleParts><AnID>3</AnID><JrID>7</JrID></tblSampleParts>
	<tblFilterTubes><FtID>9</FtID><FtName>Filter 9</FtName><FtReferencePointTypeCode>MA</FtReferencePointTypeCode><FtFilterFrom>50</FtFilterFrom><FtFilterTo>100</FtFilterTo><MpID>01</MpID></tblFilterTubes>
	<tblWaterSamples><WsID>3</WsID><WsName>Analyse water</WsName><WsMatrixCode>GW</WsMatrixCode><FtID>9</FtID></tblWaterSamples>
	<tblBottles><BoID>1</BoID><WsID>3</WsID><BoPackingTypeCode>FL</BoPackingTypeCode><BoBarcode>GW-1</BoBarcode></tblBottles>
	<tblAnalysisResults><AsID>11</AsID><AnID>3</AnID><AsComponentCode>692</AsComponentCode><AsUnitCode>13</AsUnitCode><AsConditionCode>1</AsConditionCode><AsMeasureReference>5</AsMeasureReference><AsMeasureValue>0</AsMeasureValue><AsAlphanumericValue>&lt;0</AsAlphanumericValue><AsMethodCode>-1</AsMethodCode></tblAnalysisResults>
	<tblAnalysisResults><AsID>12</AsID><AsComponentCode>900058</AsComponentCode><AsUnitCode>13</AsUnitCode><AsMeasureValue>2</AsMeasureValue><AsMethodCode>-1</AsMethodCode></tblAnalysisResults>
	<tblAnalysisResults><AsID>13</AsID><WsID>3</WsID><AsComponentCode>1116</AsComponentCode><AsUnitCode>14</AsUnitCode><AsConditionCode>8</AsConditionCode><AsMeasureReference>1</AsMeasureReference><AsMeasureValue>1e-6</AsMeasureValue><AsDatum>2026-12-09T10:00:00</AsDatum><AsMethodCode>123456</AsMethodCode></tblAnalysisResults>
	<tblAnalysisResults><AsID>14</AsID><AnID>3</AnID><WsID>3</WsID><AsComponentCode>692</AsComponentCode><AsUnitCode>13</AsUnitCode><AsMeasureValue>2</AsMeasureValue></tblAnalysisResults>
	<tblAnalysisResults><AsID>15</AsID><AnID>3</AnID><AsComponentCode>900058</AsComponentCode><AsUnitCode>13</AsUnitCode><AsMeasureValue>2</AsMeasureValue></tblAnalysisResults>
	<tblMetaData><Version>2.1.0</Version><DateCreated>2026-12-09T09:45:35</DateCreated></tblMetaData>
</VeldData>`;

async function run() {
	assertInstallIdempotent(Integration, harness.Profiles, ["xml", "xlsx"]);
	assert.equal(harness.Profiles.list("xml").filter(p => p.id === TerraIndexDocument.profile.id).length, 1);

	const parsed = await harness.Parser.run({ resource: { name: "project.ti", text: source }, format: "xml", type: "ti" });
	assert.equal(parsed.type, "ti");
	assert.equal(parsed.profile, TerraIndexDocument.profile.id);
	assert.equal(parsed.version, "2.1.0");
	assert.equal(parsed.capabilities.ti, true);
	assert.equal(parsed.view.Projects[0].PrID, "001");
	assert.equal(parsed.view.MeasurementPoints[0].MpID, "01");
	assert.doesNotThrow(() => JSON.stringify(parsed));
	const alternate = await harness.Parser.run({
		resource: { name: "project.xml", text: source.replaceAll("VeldData", "dsFieldProject") }
	});
	assert.equal(alternate.profile, parsed.profile);
	assert.equal(alternate.type, "ti");
	const generic = await harness.Parser.run({ resource: { name: "ordinary.xml", text: "<root><tblProjects><PrID>1</PrID></tblProjects></root>" } });
	assert.equal(generic.profile, "bxv/profiles/xml");
	assert.equal(generic.type, "xml");

	const entry = { name: "project.xml", async: async () => source };
	const context = {
		type: "zip", doc: { naam: "project.TI" }, root: { vars() { return {}; } }, entries: [entry],
		entryName: row => row.name, readText: row => row.async("string")
	};
	const archive = await TerraIndexDocument.archive.process(context);
	assert.equal(archive.facetUri, "Tabs<Document.ti>");
	assert.equal(archive.sourceEntry, "project.xml");
	assert.equal(archive.view.Projects[0].PrID, "001");
	assert.equal(await TerraIndexDocument.archive.process(Object.assign({}, context, { doc: { naam: "ordinary.zip" } })), null);
	assert.equal(await TerraIndexDocument.archive.process(Object.assign({}, context, { entries: [entry, { name: "other.xml" }] })), null);

	const report = Analysis.analyse(parsed.xml);
	const mapping = (table, field, code) => report.byKey.get(Analysis.keyOf(table, field, code));
	assert.match(mapping("tblLayers", "LaMedianCode (zand)", "3").urn, /:5$/);
	assert.match(mapping("tblLayers", "LaSc1GradationCode", "7").urn, /:9$/);
	assert.match(mapping("tblLayers", "LaColourMainCode", "BR").urn, /:10$/);
	assert.equal(mapping("tblMeasurementPoints", "MpGroundLevelTypeCode", "BR").status, "unresolved");
	assert.equal(mapping("tblAnalysisResults", "AsComponentCode", "692").status, "mapped");
	assert.equal(mapping("tblAnalysisResults", "AsMethodCode", "-1").urn, "");
	assert.equal(Analysis.optionsFor(mapping("tblAnalysisResults", "AsMethodCode", "-1")).length, 0);
	assert.equal(report.relations.find(group => group.table === "tblAnalysisResults").issues[0].status, "missing");
	assert.equal(report.relations.find(group => group.table === "tblLayers").issues[0].status, "dangling");
	const chosen = Analysis.analyse(parsed.xml, { [Analysis.keyOf("tblProjects", "PrTypeCode", "AA")]: "8" });
	assert.match(chosen.byKey.get(Analysis.keyOf("tblProjects", "PrTypeCode", "AA")).urn, /:8$/);

	const plan = Preview.prepare(report);
	assert.deepEqual(JSON.parse(JSON.stringify(plan.totals)), { projects: 1, points: 1, layers: 1, filters: 1, samples: 3, results: 2 });
	assert(plan.issues.some(row => row.row === "23" && row.issue === "invalidLink"));
	const output = Preview.write(plan);
	assert.match(output, /Grond &amp; water/);
	assert.equal(plan.labTotal, 5);
	const labRow = key => plan.labIssues.find(entry => entry.row === key);
	assert(labRow("11").exported && labRow("11").problems.some(problem => problem.code === "-1" && !problem.blocking));
	assert(labRow("12").problems.some(problem => problem.issue === "missingSample"));
	assert(labRow("12").problems.some(problem => problem.field === "AsComponentCode" && problem.code === "900058"));
	assert(labRow("14").problems.some(problem => problem.issue === "multiple"));
	assert(!labRow("15").exported);
	const linked = Analysis.analyse(parsed.xml, {
		[Analysis.keyOf("tblAnalysisResults", "AsComponentCode", "900058")]: "692",
		[Analysis.keyOf("tblAnalysisResults", "AsMethodCode", "123456")]: "1",
		[Analysis.keyOf("tblAnalysisResults", "AsMethodCode", "-1")]: "1"
	});
	const linkedPlan = Preview.prepare(linked);
	assert.equal(linkedPlan.totals.results, 3);
	assert(!linkedPlan.labIssues.find(entry => entry.row === "12").exported);
	assert(linkedPlan.labIssues.find(entry => entry.row === "11").problems.some(problem => problem.issue === "missingMethod"));
	assert(!linkedPlan.labIssues.some(entry => entry.row === "13"));
	assert.match(Preview.write(linkedPlan), /<immetingen:AnalysisProcess[^>]+>[\s\S]*?<immetingen:valuationMethod>urn:immetingen:Waardebepalingsmethode:id:1/);
	assert.equal((output.match(/<immetingen:Analysis gml:id=/g) || []).length, 2);
	assert.match(output, /<immetingen:numericValue uom="urn:immetingen:Eenheid:id:131">0<\/immetingen:numericValue><immetingen:limitSymbol>&lt;<\/immetingen:limitSymbol>/);
	assert.match(output, /<immetingen:remarks>TerraIndex: verhoogde rapportagegrens<\/immetingen:remarks>/);
	assert.match(output, /<immetingen:reportingLimit[^>]+>0<\/immetingen:reportingLimit>/);
	assert.match(output, /<immetingen:barcode>GW-1<\/immetingen:barcode>/);
	assert.match(output, /<immetingen:barcode>GR-7<\/immetingen:barcode>/);
	assert.match(output, /urn:immetingen:Hoedanigheid:id:1/);
	assert.match(output, /<immetingen:numericValue uom="urn:immetingen:Eenheid:id:14">1e-6/);
	assert.match(output, /<om:featureOfInterest xlink:href="#TI-water-/);
	assert.match(output, /<om:featureOfInterest xlink:href="#TI-sample-/);
	assert.match(output, /<sam:relatedSamplingFeature xlink:href="#TI-filter-/);
	assert.match(output, /<sam:relatedSamplingFeature xlink:href="#TI-jar-/);
	assert.match(output, /<imsikb0101:samplesInProject xlink:href="#TI-sample-/);
	assert.match(output, /urn:immetingen:BodemsoortMediaan:id:5/);
	assert.match(output, /<immetingen:value uom="urn:immetingen:Eenheid:id:19">0<\/immetingen:value>/);
	const ids = Array.from(output.matchAll(/gml:id="([^"]+)"/g), match => match[1]);
	assert.equal(new Set(ids).size, ids.length);
	Array.from(output.matchAll(/xlink:href="#([^"]+)"/g), match => match[1]).forEach(id => assert(ids.includes(id)));
	const reopened = await harness.Parser.run({ resource: { name: "preview.xml", text: output } });
	assert.equal(reopened.facetUri, "veldapps-imsikb/Tabs<Document.sikb>");
	assert.equal(reopened.version, Preview.version);

	if(process.env.TERRAINDEX_EXAMPLE_XML) {
		const actual = await harness.Parser.run({
			resource: { name: "11008.xml", text: fs.readFileSync(process.env.TERRAINDEX_EXAMPLE_XML, "utf8") }
		});
		const inspected = Analysis.analyse(actual.xml);
		assert.equal(inspected.tables.tblAnalysisResults.length, 4328);
		assert.equal(inspected.relations.find(group => group.table === "tblAnalysisResults").issues.length, 415);
		assert.equal(inspected.relations.find(group => group.table === "tblAssessmentProperties").issues.length, 125);
		assert.equal(inspected.unlinkedSamples, 223);
		const actualPlan = Preview.prepare(inspected);
		assert.equal(actualPlan.totals.points, 15);
		const actualOutput = Preview.write(actualPlan);
		const opened = await harness.Parser.run({ resource: { name: "preview.xml", text: actualOutput } });
		assert.equal(opened.facetUri, "veldapps-imsikb/Tabs<Document.sikb>");
		if(process.env.TERRAINDEX_PREVIEW_XML) fs.writeFileSync(process.env.TERRAINDEX_PREVIEW_XML, actualOutput);
		console.log("BO253418:", JSON.stringify({
			totals: actualPlan.totals, mappingRows: inspected.mappings.length, exportMessages: actualPlan.issues.length,
			labMessages: actualPlan.labIssues.length, noSample: actualPlan.labIssues.filter(row =>
				row.problems.some(problem => problem.issue === "missingSample")).length
		}));
	}
	console.log("TerraIndex recognition, archive routing, codes, source links and SIKB reopening verified.");
}

run().catch(error => { console.error(error); process.exitCode = 1; });
