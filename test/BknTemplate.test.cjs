"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { loadAmd, defaultJs, get } = require("../../veldapps-bxv-parser/test/amd");
const src = name => path.resolve(__dirname, "../src", name);
const arrX = value => value == null ? [] : Array.isArray(value) ? value : [value];
const realGeometry = { arrX, createGeometryCache: () => ({}), openLayersGeometryFrom: () => null };
const documentModel = loadAmd(src("DocumentModel.js"), { "./ol/geometry": realGeometry });
const urns = loadAmd(src("urns.js"), {
    "json!./current/immetingen-all": require("../src/current/immetingen-all.json"),
    "json!./current/imsikb0101-all": require("../src/current/imsikb0101-all.json")
});
const lookup = loadAmd(src("lookup.js"), { "./urns": urns }, { js: {
    ...defaultJs(), get: (keys, object) => Array.isArray(keys) ? keys.reduce((value, key) => value?.[key], object) : get(keys, object)
} });
const v202612Layout = {
    "json!./bkn-v202612": require("../src/export/bkn-v202612.json"), "../DocumentModel": documentModel, "../lookup": lookup
};
const testing = {
    isSampleTestingConclusion: conclusion => conclusion.sample === true,
    toetsingLabelOfConclusion: conclusion => conclusion.code || "",
    toetsoordeelOfConclusion: conclusion => conclusion.judgment && { Omschrijving: conclusion.judgment }
};
const bkn = loadAmd(path.resolve(__dirname, "../src/export/BknTemplate.js"), {
    ...v202612Layout,
    "../ol/layers/common": {}, "../ol/geometry": {}, "../profiles": {},
    "../testing/sample-report": {}, "../testing/analysis-report": {}, "../botova/Testing": testing
});
const summary = bkn.createTestingSummary([{ conclusions: [
    { sample: true, code: "T101", judgment: "Klasse industrie" },
    { sample: false, code: "T101", judgment: "Wonen" },
    { sample: true, code: "T104", judgment: "Klasse matig verontreinigd" }
] }]);
const values = {};
bkn.applyTestingColumns(values, ["T101", "T104", "T130"], summary);
assert.equal(values.T101, "Klasse industrie");
assert.equal(values.T104, "Klasse matig verontreinigd");
assert.equal(values.T130, "");
const externalConclusion = { judgment: "Voldoet aan Interventiewaarde" };
const external = bkn.createTestingSummary([{ sampleConclusions: [externalConclusion],
    sampleOrigins: [{ conclusion: externalConclusion, code: "130" }] }]);
bkn.applyTestingColumns(values, ["T130"], external);
assert.equal(values.T130, "Voldoet aan Interventiewaarde");
const rows = bkn.createBoskalisRows({ "1002_Landbodem": [{ Boornaam: "B01", X: 123, Y: 456,
    Deellocatie: "project", Van_m_mv_wl: 0, Tot_m_mv_wl: 1.25, Van_NAP_m: 4.2, Tot_NAP_m: 2.95,
    PFAS_Overig: "x", SOM_PFOA: "x", T101: values.T101 }] });
