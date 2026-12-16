"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { loadAmd } = require("../../veldapps-bxv-parser/test/amd");

const packageRoot = path.resolve(__dirname, "..");
const geometry = {
	arrX: value => value == null ? [] : Array.isArray(value) ? value : [value],
	createGeometryCache: () => ({}),
	openLayersGeometryFrom: () => null
};
const documentModel = loadAmd(path.join(packageRoot, "src/DocumentModel.js"), {
	"./ol/geometry": geometry
});
const common = loadAmd(path.join(packageRoot, "src/ol/layers/common.js"), {
	ol: {}, "../../DocumentModel": documentModel, "../geometry": geometry
});
const profiles = loadAmd(path.join(packageRoot, "src/profiles.js"), {
	"./ol/layers/common": common, "./ol/geometry": geometry, "./guess": () => ""
});
const rendering = loadAmd(path.join(packageRoot, "src/rendering/profiles.js"), {
	"../ol/layers/common": common
});
const xmlRoot = path.resolve(packageRoot, "../veldapps-xml/src");
const Xml = loadAmd(path.join(xmlRoot, "index.js"), {
	"./fast-xml-parser/parser": require(path.join(xmlRoot, "fast-xml-parser/parser")),
	"./comment-parser": {}, "js/nameOf": { methods: [] }
});

const point = name => ({ "@_gml:id": "_" + name, "immetingen:name": name });
const borehole = point("B01"), trench = point("T01"), plot = point("P01"), generic = point("M01");
const otherBorehole = point("B99"), otherTrench = point("T99");
const ref = object => ({ "@_xlink:href": "#" + object["@_gml:id"] });
function view(projects, extras) {
	return Object.assign({
		"imsikb0101:Project": projects,
		"imsikb0101:Borehole": [borehole, otherBorehole],
		"imsikb0101:Trench": [trench, otherTrench],
		"imsikb0101:Plot": [plot],
		"immetingen:MeasurementObject": [generic],
		"imsikb0101:Sample": [point("sample")],
		"imsikb0101:SoilLocation": [point("location")]
	}, extras);
}
const collect = source => profiles.collectBoreholeProfiles({ type: "sikb/14.9", version: "14.9", view: source });
const names = collection => Array.from(collection.profiles, profile => profile.name);

const selected = collect(view([{ "imsikb0101:measurementObjects": [ref(trench), ref(borehole),
	ref(trench), ref(plot), ref(generic), { "@_xlink:href": "#missing" }] }]));
assert.deepStrictEqual(names(selected), ["B01", "M01", "P01", "T01"],
	"de projectcollectie bepaalt de selectie zonder overige globale boringen of sleuven");
assert.strictEqual(selected.context.objects.boreholes.length, 2,
	"de oorspronkelijke modelcollecties behouden hun eigen entiteittypen");
assert.strictEqual(selected.context.boreholeIndex._T01, trench,
	"het profielindex ondersteunt ook monsters bij sleuven");
assert.strictEqual(selected.context.boreholeIndex._B99, undefined);
assert.strictEqual(selected.context.objectTypeCache.get(trench), "Trench");
assert.strictEqual(selected.context.objectTypeCache.get(plot), "Plot");

for(const empty of [[], "", null]) {
	assert.deepStrictEqual(names(collect(view([{ "imsikb0101:measurementObjects": empty }]))), [],
		"een aanwezige lege projectcollectie activeert geen modelterugval");
}
assert.deepStrictEqual(names(collect(view([{ measurementObjects: [{ "@_xlink:href": "#missing" }] }]))), [],
	"onopgeloste projectverwijzingen activeren geen modelterugval");
assert.deepStrictEqual(names(collect(view([{ measurementObjects: [ref(trench)] }]))), ["T01"],
	"ook de ongeprefixte projectrelatie is bruikbaar");
assert.deepStrictEqual(names(collect(view([{ measurementObjects: ["#_T01"] }]))), ["T01"],
	"een tekstverwijzing volgt dezelfde lokale referentieresolutie");
assert.deepStrictEqual(names(collect(view([{}, { measurementObjects: [ref(plot)] }]))), ["P01"],
	"een project met collectie wordt ook na een project zonder collectie gevonden");
assert.deepStrictEqual(names(collect(view([{ measurementObjects: [ref(trench)] },
	{ measurementObjects: [ref(plot), ref(trench)] }]))), ["P01", "T01"],
	"aanwezige projectcollecties worden zonder dubbele profielen gecombineerd");

for(const projects of [[], [{}]]) {
	assert.deepStrictEqual(names(collect(view(projects))), ["B01", "B99", "M01", "P01", "T01", "T99"],
		"alleen zonder projectcollectie vallen boringen, sleuven, meetvakken en algemene meetobjecten terug op het model");
}

const embedded = point("T02");
const resolved = point("P02");
const inline = collect(view([{ measurementObjects: [
	{ "imsikb0101:Trench": embedded },
	{ "@_xlink:href": "#not-in-view", "@_xlink:href-resolved": { "imsikb0101:Plot": resolved } },
	{ "@_xlink:href-resolved": trench }
] }]));
assert.deepStrictEqual(names(inline), ["P02", "T01", "T02"],
	"ingebedde objecten en reeds opgeloste verwijzingen gebruiken dezelfde selectie");
const barePoint = Object.assign(point("M02"), { "immetingen:measurementObjectType": "urn:1" });
assert.deepStrictEqual(names(collect(view([{ measurementObjects: [barePoint] }]))), ["M02"],
	"een direct ingebed meetobject kan zonder globale collectie worden gebruikt");

