"use strict";

const assert = require("assert");
const path = require("path");
const parserRoot = path.resolve(__dirname, "../../veldapps-bxv-parser");
const { assertInstallIdempotent, runCases } = require(path.join(parserRoot, "test/Contract"));
const { createHarness } = require(path.join(parserRoot, "test/ParserHarness"));
const harness = createHarness();
const xmlRoot = path.resolve(__dirname, "../../veldapps-xml/src");
const RealXml = harness.loadAmd(path.join(xmlRoot, "index.js"), {
	"./fast-xml-parser/parser": require(path.join(xmlRoot, "fast-xml-parser/parser")),
	"./comment-parser": {},
	"js/nameOf": { methods: [] }
});
const SikbDocument = harness.loadAmd(path.resolve(__dirname, "../src/Document.js"), {
	"veldapps-xml/index": harness.Xml
});
const LogToetsingsresultaat = harness.loadAmd(path.resolve(__dirname, "../src/classifiers/log-toetsingsresultaat.js"));
const XmlProfiles = harness.loadAmd(path.resolve(__dirname, "../src/profiles/xml.js"), {
	module: { id: "veldapps-imsikb/profiles/xml" },
	"veldapps-xml/index": harness.Xml,
	"../Document": SikbDocument,
	"../classifiers/log-toetsingsresultaat": LogToetsingsresultaat
}, { id: "veldapps-imsikb/profiles/xml" });
const CsvService = harness.loadAmd(path.join(parserRoot, "src/services/csv.js"), {
	"papaparse": require(path.join(parserRoot, "node_modules/papaparse"))
});
const CsvProfiles = harness.loadAmd(path.resolve(__dirname, "../src/profiles/csv.js"), {
	"bxv/services/csv": CsvService
});
const Bxv = harness.loadAmd(path.resolve(__dirname, "../src/bxv.js"), {
	"bxv/Profiles": harness.Profiles,
	"./profiles/xml": XmlProfiles,
	"./profiles/csv": CsvProfiles,
	"./terraindex/Document": { profile: { id: "veldapps-imsikb/terraindex" } },
	"./terraindex/Analysis": {},
	"./terraindex/SikbPreview": {},
	"./xlsx/BknComparison": harness.loadAmd(path.resolve(__dirname, "../src/xlsx/BknComparison.js"), {
		"bxv/xlsx/Document": harness.loadAmd(path.join(parserRoot, "src/xlsx/Document.js"))
	})
}, { id: "veldapps-imsikb/bxv" });

assertInstallIdempotent(Bxv, harness.Profiles, ["xml", "csv", "xlsx"]);

runCases(harness.Parser, [{
	base: __dirname,
	fixture: "fixtures/sikb-14.9.xml",
	expect: {
		format: "bxv/formats/xml",
		profile: "veldapps-imsikb/profiles/xml",
		type: "sikb/14.9",
		version: "14.9",
		facetUri: "veldapps-imsikb/Tabs<Document.sikb>",
		capabilities: ["sikb", "xml", "view"],
		rootKeys: ["FeatureCollectionIMSIKB0101"]
	}
}, {
	resource: {
		uri: "memory/Toetsingsresultaat-T12-log-test.xml",
		text: "<ArrayOfLogRecord><LogRecord><LogType>ERROR</LogType></LogRecord></ArrayOfLogRecord>"
	},
	expect: {
		format: "bxv/formats/xml",
		profile: "veldapps-imsikb/profiles/xml/log-toetsingsresultaat",
		type: "sikb/log-toetsingsresultaat",
		version: "1.0",
		facetUri: "veldapps-imsikb/Tabs<Document.sikb.log>",
		capabilities: ["sikb", "xml", "view"],
		rootKeys: ["ArrayOfLogRecord"]
	}
}, {
	resource: {
		uri: "memory/Toetsingsresultaat-T13-log-test.XML",
		text: "<?xml version=\"1.0\"?>\n<ArrayOfLogRecord>\n  <LogRecord><LogType>SUCCESS</LogType></LogRecord>\n</ArrayOfLogRecord>"
	},
	expect: {
		profile: "veldapps-imsikb/profiles/xml/log-toetsingsresultaat",
		type: "sikb/log-toetsingsresultaat"
	}
}, {
	resource: {
		uri: "memory/Toetsingsresultaat-T12-test.xml",
		text: "<ArrayOfLogRecord><LogRecord/></ArrayOfLogRecord>"
	},
	expect: { profile: "bxv/profiles/xml", type: "xml" }
}, {
	resource: {
		uri: "memory/Toetsingsresultaat-T12-log-test.xml",
		text: "<Other><LogRecord/></Other>"
	},
	expect: { profile: "bxv/profiles/xml", type: "xml" }
}, {
	resource: {
		uri: "memory/Toetsingsresultaat-T12-log-test.xml",
		text: "<ArrayOfLogRecord><Other/><LogRecord/></ArrayOfLogRecord>"
	},
	expect: { profile: "bxv/profiles/xml", type: "xml" }
}, {
	resource: {
		uri: "memory/sikb-validation.csv",
		text: "Type,Groep,Melding\nWarning,xml-bestand,Controleer rapport\nError,imsikb0101:Layer,Bij Laag _b7738f4f-449f-e411-19f4-534fb6574c47 ontbreekt grondsoort"
	},
	expect: {
		format: "bxv/formats/csv",
		profile: "veldapps-imsikb/profiles/csv/validatieresultaat",
		type: "sikb/validatieresultaat/csv",
		facetUri: "veldapps-imsikb/Tabs<Document.sikb.validation-csv>",
		capabilities: ["csv", "rows", "validation", "sikb", "view"],
		rootKeys: ["rows", "headers"]
	}
}, {
	resource: {
		uri: "memory/ordinary.csv",
		text: "Type,Groep,Omschrijving\nError,xml-bestand,Geen validatierapport"
	},
	expect: { profile: "bxv/profiles/csv", type: "csv" }
}, {
	base: __dirname,
	fixture: "fixtures/generic.xml",
	expect: { profile: "bxv/profiles/xml", type: "xml", version: "generic" }
}]).then(() => {
	assert.strictEqual(LogToetsingsresultaat.matches("<ArrayOfLogRecord><LogRecord/>", {
		resource: { name: "Toetsingsresultaat-T12-log-test.txt" }
	}), false, "non-XML extension must not match");
	const profile = XmlProfiles[0];
	const single = RealXml.parse("<ArrayOfLogRecord><LogRecord><LogType>ATTENTION</LogType></LogRecord></ArrayOfLogRecord>");
	profile.interpret({}, single, result => {
		assert.strictEqual(result.view.LogRecord.length, 1, "single LogRecord must remain a table row");
		assert.strictEqual(result.view.LogRecord[0].LogType, "ATTENTION");
	});
	const multiple = RealXml.parse("<ArrayOfLogRecord><LogRecord><LogType>ERROR</LogType></LogRecord><LogRecord><LogType>SUCCESS</LogType></LogRecord></ArrayOfLogRecord>");
	profile.interpret({}, multiple, result => {
		assert.deepStrictEqual(Array.from(result.view.LogRecord, row => row.LogType), ["ERROR", "SUCCESS"]);
	});
	console.log("SIKB parser contract tests passed");
}).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