const row = rows["1002_Boskalis_landbodem_geoweb"][0];
assert.equal(row.Van_cm_mv, 0);
assert.equal(row.Tot_cm_mv, 125);
assert.equal(row.Van_NAP, 4.2);
assert.equal(row.T101, "Klasse industrie");
assert.equal(row.Deellocatie, "");
assert.equal(row.PFAS_Overig, "");
assert.equal(row.SOM_PFOA, "");
assert.equal(row.Rapportkenmerk, "");
assert.equal(bkn.boskalisSheets.find(sheet => sheet.name.startsWith("1003a")).columns.length, 0);
const v202612 = bkn.createV202612Rows({
    "1001_Veldonderzoek": [{ Boornaam: "B01", X: 123, Y: 456, Maaiveldhoogte_NAP_m: 5,
        Van_m_mv_wl: 0, Tot_m_mv_wl: 0.25, Grondsoort: "Zand", "Toevoeging 1": "zwak siltig", "Bzb 1": "puin", Bzb5: "grind" }],
    "1002_Landbodem": [{ Boornaam: "B01", Mengmonster: "MM01", Van_m_mv_wl: 0, Tot_m_mv_wl: 0.5,
        T101: "Klasse industrie", T130: "Voldoet aan Interventiewaarde", T104: "Klasse matig verontreinigd", SOM_PFOA: "x" }],
    "1003_Waterbodem": [{ Boornaam: "W01", T103a: "Klasse licht verontreinigd", T105: "Verspreidbaar", SOM_PFOS: 0 }],
    "1005_Bouwstoffen": [{ Boornaam: "B02", Bouwstof: "repac", T116: "Toepasbaar", T117: "Niet toepasbaar" }],
    "1007_Verontreinigingscontouren": [{ GIS_VlakNaam: "V01", Boringen: "B01", T101: "Klasse industrie", T130: "andere toets",
        T116: "Toepasbaar", T117: "Niet toepasbaar", T101_Parameter: "volledige lijst analyses", Asbest: "x" }]
});
assert.deepEqual(Array.from(bkn.v202612Sheets, sheet => sheet.name), ["1001_Veldonderzoek", "1002_Landbodem", "1003_Waterbodem",
    "1003a_Waterbodem_vak", "1005_Bouwstoffen", "1006_Asfalt", "1007_Verontreinigingscontouren", "1008_Asbest"]);
for(const name of ["1003a_Waterbodem_vak", "1006_Asfalt", "1008_Asbest"]) {
    assert.equal(bkn.v202612Sheets.find(sheet => sheet.name === name).columns.length, 0);
    assert.equal(v202612[name].length, 0);
}
assert.equal(v202612["1001_Veldonderzoek"][0].X, 123);
assert.equal(v202612["1001_Veldonderzoek"][0].Van_m_mv_wl, 0);
assert.equal(v202612["1001_Veldonderzoek"][0].Tot_m_mv_wl, 0.25);
assert.equal(v202612["1001_Veldonderzoek"][0]["Bzb 1"], "puin");
assert.equal(v202612["1001_Veldonderzoek"][0]["Bzb 5"], "grind");
assert.equal(bkn.sheets[0].columns[17], "Bzb5", "the v202606 header stays as before");
assert.equal(v202612["1002_Landbodem"][0].T101, "Klasse industrie");
assert.equal(v202612["1002_Landbodem"][0].T130, "Voldoet aan Interventiewaarde");
assert.equal(v202612["1002_Landbodem"][0].T104, "Klasse matig verontreinigd");
assert.equal(v202612["1002_Landbodem"][0].SOM_PFOA, "");
assert.equal(v202612["1003_Waterbodem"][0].T105, "Verspreidbaar");
assert.equal(v202612["1003_Waterbodem"][0].SOM_PFOS, 0);
assert.equal(v202612["1005_Bouwstoffen"][0].Bouwstof, "repac");
assert.equal(v202612["1005_Bouwstoffen"][0].T116, "Toepasbaar");
assert.equal(v202612["1005_Bouwstoffen"][0].T117, "Niet toepasbaar");
const contour = v202612["1007_Verontreinigingscontouren"][0];
assert.equal(contour["Boringen "], "B01", "the header includes the source workbook's trailing space");
assert.equal(contour.T101, "Klasse industrie");
assert.equal(contour.T116, "Toepasbaar");
assert.equal(contour.T117, "Niet toepasbaar");
assert.equal(contour.T101_Parameter, "", "a list of all analyses cannot establish which parameter determined a contour judgment");
assert.equal(contour.Asbest, "");
const materialClass = id => ({ "@_xlink:href": "urn:immetingen:Compartiment:id:" + id });
const sample = { id: "sample-1", name: "MM01", "spec:materialClass": materialClass(1) };
const height = (value, uom, datum = 12) => ({ "immetingen:Height": {
    "immetingen:value": { "#text": value, "@_uom": uom },
    "immetingen:condition": { "@_xlink:href": "urn:immetingen:Hoedanigheid:id:" + datum }
} });
const point = (code, pos) => ({ "gml:Point": { "@_srsName": "urn:ogc:def:crs:EPSG::" + code, "gml:pos": pos } });
const borehole = { id: "borehole-1", name: "B01",
    "imsikb0101:groundLevel": height(0, "urn:immetingen:Eenheid:id:115"),
    "immetingen:geometry": point(28992, "0 0") };