const rawSource = `<imsikb0101:FeatureCollectionIMSIKB0101>
  <imsikb0101:featureMember><imsikb0101:Project gml:id="_project">
    <imsikb0101:measurementObjects xlink:href="#_trench"/>
  </imsikb0101:Project></imsikb0101:featureMember>
  <imsikb0101:featureMember><imsikb0101:Borehole gml:id="_unselected"><immetingen:name>B99</immetingen:name></imsikb0101:Borehole></imsikb0101:featureMember>
  <imsikb0101:featureMember><imsikb0101:Trench gml:id="_trench">
    <immetingen:name>T03</immetingen:name>
  </imsikb0101:Trench></imsikb0101:featureMember>
  <imsikb0101:featureMember><imsikb0101:Layer gml:id="_layer">
    <imsikb0101:upperDepth>0</imsikb0101:upperDepth><imsikb0101:lowerDepth>80</imsikb0101:lowerDepth>
    <sam:relatedSamplingFeature><sam:SamplingFeatureComplex>
      <sam:role xlink:href="urn:immetingen:RelatedSamplingFeatureRollen:id:6"/>
      <sam:relatedSamplingFeature xlink:href="#_trench"/>
    </sam:SamplingFeatureComplex></sam:relatedSamplingFeature>
  </imsikb0101:Layer></imsikb0101:featureMember>
  <imsikb0101:featureMember><imsikb0101:Sample gml:id="_sample">
    <immetingen:name>TM1</immetingen:name>
    <immetingen:upperDepth>0</immetingen:upperDepth><immetingen:lowerDepth>50</immetingen:lowerDepth>
    <sam:relatedSamplingFeature><sam:SamplingFeatureComplex>
      <sam:role xlink:href="urn:immetingen:RelatedSamplingFeatureRollen:id:6"/>
      <sam:relatedSamplingFeature xlink:href="#_trench"/>
    </sam:SamplingFeatureComplex></sam:relatedSamplingFeature>
  </imsikb0101:Sample></imsikb0101:featureMember>
</imsikb0101:FeatureCollectionIMSIKB0101>`;
const xml = Xml.parse(rawSource, { comments: false });
const rawDocument = { type: "sikb/14.9", version: "14.9", xml: xml };
const raw = profiles.collectBoreholeProfiles(rawDocument);
assert.deepStrictEqual(names(raw), ["T03"], "de selectie werkt ook op geparseerde featureMembers zonder view");
const rawEmpty = profiles.collectBoreholeProfiles({ type: "sikb/14.9", xml: Xml.parse(rawSource.replace(
	'<imsikb0101:measurementObjects xlink:href="#_trench"/>', '<imsikb0101:measurementObjects/>'), { comments: false }) });
assert.deepStrictEqual(names(rawEmpty), [], "ook een leeg XML-element blokkeert modelterugval");
assert.deepStrictEqual(Array.from(raw.profiles[0].intervals, interval => interval.kind).sort(), ["Laag", "Monster"]);
const card = rendering.renderBoreholeProfileCard(raw.profiles[0], 0, { count: 0, items: {} }, "measurement-points");
assert.match(card, /profile-layer/);
assert.match(card, /profile-sample/);
const deferred = profiles.collectBoreholeProfiles(rawDocument, { deferIntervals: true });
profiles.hydrateBoreholeProfile(deferred.profiles[0], deferred.context);
assert.deepStrictEqual(Array.from(deferred.profiles[0].intervals, interval => [interval.kind, interval.upper, interval.lower]),
	Array.from(raw.profiles[0].intervals, interval => [interval.kind, interval.upper, interval.lower]));

// Exercise the actual viewer's branch before any DOM work is needed.
const viewerSource = fs.readFileSync(path.join(packageRoot, "src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const from = viewerSource.indexOf("async function renderSikbPreview(");
const to = viewerSource.indexOf("\nfunction ", from + 1);
assert(from >= 0 && to > from);
const profileBranch = new Error("profile branch");
const sampleBranch = new Error("sample branch");
const renderPreview = new Function("SikbProfiles", "createSikbObjectContext", "legacySikbVersionOf",
	"largeSikbProfilePreview", "updateSikbPreviewProgress", "yieldSikbPreviewPaint",
	"collectSikbSampleTestingReport", "collectBoreholeProfiles", viewerSource.slice(from, to) + "\nreturn renderSikbPreview;")(
	profiles, profiles.createSikbObjectContext, () => false, () => false, () => {}, async () => {},
	() => { throw sampleBranch; }, () => { throw profileBranch; });

(async () => {
	for(const [type, object] of [["imsikb0101:Trench", trench], ["imsikb0101:Plot", plot], ["immetingen:MeasurementObject", generic]]) {
		const document = { type: "sikb/14.9", view: {
			"imsikb0101:Project": [{ measurementObjects: [ref(object)] }], [type]: [object]
		} };
		await assert.rejects(renderPreview({}, document), error => error === profileBranch,
			"een document met alleen " + type + " gebruikt de profielroute");
	}
	await assert.rejects(renderPreview({}, { type: "sikb/14.9", view: view([{ measurementObjects: [] }]) }),
		error => error === sampleBranch, "een lege projectselectie gebruikt geen globale boringen voor de profielroute");
	console.log("SIKB profile measurement point selection passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
