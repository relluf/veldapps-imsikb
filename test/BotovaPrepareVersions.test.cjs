"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

let dom;
try {
    dom = require("@xmldom/xmldom");
} catch(error) {
    dom = require(path.resolve(__dirname, "../../VA-shell/node_modules/@xmldom/xmldom"));
}
const source = fs.readFileSync(path.resolve(__dirname, "../src/botova/prepare-request-xml.js"), "utf8");
let prepare;
new Function("define", source)(factory => { prepare = factory().prepare; });
const run = xml => prepare(xml, new dom.DOMParser(), new dom.XMLSerializer());

const namespaces = `xmlns:imsikb0101="http://www.sikb.nl/imsikb0101"
    xmlns:immetingen="http://www.sikb.nl/immetingen"
    xmlns:gml="http://www.opengis.net/gml/3.2"
    xmlns:om="http://www.opengis.net/om/2.0"
    xmlns:sam="http://www.opengis.net/sampling/2.0"
    xmlns:spec="http://www.opengis.net/samplingSpecimen/2.0"
    xmlns:xlink="http://www.w3.org/1999/xlink"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"`;
const analysis = `<immetingen:Analysis gml:id="analysis-1">
    <om:featureOfInterest xlink:href="#sample-1"/>
    <om:result xsi:type="immetingen:AnalyticResultType">
        <immetingen:numericValue uom="urn:immetingen:eenheid:id:58">0.5</immetingen:numericValue>
    </om:result>
</immetingen:Analysis>`;
const sample = relatedObservation => `<imsikb0101:featureMember><imsikb0101:Sample gml:id="sample-1">
    <spec:specimenType xlink:href="urn:immetingen:MonsterType:id:10"/>
    ${relatedObservation}
</imsikb0101:Sample></imsikb0101:featureMember>`;
const document = (version, members, dataflow = "") =>
    `<imsikb0101:FeatureCollectionIMSIKB0101 ${namespaces}>
        <imsikb0101:metaData><imsikb0101:version>${version}</imsikb0101:version>${dataflow}</imsikb0101:metaData>
        ${members}
    </imsikb0101:FeatureCollectionIMSIKB0101>`;
const dataflow = `<imsikb0101:dataflow>urn:imsikb0101:DatastroomType:id:7</imsikb0101:dataflow>`;
assert.throws(() => run(document("14.9.0", "")), error =>
    error.message === "Dit document bevat geen analysemonsters voor de BoToVa-toetsing.");

const legacyAnalysis = analysis.replace(
    '<om:result xsi:type="immetingen:AnalyticResultType">',
    '<om:result><immetingen:AnalyticResult>'
).replace('</om:result>', '</immetingen:AnalyticResult></om:result>');
for(const version of ["13.0.0", "13.1.0", "13.2.0", "13.3.0", "13.4.0", "13.5.0"]) {
    const members = sample(`<sam:relatedObservation xlink:href="#analysis-1"/>`) +
        `<imsikb0101:featureMember>${legacyAnalysis}</imsikb0101:featureMember>`;
    const prepared = run(document(version, members));
    assert.equal(prepared.version, version);
    assert.equal(prepared.stats.removedAnalyses, 0);
    assert.equal(prepared.stats.addedLimitSymbols, 0, "13.x keeps its separate AnalyticResult route");
    assert.equal(prepared.stats.updatedDataflow, 1);
    assert.match(prepared.xml, /<imsikb0101:dataflow>urn:imsikb0101:DatastroomType:id:7<\/imsikb0101:dataflow>/);
}
for(const version of ["14.3.0", "14.4.0", "14.5.0", "14.6.0", "14.7.0", "14.8.0", "14.9.0"]) {
    const xml = document(version, sample(`<sam:relatedObservation xlink:href="#analysis-1"/>`) +
        `<imsikb0101:featureMember>${analysis}</imsikb0101:featureMember>`);
    const prepared = run(xml);
    assert.equal(prepared.version, version);
    assert.equal(prepared.stats.removedAnalyses, 0);
    assert.equal(prepared.stats.addedLimitSymbols, 1);
    assert.equal(prepared.stats.addedAlphanumericValues, 1);
    assert.equal(prepared.stats.updatedDataflow, 1);
    assert.match(prepared.xml, /<imsikb0101:dataflow>urn:imsikb0101:DatastroomType:id:7<\/imsikb0101:dataflow>/);
}
for(const version of ["15.0", "15.0.0"]) {
    const xml = document(version, sample(`<sam:relatedObservation>${analysis}</sam:relatedObservation>`), dataflow);
    const prepared = run(xml);
    assert.equal(prepared.version, version);
    assert.equal(prepared.stats.removedAnalyses, 0, "embedded SIKB 15 analysis is retained");
    assert.equal(prepared.stats.addedLimitSymbols, 1);
    assert.equal(prepared.stats.addedAlphanumericValues, 1);
    assert.match(prepared.xml, /<sam:relatedObservation><immetingen:Analysis/);
    assert.equal(prepared.stats.updatedDataflow, 0, "existing BoToVa stream stays unchanged");
}
for(const version of ["13.5.0", "14.8.0", "14.9.0", "15.0", "15.0.0"]) {
    const members = version.startsWith("13.") ? sample(`<sam:relatedObservation xlink:href="#analysis-1"/>`) +
        `<imsikb0101:featureMember>${legacyAnalysis}</imsikb0101:featureMember>` :
        version.startsWith("14.") ? sample(`<sam:relatedObservation xlink:href="#analysis-1"/>`) +
        `<imsikb0101:featureMember>${analysis}</imsikb0101:featureMember>` :
        sample(`<sam:relatedObservation>${analysis}</sam:relatedObservation>`);
    for(const sourceDataflow of ["", dataflow.replace(":id:7", ":id:4"),
        dataflow.replace(":id:7", ":id:8"), dataflow]) {
        const original = document(version, members, sourceDataflow);
        const converted = run(original);
        assert.equal(converted.stats.updatedDataflow, sourceDataflow === dataflow ? 0 : 1);
        assert.match(converted.xml, /<imsikb0101:dataflow>urn:imsikb0101:DatastroomType:id:7<\/imsikb0101:dataflow>/);
        assert.equal((converted.xml.match(/<imsikb0101:dataflow>/g) || []).length, 1);
        assert.equal(original, document(version, members, sourceDataflow), "source XML stays unchanged");
        assert.equal(run(converted.xml).stats.updatedDataflow, 0, "prepared stream is stable");
    }
}
assert.throws(() => run(document("15.1", sample(`<sam:relatedObservation>${analysis}</sam:relatedObservation>`), dataflow)),
    /ondersteunt deze SIKB-versie niet/);
console.log("BoToVa client preparation and dataflow 7 for all supported SIKB versions passed");