const trench = { id: "trench-1", name: "S01",
    "imsikb0101:groundLevel": height("476.100", "urn:immetingen:Eenheid:id:19"),
    "immetingen:geometry": point(4326, "51.798508 5.4829432") };
const inline = { id: "trench-inline", name: "S02",
    "imsikb0101:groundLevel": height(0, "urn:immetingen:Eenheid:id:19", 14) };
const otherBorehole = { id: "borehole-2", name: "B02",
    "imsikb0101:groundLevel": height(476, "urn:immetingen:Eenheid:id:19", 11) };
const otherTrench = { id: "trench-2", name: "S03" };
const plot = { id: "plot-1", name: "V01", "imsikb0101:groundLevel": height("-250", "urn:immetingen:Eenheid:id:66") };
const unsupported = { id: "filter-1", name: "F01" };
const ref = point => ({ "@_xlink:href": "#" + point.id });
const fieldSample = { id: "field-1", name: "M01", upper: 0, lower: 50 };
const otherPart = { id: "field-2", name: "M02", upper: 0, lower: 50 };
const trenchSample = { id: "field-3", name: "M03", upper: 70, lower: 120 };
const unlinked = { id: "field-4", name: "M04", upper: 100, lower: 150 };
const standalone = { id: "sample-2", name: "MM02", upper: 0, lower: 50,
    "spec:materialClass": materialClass(1), matrix: "AS3000 Grond" };
