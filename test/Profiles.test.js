"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function get(valuePath, object) {
	return String(valuePath || "").split(".").reduce((value, key) =>
		value === undefined || value === null ? undefined : value[key], object);
}
function textOf(value) {
	if(value === undefined || value === null) return "";
	if(typeof value !== "object") return String(value);
	return value["#text"] === undefined ? "" : String(value["#text"]);
}
const Common = {
	arrX(value) { return value === undefined || value === null ? [] : (Array.isArray(value) ? value : [value]); },
	textOf: textOf,
	normalizedReference(value) {
		if(value && typeof value === "object") {
			value = value["@_xlink:href"] || value["@xlink:href"] || value["xlink:href"] || "";
		}
		return String(value || "").replace(/^#/, "");
	},
	collectObjectsForKeys() { return []; },
	collectValuesForKeys() { return []; },
	featureNameOf(object, fallback) { return object && object.code || fallback || ""; },
	idKeysOf(object) {
		const value = object && (object["@_gml:id"] || object["@gml:id"] || object["gml:id"]);
		return value ? [String(value).replace(/^#/, "")] : [];
	},
	indexObjects() { return {}; },
	upperDepthOf() { return null; },
	lowerDepthOf() { return null; },
	depthOf() { return null; },
	rawXmlOfResult(result) { return result && (result.xml || result); }
};
let Profiles;
const source = fs.readFileSync(path.resolve(__dirname, "../src/profiles.js"), "utf8");
vm.runInNewContext(source, {
	Array: Array,
	Date: Date,
	Intl: Intl,
	Math: Math,
	Object: Object,
	String: String,
	WeakMap: WeakMap,
	console: console,
	js: {
		get: get,
		sf(format) {
			const args = Array.prototype.slice.call(arguments, 1);
			return String(format).replace(/%[sd]/g, () => args.shift());
		}
	},
	define(factory) {
		Profiles = factory(id => {
			if(id === "./ol/layers/common") return Common;
			if(id === "./ol/geometry") return { openLayersGeometryFrom() { return null; } };
			if(id === "./guess") return function() { return ""; };
			throw new Error("Onbekende testdependency: " + id);
		});
	}
}, { filename: "src/profiles.js" });

const layer = {
	bovenkant: "0",
	onderkant: "0.5",
	opmerking: "diameter=100",
	"brobhrgt:grondsoort": "siltigZand",
	"brobhrgt:zandmediaan": "fijn",
	"brobhrgt:tertiairebestanddelen": "geen",
	"brobhrgt:laaggrensbepaling": "afgeleid",
	"brobhrgt:kleur": "standaardBruin",
	"brobhrgt:organischestofgehalte": "zwakOrganisch",
	"brobhrgt:beschrijfkwaliteit": "QM5",
	"brobhrgt:antropogeen": "ja",
	"brobhrgt:boortechniek": "handDraaien"
};
const filter = {
	code: "F1",
	bovenkant: "0.1",
	onderkant: "0.4",
	materiaalpb: "pvc"
};
const finishing = {
	bovenkant: "0.05",
	onderkant: "0.3",
	aanvullingsoort: "filterzand"
};
const sample = {
	code: "M1",
	bovenkant: "0.2",
	onderkant: "0.4"
};
const sourceDocument = {
	type: "sikb/bodeminformatie/9.1.0",
	version: "9.1.0",
	xml: {
		bodeminformatie: {
			metainformatie: { "@_versie": "9.1.0" },
			meetpunt: {
				code: "HB1",
				einddiepte: "0.5",
				bodemlaag: layer,
				filter: filter,
				afwerking: finishing,
				bodemmonster: sample
			}
		}
	}
};
const result = Profiles.collectBoreholeProfiles(sourceDocument);
const intervals = result.profiles[0].intervals;
const interval = intervals.find(item => item.kind === "Laag");

assert.strictEqual(interval.target, layer);
assert.deepStrictEqual(Array.from(new Set(intervals.map(item => item.kind))).sort(),
	["Afwerking", "Filter", "Laag", "Monster"],
	"SIKB 9.1-profielen moeten lagen, filters, afwerkingen en bodemmonsters meenemen");
assert.strictEqual(intervals.find(item => item.kind === "Filter").target, filter);
assert.strictEqual(intervals.find(item => item.kind === "Afwerking").target, finishing);
assert.strictEqual(intervals.find(item => item.kind === "Monster").target, sample);
const relatedTargets = Profiles.relatedProfileTargets(result.profiles[0], result.context);
assert(relatedTargets.has(result.profiles[0].borehole) && relatedTargets.has(layer) &&
	relatedTargets.has(filter) && relatedTargets.has(sample),
	"a detail keeps its parent profile and the other rendered interval targets");
{
	const layerId = "_44444444-4444-4444-4444-444444444444";
	const linkedLayer = { "@_gml:id": layerId };
	const characteristic = {
		"@_gml:id": "_55555555-5555-5555-5555-555555555555",
		"sam:relatedObservation": { "@_xlink:href": "#" + layerId }
	};
	const context = {
		characteristicTargetsCache: new WeakMap(),
		characteristicsByTargetKey: {},
		idKeysCache: new WeakMap()
	};
	assert.deepStrictEqual(Array.from(Profiles.resolveCharacteristicTargets(characteristic,
		{ [layerId]: linkedLayer }, context)), [linkedLayer],
		"a Characteristic follows its relatedObservation to the specific Layer target");
}
assert.strictEqual(interval.material, "siltig zand",
	"de BRO-grondsoort moet het materiaal van een SIKB 9.1-laag bepalen");
assert.strictEqual(interval.soilPattern, "sand",
	"siltigZand moet met de zandarcering worden getekend");
assert.match(interval.label, /^siltig zand, fijn, standaard bruin, zwak organisch, QM5/);
assert.match(interval.label, /antropogeen/);
assert.match(interval.label, /laaggrens afgeleid/);
assert.match(interval.label, /hand draaien/);
assert.doesNotMatch(interval.label, /\bgeen\b/,
	"lege BRO-kwalificaties horen niet in het profiellabel");
{
	const borehole = { "@_gml:id": "_11111111-1111-1111-1111-111111111111", code: "B1" };
	const objects = {
		identified: [borehole], projects: [], boreholes: [borehole], soillocations: [],
		trenches: [], samples: [], layers: [], filters: [], finishings: [],
		characteristics: [], analyses: []
	};
	const model = {
		root: { "imsikb0101:Borehole": borehole }, xml: {}, geometryCache: {},
		collectSharedObjects() { return objects; },
		indexById() { return { "_11111111-1111-1111-1111-111111111111": borehole }; }
	};
	Common.modelOfResult = () => model;
	const modern = { type: "sikb/14.9", version: "14.9", xml: model.xml };
	const deferred = Profiles.collectBoreholeProfiles(modern, { deferIntervals: true });
	assert.strictEqual(deferred.profiles.length, 1);
	assert.strictEqual(deferred.profiles[0].intervalsPrepared, false);
	assert.strictEqual(deferred.profiles[0].intervals.length, 0);
	const lazyLayer = { "@_gml:id": "_22222222-2222-2222-2222-222222222222" };
	const lazySample = { "@_gml:id": "_33333333-3333-3333-3333-333333333333" };
	const boreholeKey = borehole["@_gml:id"];
	deferred.context.profileEntriesByBoreholeKey[boreholeKey] = [{ kind: "Laag", target: lazyLayer }];
	deferred.context.samplePairsByBorehole[boreholeKey] = [{ sample: lazySample, borehole: borehole }];
	const lazyTargets = Profiles.relatedProfileTargets(deferred.profiles[0], deferred.context);
	assert(lazyTargets.has(borehole) && lazyTargets.has(lazyLayer) && lazyTargets.has(lazySample),
		"parent, layer and sample relations are available before interval hydration");
	assert.strictEqual(deferred.profiles[0].intervalsPrepared, false,
		"relation lookup does not hydrate a large-document profile");
	Profiles.hydrateBoreholeProfile(deferred.profiles[0], deferred.context);
	assert.strictEqual(deferred.profiles[0].intervalsPrepared, true);
	assert.deepStrictEqual(deferred.profiles[0].intervals,
		Profiles.collectBoreholeProfiles(modern).profiles[0].intervals,
		"uitgestelde intervalvoorbereiding moet dezelfde profielinhoud opleveren");
	delete Common.modelOfResult;
}
assert.strictEqual(Profiles.descriptionNormOf({ version: "9.1.0", xml: result.context.xml }),
	"NEN-EN-ISO 14688",
	"commentaar-geparseerde BRO-BHR-GT-velden moeten als ISO 14688 worden aangeduid");
assert.strictEqual(Profiles.descriptionNormOf({ version: "9.1.0", xml: {
	bodeminformatie: { meetpunt: { bodemlaag: { grondsoort: "2" } } }
} }), "NEN 5104", "oude SIKB-laagcodering moet terugvallen op NEN 5104");
assert.strictEqual(Profiles.descriptionNormOf({ version: "15.0", xml: {
	"imsikb0101:descriptionProcedure": "NEN6693"
} }), "NEN 6693", "een expliciete NEN 6693-procedure moet worden herkend");

{
	const boreholeGuid = "11111111-1111-1111-1111-111111111111";
	const otherBoreholeGuid = "22222222-2222-2222-2222-222222222222";
	const fieldSampleGuid = "33333333-3333-3333-3333-333333333333";
	const analysisSampleGuid = "44444444-4444-4444-4444-444444444444";
	const analysisGuid = "55555555-5555-5555-5555-555555555555";
	const borehole = { "@_gml:id": "_" + boreholeGuid };
	const otherBorehole = { "@_gml:id": "_" + otherBoreholeGuid };
	const fieldSample = {
		"@_gml:id": "_" + fieldSampleGuid,
		"sam:relatedSamplingFeature": {
			"sam:SamplingFeatureComplex": {
				"sam:role": "urn:imsikb:RelatedSamplingFeatureRollen:id:6",
				"sam:relatedSamplingFeature": { "@_xlink:href": "#_" + boreholeGuid }
			}
		}
	};
	const relatedLayer = {
		"@_gml:id": "_66666666-6666-6666-6666-666666666666",
		"sam:relatedSamplingFeature": {
			"sam:SamplingFeatureComplex": {
				"sam:role": "urn:imsikb:RelatedSamplingFeatureRollen:id:3",
				"sam:relatedSamplingFeature": { "@_xlink:href": "#_" + boreholeGuid }
			}
		}
	};
	assert.strictEqual(Profiles.resolveRelationTargets(relatedLayer,
		{ ["_" + boreholeGuid]: borehole })[0], borehole,
		"a Layer's nested relatedSamplingFeature resolves its parent Borehole");
	const analysisSample = {
		"@_gml:id": "_" + analysisSampleGuid,
		"sam:relatedSamplingFeature": {
			"sam:SamplingFeatureComplex": {
				"sam:role": "urn:imsikb:RelatedSamplingFeatureRollen:id:8",
				"sam:relatedSamplingFeature": { "@_xlink:href": "#_" + fieldSampleGuid }
			}
		}
	};
	const analysis = {
		"@_gml:id": "_" + analysisGuid,
		"om:featureOfInterest": { "@_xlink:href": "#_" + analysisSampleGuid }
	};
	const objectIndex = {};
	[borehole, otherBorehole, fieldSample, analysisSample].forEach(object => {
		objectIndex[Common.idKeysOf(object)[0]] = object;
	});
	const context = {
		idKeysCache: new WeakMap(),
		objects: { analyses: [analysis] },
		objectIndex: objectIndex,
		sampleIndex: objectIndex,
		boreholeIndex: objectIndex,
		analysesByTargetKey: null
	};
	Profiles.ensureAnalysesByTargetIndex(context);
	assert.deepStrictEqual(Array.from(context.analysesByTargetKey["_" + boreholeGuid] || []), [analysis],
		"een analyse moet via featureOfInterest en gerelateerde sampling features aan de juiste boring worden gekoppeld");
	assert.strictEqual(context.analysesByTargetKey["_" + otherBoreholeGuid], undefined,
		"de analyse mag niet op basis van documentpositie aan een andere nabijgelegen boring worden gekoppeld");
}

let ProfileRendering;
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, "../src/rendering/profiles.js"), "utf8"), {
	Array: Array,
	Math: Math,
	Object: Object,
	String: String,
	console: console,
	js: {
		sf(format) {
			const args = Array.prototype.slice.call(arguments, 1);
			return String(format).replace(/%([Hsd])/g, () => args.shift());
		}
	},
	define(factory) {
		ProfileRendering = factory(id => {
			if(id === "../ol/layers/common") return Common;
			throw new Error("Onbekende rendering-testdependency: " + id);
		});
	}
}, { filename: "src/rendering/profiles.js" });
const profileCard = ProfileRendering.renderBoreholeProfileCard(result.profiles[0], 0,
	{ count: 0, items: {} }, "legacy-test");
