"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const { loadAmd, defaultJs } = require("../../veldapps-bxv-parser/test/amd");
const packages = path.resolve(__dirname, "../..");
const js = defaultJs();
const nameOf = loadAmd(path.join(packages, "../cavalion.org/cavalion-js/src/js/nameOf.js"), {}, { js });
js.nameOf = nameOf;
js.sf = (format, ...values) => {
	let index = 0;
	return format.replace(/%[nsdH]/g, spec => {
		const value = values[index++];
		return spec === "%n" ? String(nameOf(value)) : String(value);
	});
};
const Xml = loadAmd(path.join(packages, "veldapps-xml/src/index.js"), {
	"./fast-xml-parser/parser": require(path.join(packages, "veldapps-xml/src/fast-xml-parser/parser")),
	"./comment-parser": {}, "js/nameOf": nameOf
}, { js });
const guess = loadAmd(path.resolve(__dirname, "../src/guess.js"));
const lookup = key => key === "unit:cm" ? { Code: "cm" } :
	key === "urn:imsikb0101:Laagtype:id:2" ? { Code: "in situ" } : null;
loadAmd(path.resolve(__dirname, "../src/js/nameOf/methods.js"), {
	"veldapps-xml/index": Xml, "../../lookup": lookup, "../../guess": guess, "js/nameOf": nameOf
}, { js, globals: { Math: Object.assign(Object.create(Math), { f: Number }) } });
const depth = value => ({ "immetingen:Depth": {
	"immetingen:value": { "#text": String(value), "@_uom": "unit:cm" }
} });
for(const [upper, lower] of [[0, 50], [50, 100], [100, 150]]) {
	const layer = {
		"@_gml:id": "_layer-" + upper,
		"imsikb0101:upperDepth": depth(upper), "imsikb0101:lowerDepth": depth(lower),
		"imsikb0101:layerType": { "@_xlink:href": "urn:imsikb0101:Laagtype:id:2" }
	};
	const wrapped = { "imsikb0101:Layer": layer };
	const before = JSON.stringify(layer);
	const expected = upper + " cm-" + lower + " cm in situ (urn:2)";
	assert.equal(nameOf(wrapped), expected, "wrapped layers keep their established description");
	assert.equal(nameOf(layer), expected, "raw layers use exactly the same formatter");
	layer["immetingen:name"] = "internal label";
	assert.equal(nameOf(layer), nameOf({ "imsikb0101:Layer": layer }),
		"an incidental name field does not make the two object forms diverge");
	delete layer["immetingen:name"];
	assert.equal(JSON.stringify(layer), before, "name formatting does not change source data");
}
const missing = { "@_gml:id": "_missing", "imsikb0101:lowerDepth": depth(50),
	"imsikb0101:layerType": { "@_xlink:href": "urn:imsikb0101:Laagtype:id:2" } };
assert.equal(nameOf(missing), nameOf({ "imsikb0101:Layer": missing }), "missing depth keeps the same placeholder");
const plain = { "@_gml:id": "_plain" };
assert.equal(nameOf(plain), "_plain", "unrecognized objects retain their GML-ID fallback");
const sample = { "@_gml:id": "_sample", "immetingen:name": "BM1", "spec:specimenType": { "@_xlink:href": "urn:10" } };
assert.equal(nameOf(sample), "BM1", "sample naming stays intact");
console.log("PASS wrapped and raw Layer names, zero depth, named layers, missing depth and unchanged fallbacks");
