"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

async function run() {
	const source = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
	const start = source.indexOf("function botovaChildUri(");
	const end = source.indexOf("function setBotovaTestingNodeLoading(", start);
	assert(start >= 0 && end > start);
	const original = { xml: { source: true } };
	const sourceAnalysis = { "@_gml:id": "source-1", "om:result": {
		"immetingen:alphanumericValue": "5 mg/kg"
	} };
	const sample = { "@_gml:id": "sample-1" };
	const conclusionA = { id: 1 };
	const conclusionB = { id: 2 };
	const compact = { xml: { compact: true } };
	let parsedText;
	let reportSource;
	let displayed = "";
	const previewNode = {
		querySelector(selector) {
			return selector === "[data-botova-overview]" ?
				{ set outerHTML(html) { displayed = html; } } : null;
		}
	};
	const inputForm = { qs(selector) {
		assert.equal(selector, "#sikb_preview_html");
		return { getNode: () => previewNode };
	} };
	const sourceForm = { vars(path) {
		assert.deepEqual(path, ["parser-document-result"]);
		return original;
	} };
	const sourceNode = { getVar: () => ({ getForm: () => sourceForm }) };
	const resultNode = {
		getParent: () => inputNode,
		vars: () => ({ uri: "/Toetsingsresultaat-T12-run-0.xml", text: "<result/>" })
	};
	const inputNode = {
		getControls: () => [resultNode],
		getParent: () => sourceNode,
		getVar: () => ({ getForm: () => inputForm })
	};
	const common = {
		featureNameOf: () => "MM01",
		textOf: value => String(value || "")
	};
	const testing = {
		nulToetsoordeelIdsOfToetsing: () => ["1", "2"],
		gmlIdOf: item => item["@_gml:id"],
		toetsoordeelOfConclusion: conclusion => conclusion === conclusionA ?
			{ Afkorting: "W", Kleur: "#ffff00", Omschrijving: "Wonen" } :
			{ Afkorting: "I", Kleur: "#ff0000", Omschrijving: "Interventiewaarde" }
	};
	const analysisReport = { buildReport(sourceResult) {
		reportSource = sourceResult;
		return {
			rows: [{
				sourceAnalysis, sample, calculatedAnalyses: [{
                    "om:result": { "immetingen:alphanumericValue": "6 mg/kg" }
                }], conclusions: [conclusionA, conclusionB]
			}],
			sampleRows: [{ sourceSample: sample, conclusions: [conclusionA] }],
			stats: {
				testedAnalyses: 1, conclusions: 2, sourceSamples: 1,
				testedSamples: 1, sampleConclusions: 1,
				missingCalculatedRefs: [], missingSourceRefs: []
			}
		};
	} };
	const stream = { hasInformativeClassification: () => false, collect(text) {
		parsedText = text;
		return compact;
	} };
	const helpers = new Function(
		"SikbCommon", "BotovaTesting", "SikbAnalysisReport", "BotovaStreamResult",
		"js", "sikbLocale", "escapeBotovaToastText", "O",
		"const botovaTestingRuns = new WeakMap();" +
		"const botovaOverviewLinks = new WeakMap();" +
		"const botovaOverviewExpanded = new WeakMap();" +
		"const botovaRetrying = new WeakMap();" +
		"const botovaAnalysisStates = new WeakMap();" +
		source.slice(start, end) +
		"; return { renderBotovaTestingOverview, openBotovaOverviewFile };"
	)(common, testing, analysisReport, stream, {},
		key => key, value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;"),
		() => { throw new Error("raw XML should not open when viewing analyses"); });
	const first = helpers.renderBotovaTestingOverview(inputNode);
	assert.match(first, /data-botova-analysis='0'/);
	const target = {
		closest(selector) { return selector === "[data-botova-analysis]" ? this : null; },
		getAttribute(name) { return name === "data-botova-analysis" ? "0" : null; }
	};
	const action = { up: () => inputNode };
	const event = { target, preventDefault() {}, stopPropagation() {} };
	assert.equal(helpers.openBotovaOverviewFile(action, event), true);
	await new Promise(resolve => setTimeout(resolve, 5));
	assert.equal(parsedText, "<result/>");
	assert.equal(reportSource, original, "the original SIKB model is the analysis anchor");
	assert.match(displayed, /MM01/);
	assert.match(displayed, /5 mg\/kg/);
    assert.match(displayed, /6 mg\/kg/);
    assert.match(displayed, /data-botova-analysis-filter/);
	assert.match(displayed, /Wonen/);
	assert.match(displayed, /Interventiewaarde/);
	assert.match(displayed, /Monsteroordelen/);
	assert.match(displayed, /1 van 1 bronmonsters met oordeel/);
}
run().catch(error => { console.error(error); process.exitCode = 1; });