assert.match(profileCard, /class='profile-layer-fill/,
	"de SIKB 9.1-bodemlaag moet als laag worden gerenderd");
assert.match(profileCard, /class='profile-filter-screen/,
	"het SIKB 9.1-filter moet als filter worden gerenderd");
assert.match(profileCard, /class='profile-finishing/,
	"de SIKB 9.1-afwerking moet als afwerking worden gerenderd");
assert.match(profileCard, /class='profile-sample/,
	"het SIKB 9.1-bodemmonster moet als monster worden gerenderd");
assert.match(profileCard, /class='sikb-profile-focus' data-sikb-profile-focus='0'[^>]*>HB1<\/button>/);
assert.match(profileCard, /title='Lagen'[^>]*><i class='fa fa-bars'[^>]*><\/i><b>1<\/b>/);
assert.match(profileCard, /title='Filters'[^>]*><i class='fa fa-filter'[^>]*><\/i><b>1<\/b>/);
assert.match(profileCard, /title='Afwerkingen'[^>]*><i class='fa fa-wrench'[^>]*><\/i><b>1<\/b>/);
assert.match(profileCard, /title='Monsters'[^>]*><i class='fa fa-flask'[^>]*><\/i><b>1<\/b>/);
const characteristicGuid = "c2f893df-79ad-df2c-4e91-e1fe4ef23c05";
const markedCard = ProfileRendering.renderBoreholeProfileCard(result.profiles[0], 0,
	{ count: 0, items: {} }, "legacy-test", {
		profileDataAttrs() { return "data-source-focus-target='profile'"; },
		profileSourceGuids() { return [characteristicGuid]; }
	});