const otherSample = { id: "sample-3", name: "MM03", upper: 0, lower: 50 };
const groundwater = { name: "MW01", "spec:materialClass": materialClass(2) };
const wastewater = { name: "MA01", "spec:materialClass": materialClass(3) };
const sediment = { name: "MS01", "spec:materialClass": materialClass(5) };
const construction = { name: "MB01", "spec:materialClass": materialClass(8) };
const rubbleSample = { name: "MB02", upper: 0, lower: 50, "spec:materialClass": materialClass(1) };
const unclassified = { name: "MX01", matrix: "undefined" };
const siteWithoutLayer = { name: "MX02", "spec:materialClass": materialClass(1) };
const asbestosMaterial = { name: "MX03", "spec:materialClass": materialClass(1), "imsikb0101:asbestos": {
    "imsikb0101:AsbestosComposition": { "imsikb0101:asbestosContainingMaterial": "urn:imsikb0101:asbesthoudendmateriaal:id:1" }
} };
const standaloneSamples = [standalone, groundwater, wastewater, sediment, construction, unclassified, siteWithoutLayer, asbestosMaterial];
const project = { id: "project-a", name: "Project A", "imsikb0101:measurementObjects": [
    ref(borehole), ref(trench), ref(trench), { "imsikb0101:Trench": inline }, ref(unsupported), "#unknown"
] };
const otherProject = { id: "project-b", name: "Project B", measurementObjects: [ref(otherBorehole), ref(otherTrench)] };
const context = {
    xml: {}, objects: { projects: [project, otherProject], trenches: [trench, otherTrench] },
    model: { collect: keys => keys.includes("imsikb0101:Plot") ? [plot] : [] },
    boreholes: [borehole, otherBorehole], sampleIndex: {},
    objectIndex: Object.fromEntries([borehole, trench, otherBorehole, otherTrench, unsupported].map(point => [point.id, point]))
};
const common = {
    arrX,
    textOf: documentModel.textOf,
    normalizedReference: documentModel.normalizedReference, collectObjectsForKeys: () => [],
    featureNameOf: (object, fallback) => object && object.name || fallback,
    idKeysOf: object => object && object.id ? [object.id] : [],
    upperDepthOf: object => object.upper ?? null, lowerDepthOf: object => object.lower ?? null, xmlOfResult: result => result.xml
};
const interval = (target, kind = "Monster") => ({ kind, target, upper: target.upper, lower: target.lower });
const urn = (table, id) => "urn:immetingen:" + table + ":id:" + id;
const trait = (id, indicator, table, result, related) => ({
    id,
    "immetingen:indicator": urn("KenmerkBodemlaag", indicator),
    "om:result": { "immetingen:classifiedResult": urn(table, result) },
    "om:relatedObservation": related ? [{ "om:ObservationContext": { "om:relatedObservation": { "@_xlink:href": "#" + related } } }] : []
});
const layer = interval({ upper: 0, lower: 150, traits: [
    trait("colour", 4, "Kleur", 2), trait("median", 12, "BodemsoortMediaan", 5),
    trait("soil", 11, "Bodemsoort", 3), trait("humus", 10, "OrganischeStofGehalte", 3),
    trait("brick", 1, "BodemlaagBijzonderheden", 49, "strong"),
    trait("concrete", 1, "BodemlaagBijzonderheden", 52),
    trait("weak", 3, "BodemlaagBijzonderhedenGradatie", 1, "concrete"),
    trait("strong", 3, "BodemlaagBijzonderhedenGradatie", 5)
] }, "Laag");
const rubble = interval({ upper: 0, lower: 150, traits: [
    trait("rubble", 1, "BodemlaagBijzonderheden", 16, "dominant"),
    trait("dominant", 3, "BodemlaagBijzonderhedenGradatie", 7)
] }, "Laag");
const profiles = {
    sikbVersionOf: () => 14.9, legacySikbVersionOf: () => false,
    createSikbPreviewContext: result => result.context || context,
    collectBoreholeProfileIntervals: point => {
        if(point === trench) return [interval(trenchSample), interval({ upper: 0, lower: 120, soilType: "Zand" }, "Laag")];
        if(point === borehole) return [interval(fieldSample), interval(otherPart), interval(unlinked), layer];
        if(point === inline) return [rubble];
        return [layer];
    },
    fieldworkGraph: ({ boreholes }) => {
        assert(boreholes.includes(trench));
        return { resolve(target) {
            if(standaloneSamples.includes(target)) return { samplesByBorehole: new Map() };
            if(target === rubbleSample) return { samplesByBorehole: new Map([[inline, [target]]]) };
            if(target === otherSample) return { samplesByBorehole: new Map([[otherBorehole, [target]]]) };
            return { samplesByBorehole: new Map([[borehole, [target, fieldSample, otherPart]], [trench, [target, trenchSample]]]) };
        } };
    },
    resolveRelationTargets: () => [], resolveCharacteristicTargets: layer => layer.traits || []
};
const reportRows = { sourceRows: report => report.allRows };
class Point {
    constructor(coordinates) { this.coordinates = coordinates; }
    getCoordinates() { return this.coordinates; }
}
const geometry = loadAmd(src("ol/geometry.js"), {
    ol: { geom: { Geometry: Point, Point } },
    "veldapps-ol/proj/RD": {},
    proj4: (source, target, coordinate) => {
        if(source === "EPSG:0") throw new Error("unknown projection");
        assert.equal(source, "EPSG:4326");
        assert.match(target, /\+towgs84=[\d.-]+(?:,[\d.-]+){6}\s/);
        assert.deepEqual(Array.from(coordinate), [5.4829432, 51.798508], "the projection receives longitude before latitude");
        return [161604.249499, 423322.843751];
    }
});
const mapCoordinate = geometry.cachedOpenLayersGeometryFrom({}, trench).getCoordinates();
assert.deepEqual(mapCoordinate, [161604.249499, 423322.843751]);
assert.deepEqual(geometry.openLayersGeometryFrom(point(4326, "5.4829432 51.798508")).getCoordinates(), mapCoordinate,
    "a longitude-first source point reaches the same location");
