"use strict";

const assert = require("assert");
const path = require("path");
const { loadAmd } = require("../../veldapps-bxv-parser/test/amd");

const packageRoot = path.resolve(__dirname, "..");
const geometry = {
	arrX: value => value === undefined || value === null ? [] : Array.isArray(value) ? value : [value],
	createGeometryCache: () => ({}),
	openLayersGeometryFrom: () => null
};
const documentModel = loadAmd(path.join(packageRoot, "src/DocumentModel.js"), {
	"./ol/geometry": geometry
});
const common = loadAmd(path.join(packageRoot, "src/ol/layers/common.js"), {
	ol: {},
	"../../DocumentModel": documentModel,
	"../geometry": geometry
});
const profiles = loadAmd(path.join(packageRoot, "src/Profiles.js"), {
	"./ol/layers/common": common,
	"./ol/geometry": geometry,
	"./guess": () => ""
});
const rendering = loadAmd(path.join(packageRoot, "src/rendering/profiles.js"), {
	"../ol/layers/common": common
});
const xmlRoot = path.resolve(packageRoot, "../veldapps-xml/src");
const Xml = loadAmd(path.join(xmlRoot, "index.js"), {
	"./fast-xml-parser/parser": require(path.join(xmlRoot, "fast-xml-parser/parser")),
	"./comment-parser": {},
	"js/nameOf": { methods: [] }
});

const source = `
<imsikb0101:FeatureCollectionIMSIKB0101
  xmlns:imsikb0101="http://www.sikb.nl/imsikb0101"
  xmlns:immetingen="http://www.sikb.nl/immetingen"
  xmlns:sam="http://www.opengis.net/sampling/2.0"
  xmlns:gml="http://www.opengis.net/gml/3.2"
  xmlns:xlink="http://www.w3.org/1999/xlink">
  <imsikb0101:featureMember>
    <imsikb0101:Borehole gml:id="_11111111-1111-1111-1111-111111111111">
      <immetingen:name>B01</immetingen:name>
    </imsikb0101:Borehole>
  </imsikb0101:featureMember>
  <imsikb0101:featureMember>
    <imsikb0101:Sample gml:id="_22222222-2222-2222-2222-222222222222">
      <sam:relatedSamplingFeature><sam:SamplingFeatureComplex>
        <sam:role xlink:href="urn:immetingen:RelatedSamplingFeatureRollen:id:6"/>
        <sam:relatedSamplingFeature xlink:href="#_11111111-1111-1111-1111-111111111111"/>
      </sam:SamplingFeatureComplex></sam:relatedSamplingFeature>
      <immetingen:name>M1</immetingen:name>
      <immetingen:upperDepth><immetingen:Depth><immetingen:value uom="urn:immetingen:Eenheid:id:19">0</immetingen:value></immetingen:Depth></immetingen:upperDepth>
      <immetingen:lowerDepth><immetingen:Depth><immetingen:value uom="urn:immetingen:Eenheid:id:19">50</immetingen:value></immetingen:Depth></immetingen:lowerDepth>
    </imsikb0101:Sample>
  </imsikb0101:featureMember>
  <imsikb0101:featureMember>
    <imsikb0101:Sample gml:id="_33333333-3333-3333-3333-333333333333">
      <sam:relatedSamplingFeature><sam:SamplingFeatureComplex>
        <sam:role xlink:href="urn:immetingen:RelatedSamplingFeatureRollen:id:6"/>
        <sam:relatedSamplingFeature xlink:href="#_11111111-1111-1111-1111-111111111111"/>
      </sam:SamplingFeatureComplex></sam:relatedSamplingFeature>
      <immetingen:name>M2</immetingen:name>
      <immetingen:upperDepth><immetingen:Depth><immetingen:value uom="urn:immetingen:Eenheid:id:19">70</immetingen:value></immetingen:Depth></immetingen:upperDepth>
      <immetingen:lowerDepth><immetingen:Depth><immetingen:value uom="urn:immetingen:Eenheid:id:19">120</immetingen:value></immetingen:Depth></immetingen:lowerDepth>
    </imsikb0101:Sample>
  </imsikb0101:featureMember>
</imsikb0101:FeatureCollectionIMSIKB0101>`;
const xml = Xml.parse(source, {
	namespaces: {
		imsikb0101: ["http://www.sikb.nl/imsikb0101"],
		immetingen: ["http://www.sikb.nl/immetingen"],
		sam: ["http://www.opengis.net/sampling/2.0"]
	},
	decodeHTMLchar: true,
	comments: false
});
const document = { type: "sikb/15.0", version: "15.0", xml: xml };
const collected = profiles.collectBoreholeProfiles(document);
const [surfaceSample, deeperSample] = collected.context.sampleObjects;

assert.strictEqual(surfaceSample["immetingen:upperDepth"]["immetingen:Depth"]["immetingen:value"]["#text"], 0,
	"de XML-parser levert een numerieke nul voor de bovengrens");
assert.strictEqual(common.upperDepthOf(surfaceSample), 0);
assert.strictEqual(common.upperDepthOf(deeperSample), 70);
assert.deepStrictEqual(Array.from(collected.profiles[0].intervals.filter(interval => interval.kind === "Monster"),
	interval => [interval.upper, interval.lower]), [[0, 50], [70, 120]]);

const card = rendering.renderBoreholeProfileCard(collected.profiles[0], 0,
	{ count: 0, items: {} }, "zero-depth-test");
assert.strictEqual((card.match(/class='profile-sample profile-clickable-shape'/g) || []).length, 2,
	"beide monsters moeten rechts van de boring zichtbaar zijn");

const deferred = profiles.collectBoreholeProfiles(document, { deferIntervals: true });
profiles.hydrateBoreholeProfile(deferred.profiles[0], deferred.context);
assert.deepStrictEqual(Array.from(deferred.profiles[0].intervals.filter(interval => interval.kind === "Monster"),
	interval => [interval.upper, interval.lower]), [[0, 50], [70, 120]],
	"uitgestelde profielopbouw moet de bovengrens van 0 cm behouden");

console.log("SIKB profiles preserve zero-depth samples");