assert.match(markedCard, new RegExp("<div class='sikb-profile-card' data-source-focus-target='profile'><svg[^>]+>" +
	"<g id='sikb-source-" + characteristicGuid + "-0' data-source-id='" + characteristicGuid + "' aria-hidden='true'></g>"),
	"a Characteristic without a visible shape has an SVG GUID node under its owning profile bookmark");
const layerGuid = "a3a3a3a3-a3a3-a3a3-a3a3-a3a3a3a3a3a3";
const filterGuid = "b4b4b4b4-b4b4-b4b4-b4b4-b4b4b4b4b4b4";
const finishingGuid = "c5c5c5c5-c5c5-c5c5-c5c5-c5c5c5c5c5c5";
const sampleGuid = "d6d6d6d6-d6d6-d6d6-d6d6-d6d6d6d6d6d6";
const idProfile = Object.assign({}, result.profiles[0], {
	borehole: Object.assign({}, result.profiles[0].borehole, { "@_gml:id": "_" + characteristicGuid }),
	intervals: intervals.map(item => Object.assign({}, item, {
		target: Object.assign({}, item.target, item.kind === "Laag" ?
			{ "@_gml:id": "_" + layerGuid } : item.kind === "Filter" ?
			{ "@_gml:id": "_" + filterGuid } : item.kind === "Afwerking" ?
			{ "@_gml:id": "_" + finishingGuid } : item.kind === "Monster" ?
			{ "@_gml:id": "_" + sampleGuid } : {})
	}))
});
const idCard = ProfileRendering.renderBoreholeProfileCard(idProfile, 3,
	{ count: 0, items: {} }, "id-test");