assert.deepEqual(Array.from(geometry.openLayersGeometryFrom(point(28992, "5 52")).getCoordinates()), [5, 52],
    "an explicitly projected RD point is never converted as degrees");
assert.equal(geometry.openLayersGeometryFrom(new Point(mapCoordinate)).getCoordinates(), mapCoordinate,
    "an already parsed geometry keeps its coordinates");
assert.equal(geometry.openLayersGeometryFrom(point(0, "5.4829432 51.798508")), null,
    "a declared unknown CRS does not produce a guessed WGS84 location");
const integrated = loadAmd(path.resolve(__dirname, "../src/export/BknTemplate.js"), {
    ...v202612Layout,
    "../ol/layers/common": common, "../ol/geometry": geometry,
    "../profiles": profiles, "../testing/sample-report": {
        ...reportRows, collectReport: () => ({
            allRows: [sample, otherSample, rubbleSample, ...standaloneSamples].map(sample => ({ sample, name: sample.name }))
        })
    },
    "../testing/analysis-report": { buildReport: (result, docs) => ({ sampleRows: [{
        sourceSample: sample, conclusions: [externalConclusion], origins: [{ conclusion: externalConclusion, code: docs[0].code }]
    }] }) }, "../botova/Testing": testing
});
const warnings = [];
const integrationRows = integrated.createRows({ xml: context.xml }, { testingDocs: [{ code: "130" }], warn: warning => warnings.push(warning) });
const land = integrationRows["1002_Landbodem"];
assert.deepEqual(Array.from(land, row => [row.Boornaam, row.Deelmonster, row.Mengmonster, row.Van_m_mv_wl, row.Tot_m_mv_wl]),
    [["", "MM02", "MM02", 0, 0.5], ["B01", "M01, M02", "MM01", 0, 0.5], ["S01", "M03", "MM01", 0.7, 1.2]],
    "rows come from named analysis samples and their distinct linked locations and intervals");
assert.equal(land[0].Grondsoort, "", "a sample compartment is not used as a soil description");
assert.equal(land[0].Matrix, "AS3000 Grond", "an explicit lab matrix takes precedence over the broad compartment");
assert.equal(land[1].Matrix, "Grond", "a soil layer supplies context for compartment Bodem/Sediment");
assert.deepEqual(Array.from(integrationRows["1003_Waterbodem"], row => [row.Mengmonster, row.Matrix]), [["MS01", "Slib"]]);
assert.deepEqual(Array.from(integrationRows["1005_Bouwstoffen"], row => [row.Mengmonster, row.Matrix, row.Bouwstof]),
    [["MB01", "Bouwstof", "Bouwstof"], ["MB02", "Bodem/Sediment", "Puin"]]);
assert.equal(warnings.length, 1);
assert.deepEqual(Array.from(warnings[0].monsters, item => [item.monster, item.reden]), [
    ["MW01", "geen BKN-monsterblad voor Grondwater"], ["MA01", "geen BKN-monsterblad voor Afvalwater"],
    ["MX01", "matrix of compartiment ontbreekt of is onbekend"],
    ["MX02", "Bodem/Sediment zonder voldoende gegevens voor landbodem of waterbodem"],
    ["MX03", "asbesthoudend materiaal met compartiment Bodem/Sediment"]
]);
const fieldwork = integrationRows["1001_Veldonderzoek"];
assert.deepEqual(Array.from(fieldwork, row => [row.Boornaam, row.Tot_m_mv_wl]),
    [["B01", 1.5], ["S01", 1.2], ["S02", 1.5]],
    "fieldwork includes the project's linked points and inline trench, filtering duplicates and other projects");
