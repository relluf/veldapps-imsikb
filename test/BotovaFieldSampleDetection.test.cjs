"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.resolve(__dirname, "../src/botova/prepare-request-xml.js"), "utf8");
const descendants = source.slice(source.indexOf("\tfunction descendants("),
    source.indexOf("\tfunction analyticResultType("));
const fieldSample = source.slice(source.indexOf("\tfunction isFieldSample("),
    source.indexOf("\tfunction prepare(", source.indexOf("\tfunction isFieldSample(")));
const { isFieldSample, removeFieldSamples } = new Function("IMSIKB", "SPEC", "XLINK",
    descendants + fieldSample + "return { isFieldSample, removeFieldSamples };")
    ("im-sikb", "spec", "xlink");

function sampleWithType(value, namespace = "spec", attribute = true) {
    const type = {
        textContent: attribute ? "" : value,
        getAttributeNS(ns, name) { return ns === "xlink" && name === "href" && attribute ? value : ""; }
    };
    return {
        getElementsByTagNameNS(ns, name) {
            return ns === namespace && name === "specimenType" ? [type] : [];
        }
    };
}

assert.equal(isFieldSample(sampleWithType("urn:immetingen:MonsterType:id:1")), true);
assert.equal(isFieldSample(sampleWithType("urn:immetingen:MonsterType:id:10")), false);
assert.equal(isFieldSample(sampleWithType("veldmonster", "im-sikb", false)), true);
assert.equal(isFieldSample(sampleWithType("onbekend")), false);
const removed = [];
function member(sample) {
    const node = { namespaceURI: "im-sikb", localName: "featureMember",
        parentNode: { removeChild(child) { removed.push(child); } } };
    sample.parentNode = node;
    return sample;
}
const field = member(sampleWithType("urn:immetingen:MonsterType:id:1"));
const anotherField = member(sampleWithType("urn:immetingen:MonsterType:id:1"));
const analysis = member(sampleWithType("urn:immetingen:MonsterType:id:10"));
assert.equal(removeFieldSamples([field, anotherField, analysis]), 2);
assert.deepEqual(removed, [field.parentNode, anotherField.parentNode]);
console.log("BoToVa veldmonsterherkenning passed");