assert.match(idCard, new RegExp("id='sikb-element-" + characteristicGuid + "-3'"),
	"the parent borehole has a querySelector addressable SVG ID");
assert.match(idCard, new RegExp("id='sikb-element-" + layerGuid + "-3'"),
	"the Layer shape has a querySelector addressable SVG ID");
assert.match(idCard, new RegExp("<rect[^>]*class='profile-layer-fill profile-clickable-shape'[^>]*data-sikb-gml-id='" + layerGuid + "'"),
	"the Layer rectangle carries its own gml:id for source highlighting");
assert.match(idCard, new RegExp("<text[^>]*class='profile-description profile-clickable'[^>]*data-sikb-gml-id='" + layerGuid + "'"),
	"the Layer description shares the highlight identity of its rectangle");
assert.match(idCard, new RegExp("id='sikb-element-" + filterGuid + "-3'"),
	"the Filter shape has a querySelector addressable SVG ID");
assert.match(idCard, new RegExp("<rect[^>]*class='profile-filter-screen profile-clickable-shape'[^>]*data-sikb-gml-id='" + filterGuid + "'"),
	"the Filter screen has the same source identity as the XML Filter");
assert.match(idCard, new RegExp("<rect[^>]*class='profile-finishing profile-clickable-shape'[^>]*data-sikb-gml-id='" + finishingGuid + "'"),
	"the Finishing rectangle carries its source identity");
