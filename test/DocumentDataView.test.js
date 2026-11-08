"use strict";
const assert = require("assert");
const path = require("path");
const packages = path.resolve(__dirname, "../..");
const {loadAmd} = require(path.join(packages, "veldapps-bxv-parser/test/amd"));
const Xml = loadAmd(path.join(packages, "veldapps-xml/src/index.js"), {
	"./fast-xml-parser/parser": require(path.join(packages, "veldapps-xml/src/fast-xml-parser/parser")),
	"./comment-parser": {}, "js/nameOf": {methods: []}
});
const Document = loadAmd(path.resolve(__dirname, "../src/Document.js"), {"veldapps-xml/index": Xml});
for(const prefix of ["", "imsikb0101:"]) {
	const xml = `<imsikb0101:FeatureCollectionIMSIKB0101 xmlns:imsikb0101="http://www.sikb.nl/imsikb0101" xmlns="http://www.sikb.nl/imsikb0101" xmlns:gml="http://www.opengis.net/gml/3.2" xmlns:xlink="http://www.w3.org/1999/xlink"><${prefix}featureMember><${prefix}Project gml:id="p1"><${prefix}name>Project</${prefix}name></${prefix}Project></${prefix}featureMember><${prefix}featureMember><${prefix}Borehole gml:id="b1"/></${prefix}featureMember></imsikb0101:FeatureCollectionIMSIKB0101>`;
	const parsed = Xml.parse(xml, {defaultNSPrefix: false});
	const root = parsed["imsikb0101:FeatureCollectionIMSIKB0101"];
	const before = Object.keys(root);
	const view = Document.view(parsed, "sikb/13.5.0", "13.5.0");
	assert.strictEqual(view[prefix + "Project"].length, 1);
	assert.strictEqual(view[prefix + "Borehole"].length, 1);
	assert.deepStrictEqual(Object.keys(root), before, "view adapter must not add keys to parsed XML");
}
console.log("SIKB Data view accepts default and explicit namespace prefixes");