assert.deepEqual(Array.from(fieldwork, row => [row.X, row.Y, row.Maaiveldhoogte_NAP_m, row.Van_NAP_m, row.Tot_NAP_m]),
    [[0, 0, 0, 0, -1.5], [161604.249, 423322.844, 4.761, 4.761, 3.561], ["", "", "", "", ""]],
    "fieldwork preserves zero NAP and leaves a zero relative to the top of the tube out of NAP columns");
const boskalisRows = integrated.createBoskalisRows(integrationRows)["1001_Veldonderzoek op laagnivea"];
assert.equal(boskalisRows[1].Tot_cm_mv_wl, 120);
assert.equal(boskalisRows[0].Maaiveldhoogte_NAP, 0);
assert.equal(boskalisRows[1].Maaiveldhoogte_NAP, 4.761);
const newRows = integrated.createV202612Rows(integrationRows)["1001_Veldonderzoek"];
assert.equal(newRows[1].Boornaam, "S01");
assert.equal(newRows[1].Maaiveldhoogte_NAP_m, 4.761);
for(const result of [fieldwork, boskalisRows, newRows]) {
    const columns = ["Grondsoort", "Toevoeging 1", "Toevoeging 2", "Toevoeging 3", "Bzb 1", "Bzb 2"];
    assert.deepEqual(columns.map(column => result[0][column]),
        ["Zand", "sterk siltig", "matig humeus", "", "sterk baksteenhoudend", "zwak betonhoudend"],
        "the soil code supplies the primary additive, colour and median are excluded, and gradations follow their links");
    assert.deepEqual(columns.map(column => result[2][column]), ["Puin", "", "", "", "volledig puinhoudend", ""]);
}
function fieldworkFor(project, opts) {
    const scopedContext = { ...context, objects: { ...context.objects, projects: [project, otherProject] } };
    const result = integrated.createRows({ xml: context.xml, context: scopedContext }, opts);
    return Array.from(result["1001_Veldonderzoek"]);
}
const fallback = fieldworkFor({ id: project.id });
assert.deepEqual(fallback.map(row => row.Boornaam), ["B01", "S01", "V01"],
    "a missing list falls back to relevant model types and excludes points linked to another project");
assert.equal(fallback[2].Maaiveldhoogte_NAP_m, -0.25);
assert.deepEqual(fieldworkFor({ measurementObjects: [ref(otherBorehole), ref(otherTrench)] })
    .map(row => [row.Maaiveldhoogte_NAP_m, row.Van_NAP_m, row.Tot_NAP_m]), [[4.76, 4.76, 3.26], ["", "", ""]],
    "the ground-level reference is assumed NAP, but a missing height remains empty");
const heightRow = (properties, opts) => fieldworkFor({ measurementObjects: [{ "imsikb0101:Trench":
    Object.assign({ name: "H01" }, properties) }] }, opts)[0];