assert.match(idCard, new RegExp("<rect[^>]*class='profile-sample profile-clickable-shape'[^>]*data-sikb-gml-id='" + sampleGuid + "'"),
	"the Sample rectangle carries its source identity");

const shallowDepthTicks = ProfileRendering.profileDepthTickScale(3100, 620);
assert.strictEqual(shallowDepthTicks.majorStep, 200,
	"een profiel van 31 meter moet ronde labels per 2 meter krijgen");
assert.strictEqual(shallowDepthTicks.minorStep, 100,
	"minor ticks moeten de major stap rustig in tweeën delen");
assert.ok(shallowDepthTicks.ticks.filter(tick => tick.major).length <= 20,
	"het aantal dieptelabels moet door de beschikbare hoogte worden begrensd");

const deepDepthTicks = ProfileRendering.profileDepthTickScale(12450, 620);
assert.strictEqual(deepDepthTicks.majorStep, 1000,
	"een diep profiel moet automatisch naar labels per 10 meter opschalen");
assert.strictEqual(deepDepthTicks.minorStep, 500);
assert.ok(deepDepthTicks.ticks.filter(tick => tick.major).length <= 20,
	"ook diepe profielen mogen geen zee van labels produceren");
const deepProfileSvg = ProfileRendering.renderBoreholeProfileSvg({
	name: "diep profiel",
	depth: 12450,
	intervals: []
}, 0, "deep-test", { count: 0, items: {} });
assert.ok((deepProfileSvg.match(/class='profile-depth-label'/g) || []).length <= 20,
	"de SVG-renderer moet de adaptieve labelschaal daadwerkelijk gebruiken");

const detailedDepthTicks = ProfileRendering.profileDepthTickScale(10, 220);
assert.strictEqual(detailedDepthTicks.majorStep, 2,
	"ondiepe profielen moeten juist voldoende detail behouden");
