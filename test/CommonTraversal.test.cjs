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
console.log("SIKB traversal and testing detection passed");