const ground = (value, unit, datum) => ({ "imsikb0101:groundLevel": height(value, unit, datum) });
for(const [properties, expected] of [
    [ground("305.1", "cm", 11), [3.051, 3.051, 1.551]],
    [ground("390.12", "cm", 11), [3.9012, 3.901, 2.401]],
    [ground("3051", "mm", 11), [3.051, 3.051, 1.551]],
    [ground(0, "m", 11), [0, 0, -1.5]],
    [ground(0, "m", 12), [0, 0, -1.5]],
    [ground(0, "cm", 14), ["", "", ""]],
    [ground(3, "km", 11), ["", "", ""]],
    [{ "imsikb0101:groundLevel": { "immetingen:Height": { "immetingen:value": { "#text": 305.1, "@_uom": "cm" } } } }, ["", "", ""]],
    [{ "imsikb0101:groundLevel": { "immetingen:Height": { "immetingen:value": { "#text": 305.1, "@_uom": "cm" },
        "immetingen:condition": { "@_xlink:href": "urn:immetingen:Hoedanigheid:id:11" }, "@_referentievlak": "14" } } }, ["", "", ""]],
    [{ "imsikb0101:altitude": height(305.1, "cm", 11) }, ["", "", ""]],
    [{ "imsikb0101:surfaceLevel": height(305.1, "cm", 11) }, [3.051, 3.051, 1.551]],
    [{ ...ground(305.1, "cm", 11), "imsikb0101:surfaceLevel": height(4, "m", 12) }, [4, 4, 2.5]],
    [{ ...ground(305.1, "cm", 11), "imsikb0101:surfaceLevel": height(0, "m", 12) }, [0, 0, -1.5]]
]) {
    const actual = heightRow(properties);
    if(typeof expected[0] === "number") assert(Math.abs(actual.Maaiveldhoogte_NAP_m - expected[0]) < 1e-10);
    else assert.equal(actual.Maaiveldhoogte_NAP_m, expected[0]);
    assert.deepEqual([actual.Van_NAP_m, actual.Tot_NAP_m], expected.slice(1));
}
const assumed = heightRow(ground("305.1", "cm", 11));
const assumedRows = { "1001_Veldonderzoek": [assumed] };
const assumedBoskalis = integrated.createBoskalisRows(assumedRows)["1001_Veldonderzoek op laagnivea"][0];
const assumedDecember = integrated.createV202612Rows(assumedRows)["1001_Veldonderzoek"][0];
assert.deepEqual([assumedBoskalis.Maaiveldhoogte_NAP, assumedBoskalis.Van_NAP, assumedBoskalis.Tot_NAP], [3.051, 3.051, 1.551]);
assert.deepEqual([assumedDecember.Maaiveldhoogte_NAP_m, assumedDecember.Van_NAP_m, assumedDecember.Tot_NAP_m], [3.051, 3.051, 1.551]);
const disabled = heightRow(ground("305.1", "cm", 11), { assumeGroundLevelReferenceNap: false });
assert.deepEqual([disabled.Maaiveldhoogte_NAP_m, disabled.Van_NAP_m, disabled.Tot_NAP_m], ["", "", ""]);
assert.equal(heightRow(ground(0, "m", 12), { assumeGroundLevelReferenceNap: false }).Maaiveldhoogte_NAP_m, 0);
const legacyPoint = { "imsikb0101:Trench": { name: "S91", maaiveldhoogte: { "@_diepte": "2.35", "@_referentievlak": "2" } } };
assert.equal(fieldworkFor({ measurementObjects: [legacyPoint] })[0].Maaiveldhoogte_NAP_m, 2.35,
    "legacy Referentietype 2 carries absolute NAP height in metres");
assert.deepEqual(fieldworkFor({ id: project.id, measurementObjects: [] }), [],
    "a present empty list prevents the fallback");
assert.deepEqual(fieldworkFor({ id: project.id, measurementObjects: [{ "@_xlink:href": "#missing" }] }), [],
    "unresolved links do not expand the selection");
assert.equal(land[1].T130, "Voldoet aan Interventiewaarde", "the result follows the linked mixture");
assert.equal(land[2].T101, "");
assert.equal(integrated.createV202612Rows(integrationRows)["1002_Landbodem"][1].T130,
    "Voldoet aan Interventiewaarde", "a separate result reaches the new worksheet");