assert.strictEqual(detailedDepthTicks.minorStep, 1);
const legend = ProfileRendering.renderProfileLegend("NEN-EN-ISO 14688");
assert.match(legend, /class='sikb-profile-legend'/);
assert.match(legend, /Zand/);
assert.match(legend, /Filter/);
assert.match(legend, /Beschrijfnorm:<\/b> NEN-EN-ISO 14688/);
const usedLegend = ProfileRendering.renderProfileLegend("NEN 5104", [{ intervals: [
	{ kind: "Laag", soilPattern: "sand" }, { kind: "Filter" },
	{ kind: "Afwerking" }, { kind: "Monster" }
] }]);
assert.match(usedLegend, /Zand/);
assert.match(usedLegend, /Filter/);
assert.match(usedLegend, /Afwerking/);
assert.match(usedLegend, /Monster/);
assert.doesNotMatch(usedLegend, /Klei/,
	"de vaste legenda moet alleen categorieën tonen die in de profielen voorkomen");

const sikbFacetSource = fs.readFileSync(path.resolve(__dirname,
	"../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
assert.match(sikbFacetSource, /"activate-facet": activateSikbFacet/,
	"de SIKB-facet moet een eerder geactiveerde BRO-facet expliciet vervangen");
assert.match(sikbFacetSource,
	/function sikbPreviewLabelOf[\s\S]*js\.nameOf\(urn\)[\s\S]*replace\(\/\\s\*\\\(urn:/,
	"URN-waarden in de previewheader moeten via dezelfde domeintabelresolver worden gelabeld");
const imsikbTables = require(path.resolve(__dirname, "../src/current/imsikb0101-all.json"));
const investigationReasons = imsikbTables["sikb.OnderzoekAanleidingen_c"].OnderzoekAanleidingen;
const investigationPhases = imsikbTables["sikb.OnderzoeksfaseType_c"].OnderzoeksfaseType;
assert.strictEqual(investigationReasons.find(item => item.ID === 12).Omschrijving, "Onbekend");
assert.strictEqual(investigationPhases.find(item => item.ID === 4).Omschrijving, "OO fase");

{
	const borehole = { "@_gml:id": "borehole" };
	let relationReads = 0;
	const sample = { "@_gml:id": "sample" };
	const relations = [{ "sam:SamplingFeatureComplex": {
		"sam:role": { "@_xlink:href": "urn:immetingen:RelatedSamplingFeatureRollen:id:6" },
		"sam:relatedSamplingFeature": { "@_xlink:href": "#borehole" }
	} }];
	Object.defineProperty(sample, "sam:relatedSamplingFeature", {
		get() { relationReads++; return relations; }
	});
	const analyses = Array.from({ length: 200 }, (_, index) => ({
		"@_gml:id": "analysis-" + index,
		"om:featureOfInterest": { "@_xlink:href": "#sample" }
	}));
	const context = {
		objects: { analyses }, objectIndex: { sample, borehole },
		sampleIndex: { sample }, boreholeIndex: { borehole }, idKeysCache: new WeakMap()
	};
	Profiles.ensureAnalysesByTargetIndex(context);
	assert.strictEqual(context.analysesByTargetKey.borehole.length, analyses.length);
	assert.strictEqual(context.analysesByTargetKey.sample.length, analyses.length);
	assert.strictEqual(context.sampleBoreholePairsCache.get(sample)[0].borehole, borehole);
	assert(relationReads <= 2, "analyses that share a sample must resolve its borehole relation once");
	const previousReads = relationReads;
	context.analysesByTargetKey = null;
	Profiles.ensureAnalysesByTargetIndex(context);
	assert.strictEqual(relationReads, previousReads, "the shared context retains proven sample relations");
	const collected = Profiles.collectByReferenceKeys(context, {
		sample: analyses, "#sample": analyses
	}, [sample, sample]);
	assert.deepStrictEqual(Array.from(collected), analyses,
		"reference aliases deduplicate linearly while preserving original source order");
}

console.log("SIKB profile tests passed");