assert.equal(integrated.createBoskalisRows(integrationRows)["1002_Boskalis_landbodem_geoweb"][2].Mengmonster, "MM01");
const realCommon = loadAmd(src("ol/layers/common.js"), { ol: {}, "../../DocumentModel": documentModel, "../geometry": realGeometry });
const realTesting = loadAmd(src("botova/Testing.js"), {
    "../ol/layers/common": realCommon,
    ...Object.fromEntries(["Toetsoordelen", "Toetsmeldingen", "ToetsingNulniveau"].map(name =>
        ["json!../current/imsikb0101/" + name, require(src("current/imsikb0101/" + name + ".json"))])),
    "json!../9.1.0/Analyseparameter-groep": require(src("9.1.0/Analyseparameter-groep.json"))
});
const realReport = loadAmd(src("testing/analysis-report.js"), {
    "../ol/layers/common": realCommon, "../botova/Testing": realTesting
});
const realSample = { "@_gml:id": "sample-1", "gml:name": "MM01", matrix: "Grond" };
const realSource = { "immetingen:Sample": [realSample] };
const realContext = { xml: realSource, objects: { projects: [] }, boreholes: [borehole], sampleIndex: {}, objectIndex: {} };
const realProfiles = Object.assign({}, profiles, {
    createSikbPreviewContext: () => realContext,
    collectBoreholeProfileIntervals: () => [{ kind: "Monster", target: realSample, upper: 0, lower: 50 }],
    fieldworkGraph: () => ({ resolve: () => ({ samplesByBorehole: new Map([[borehole, [realSample]]]) }) })
});
const realBkn = loadAmd(src("export/BknTemplate.js"), {
    ...v202612Layout,
    "../ol/layers/common": realCommon, "../ol/geometry": realGeometry, "../profiles": realProfiles,
    "../testing/sample-report": { ...reportRows, collectReport: () => ({ allRows: [{ sample: realSample, name: "MM01" }] }) },
    "../testing/analysis-report": realReport, "../botova/Testing": realTesting
});
const resultDoc = (code, judgment) => ({ code, uri: "/T" + code, result: { "imsikb0101:TestingConclusion": [{
    "@_gml:id": "result-" + code, "om:featureOfInterest": { "@_xlink:href": "#sample-1" },
    "om:result": { "immetingen:classifiedResult": "urn:imsikb0101:Toetsoordelen:id:" + judgment }
}] } });
const realRows = realBkn.createRows(realSource, { testingDocs: [resultDoc("101", 11), resultDoc("130", 78)] });
const realOutput = realBkn.createV202612Rows(realRows)["1002_Landbodem"][0];
assert.equal(realOutput.T101, "Klasse industrie", "real result references and lookup map to T101");
assert.equal(realOutput.T130, "Voldoet aan Interventiewaarde", "real result references and lookup map to T130");
const source = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
for(const [key, label] of [["-bkn-template.label", "BKN template (v202606)"],
    ["-bkn-boskalis.label", "BKN template (v202610)"], ["-bkn-v202612.label", "BKN template (v202612)"]]) {
    assert.equal(source.split(JSON.stringify(key) + ": " + JSON.stringify(label)).length - 1, 2,
        "template label exists in both languages");
    assert(source.includes("content: sikbLocale(" + JSON.stringify(key) + ")"));
}
assert(source.includes('exportSikbBknTemplateExcel(this, "v202612")'));
const getDocs = new Function("isBotovaInputResource", "documentNameFor", "sikbTestingInputNodes",
    "reconcileBotovaTestingRuns", "botovaTestingRuns", "botovaFileKind", "BotovaStreamResult", "js", "sikbLocale",
    source.slice(source.indexOf("async function bknTestingDocuments("), source.indexOf("function exportSikbBknTemplateExcel(")) +
    ";return bknTestingDocuments;");
const input = {};
const runs = new WeakMap([[input, [
    { toets: "101", status: "result", files: [{ kind: "result", uri: "older", text: "old" }] },
    { toets: "101", status: "result", files: [{ kind: "result", uri: "newer", text: "new" }] },
    { toets: "104", status: "error", files: [{ kind: "error", uri: "error" }] }
]]]);
const collectDocs = getDocs(() => false, () => "source", () => [input], () => {}, runs,
    file => file.kind, { collect: text => ({ xml: { text } }) }, { sf: String }, String);
collectDocs({ up: () => ({}), vars: () => ({}) }).then(docs => {
    assert.equal(docs.length, 1);
    assert.equal(docs[0].code, "101");
    assert.equal(docs[0].result.text, "new");
    console.log("BKN variants preserve project measurement points, sample judgments and centimetre depths.");
}).catch(error => { console.error(error); process.exitCode = 1; });
