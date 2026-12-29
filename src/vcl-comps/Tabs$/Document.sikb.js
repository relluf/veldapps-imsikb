"use js, ol, veldapps-imsikb/vcl-comps/Tabs$/Document.sikb.css, veldapps-ol/proj/RD, veldapps-xml/index, veldoffice/Session, veldoffice/Onderzoek/MapState, veldoffice/botova/Rendering, vcl-comps/DocumentContentReuse, blocks/Factory, bxv/Parser, bxv/Layers, veldapps-imsikb/core, veldapps-imsikb/AlphaviewRows, veldapps-imsikb/filter, veldapps-imsikb/export/BknTemplate, veldapps-imsikb/export/GeoJSON, veldapps-imsikb/testing/sample-report, veldapps-imsikb/testing/analysis-report, veldapps-imsikb/botova/stream-result, veldapps-imsikb/rendering/profiles, veldapps-imsikb/rendering/sample-testing, veldapps-imsikb/ol/layers/Document, veldapps-imsikb/ol/layers/Project, veldapps-imsikb/ol/layers/Borehole, veldapps-imsikb/ol/layers/SoilLocation, veldapps-imsikb/ol/layers/Trench, veldapps-imsikb/ol/layers/ContaminationInformation, veldapps-imsikb/ol/layers/Remediation, veldapps-imsikb/ol/layers/Sample, veldapps-imsikb/ol/layers/Testing, veldapps-imsikb/botova/Testing, veldapps-imsikb/botova/prepare-request-xml, veldapps-imsikb/botova/temporary-document, json!sikb/9.1.0/Lookups, json!sikb/current/imsikb0101/Toetsoordelen, veldapps-imsikb/guess, veldapps-imsikb/lookup, veldapps-imsikb/js/nameOf/methods, blocks/Factory!blocks/prototypes/Column.message, vcl/Component, pouch/Component.storageDB, vcl/ui/Group, vcl/ui/Element, vcl/ui/Select, vcl/ui/Node, vcl/ui/Button";

require("veldapps-ol/proj/RD");
require("veldapps-imsikb/js/nameOf/methods");
require("pouch/Component.storageDB");

const ol = require("ol");
const Component = require("vcl/Component");
const MessageColumn = require("blocks/Factory!blocks/prototypes/Column.message");
const Node = require("vcl/ui/Node");
const Button = require("vcl/ui/Button");
const Xml = require("veldapps-xml/index");
const Parser = require("bxv/Parser");

const Layers = require("bxv/Layers");
const Session = require("veldoffice/Session");
const MapState = require("veldoffice/Onderzoek/MapState");

const SikbCss = require("veldapps-imsikb/vcl-comps/Tabs$/Document.sikb.css");
const SikbCore = require("veldapps-imsikb/core");
const SikbAlphaviewRows = require("veldapps-imsikb/AlphaviewRows");
const SikbLookup = require("veldapps-imsikb/lookup");
const SikbFilter = require("veldapps-imsikb/filter");
const SikbBknTemplate = require("veldapps-imsikb/export/BknTemplate");
const SikbGeoJSON = require("veldapps-imsikb/export/GeoJSON");
const SikbSampleReport = require("veldapps-imsikb/testing/sample-report");
const SikbAnalysisReport = require("veldapps-imsikb/testing/analysis-report");
const BotovaStreamResult = require("veldapps-imsikb/botova/stream-result");
const SikbProfileRendering = require("veldapps-imsikb/rendering/profiles");
const SikbSampleTestingRendering = require("veldapps-imsikb/rendering/sample-testing");
const SikbDocumentLayers = require("veldapps-imsikb/ol/layers/Document");
const SikbProjectLayer = require("veldapps-imsikb/ol/layers/Project");
const SikbBoreholeLayer = require("veldapps-imsikb/ol/layers/Borehole");
const SikbSoilLocationLayer = require("veldapps-imsikb/ol/layers/SoilLocation");
const SikbTrenchLayer = require("veldapps-imsikb/ol/layers/Trench");
const SikbContaminationInformationLayer = require("veldapps-imsikb/ol/layers/ContaminationInformation");
const SikbRemediationLayer = require("veldapps-imsikb/ol/layers/Remediation");
const SikbSampleLayers = require("veldapps-imsikb/ol/layers/Sample");
const SikbTestingLayers = require("veldapps-imsikb/ol/layers/Testing");
const Sikb91Lookups = require("json!sikb/9.1.0/Lookups");
const SikbToetsoordelen = require("json!sikb/current/imsikb0101/Toetsoordelen");
const SikbDocumentModel = SikbCore.DocumentModel;
const SikbCommon = SikbCore.Common;
const SikbGeometry = SikbCore.Geometry;
const SikbProfiles = SikbCore.Profiles;
const collectObjectsForKeys = SikbCommon.collectObjectsForKeys;
const collectValuesForKeys = SikbCommon.collectValuesForKeys;
const coordinatePairsFromText = SikbGeometry.coordinatePairsFromText;
const textOf = SikbCommon.textOf;
const BotovaTesting = require("veldapps-imsikb/botova/Testing");
const BotovaRequestXml = require("veldapps-imsikb/botova/prepare-request-xml");
const BotovaTemporaryDocument = require("veldapps-imsikb/botova/temporary-document");
const BotovaMapSelection = (() => {
    function inputUri(node) {
        const resource = node && node.vars instanceof Function && node.vars(["resource"]) ||
            node && node.getVar instanceof Function && node.getVar("resource");
        return resource && resource.uri;
    }
    function formOf(node) {
        const control = node && node.getVar instanceof Function && node.getVar("control");
        return control && control.getForm instanceof Function && control.getForm();
    }
    function context(node) {
        const source = node && node.getParent instanceof Function && node.getParent();
        const forms = [formOf(node), formOf(source)].filter(Boolean);
        for(const form of forms) {
            const workspace = form.vars instanceof Function && form.vars(["mapWorkspace"]);
            const menubar = form.ud instanceof Function && form.ud("#menubar") ||
                form.qs instanceof Function && form.qs("#menubar");
            const ol = workspace && workspace.map || menubar && menubar.udr instanceof Function &&
                menubar.udr("OpenLayers<Onderzoek>:root");
            const map = ol && ol.vars instanceof Function && ol.vars("map");
            if(map) return { ol: ol, map: map, uri: inputUri(node) };
        }
        return null;
    }
    function walk(node, visit) {
        if(!node) return;
        visit(node);
        const children = node.getControls instanceof Function ? node.getControls() : [];
        (children || []).slice().forEach(child => walk(child, visit));
    }
    function collectionLayers(collection, visit, visible) {
        const layers = collection && collection.getArray instanceof Function ? collection.getArray() : [];
        (layers || []).slice().forEach(layer => {
            const shown = visible && (!(layer.getVisible instanceof Function) || layer.getVisible());
            visit(layer, shown);
            if(layer.getLayers instanceof Function) collectionLayers(layer.getLayers(), visit, shown);
        });
    }
    function entries(ctx, code) {
        if(!ctx || !ctx.map || !ctx.ol || !ctx.uri) return [];
        const wanted = "T" + String(code || "").replace(/^T/i, "").toUpperCase();
        const layers = new Map();
        collectionLayers(ctx.map.getLayers && ctx.map.getLayers(), (layer, shown) => layers.set(layer, shown), true);
        const found = [], visited = new Set();
        ["#root-features", "#root-layers"].forEach(selector => {
            const root = ctx.ol.udown instanceof Function && ctx.ol.udown(selector);
            walk(root, node => {
                if(visited.has(node)) return;
                visited.add(node);
                const config = node.vars instanceof Function && node.vars("layer");
                const workspace = config && config.workspace;
                const layer = node.vars instanceof Function && node.vars("ol");
                const signature = workspace && String(workspace.botovaSignature || "").toUpperCase();
                if(workspace && workspace.botovaInputUri === ctx.uri && layers.has(layer) &&
                    signature.split("+").includes(wanted)) {
                    found.push({ node: node, layer: layer, config: config,
                        signature: signature, visible: layers.get(layer) });
                }
            });
        });
        return found;
    }
    function removeLayer(collection, target) {
        if(!collection || !target || !(collection.getArray instanceof Function)) return;
        collection.getArray().slice().forEach(layer => {
            if(layer === target) collection.remove(layer);
            else if(layer && layer.getLayers instanceof Function) removeLayer(layer.getLayers(), target);
        });
    }
    function remove(ctx, selected) {
        const collection = ctx.map.getLayers();
        selected.forEach(entry => {
            const nodes = [];
            walk(entry.node, node => nodes.push(node));
            nodes.reverse().forEach(node => {
                const layer = node.vars instanceof Function && node.vars("ol");
                removeLayer(collection, layer);
            });
            const key = entry.config.persistKey || entry.config.key;
            if(key && ctx.map.unset instanceof Function) ctx.map.unset(key);
            else if(key && ctx.map.set instanceof Function) ctx.map.set(key, null);
            entry.node.destroy();
        });
    }
    function forget(state, uri, signatures) {
        const opened = state && state.documents && state.documents.opened || [];
        const canonical = signature => String(signature).toUpperCase().split("+").sort().join("+");
        const removed = new Set(signatures.map(canonical));
        opened.filter(entry => entry && entry.uri === uri && Array.isArray(entry.botovaMapSignatures))
            .forEach(entry => {
                entry.botovaMapSignatures = entry.botovaMapSignatures.filter(signature => !removed.has(canonical(signature)));
            });
    }
    function watch(ctx, callback) {
        let subscriptions = [], timer = null, disposed = false;
        function detach() {
            subscriptions.forEach(({ target, event, handler }) => {
                if(target.un instanceof Function) target.un(event, handler);
            });
            subscriptions = [];
        }
        function listen(target, event) {
            if(!target || !(target.on instanceof Function) || !(target.un instanceof Function)) return;
            target.on(event, changed);
            subscriptions.push({ target: target, event: event, handler: changed });
        }
        function bindCollection(collection) {
            if(!collection) return;
            listen(collection, "add");
            listen(collection, "remove");
            const layers = collection.getArray instanceof Function ? collection.getArray() : [];
            (layers || []).forEach(layer => {
                listen(layer, "change:visible");
                if(layer.getLayers instanceof Function) bindCollection(layer.getLayers());
            });
        }
        function bind() {
            detach();
            bindCollection(ctx.map.getLayers && ctx.map.getLayers());
            const visited = new Set();
            ["#root-features", "#root-layers"].forEach(selector => {
                walk(ctx.ol.udown instanceof Function && ctx.ol.udown(selector), node => {
                    if(visited.has(node)) return;
                    visited.add(node);
                    const config = node.vars instanceof Function && node.vars("layer");
                    if(config && config.workspace && config.workspace.botovaInputUri === ctx.uri) {
                        listen(node, "destroy");
                    }
                });
            });
        }
        function changed() {
            if(disposed || timer !== null) return;
            timer = setTimeout(() => {
                timer = null;
                if(disposed) return;
                bind();
                callback();
            }, 0);
        }
        bind();
        return () => {
            disposed = true;
            if(timer !== null) clearTimeout(timer);
            detach();
        };
    }
    return { context: context, entries: entries, remove: remove, forget: forget, watch: watch };
})();
const DocumentContentReuse = require("vcl-comps/DocumentContentReuse");
const BotovaRendering = require("veldoffice/botova/Rendering");
const guessSikbEntity = require("veldapps-imsikb/guess");

const locale_ns = window.locale;
locale_ns.prefixed(["Document.sikb"], {
    nl: {
        "-bkn-template.label": "BKN template (v202606)",
        "-bkn-boskalis.label": "BKN template (v202610)",
        "-bkn-v202612.label": "BKN template (v202612)",
        "-bkn-result-unavailable": "BoToVa-resultaat niet beschikbaar: %s",
        "-botova-data.filter-soil": "AS3000 Grond",
        "-botova-data.filter-water": "AS3000 Water",
        "-botova-data.filter-judgment": "Toetsoordeel",
        "-botova-data.filter-calculated": "Berekende waarde",
        "-botova-data.samples": "Analysemonsters",
        "-botova-data.analyses": "Analyseresultaten",
        "-botova-data.testing": "Toetsing",
        "-tab.profiles": "Weergave",
        "-tab.testing": "Toetsing",
        "-botova-data.sample": "Monster",
        "-botova-data.analysisSample": "Analysemonster",
        "-botova-data.judgment": "Toetsoordeel",
        "-botova-data.description": "Omschrijving toetsoordeel",
        "-botova-data.location": "Meetpunt",
        "-botova-data.depth": "Diepte (cm-mv)",
        "-botova-data.observations": "Waarnemingen",
        "-botova-data.package": "Analysepakket",
        "-botova-data.matrix": "Monstersoort",
        "-botova-data.sampleMatrix": "Matrix",
        "-botova-data.testedAt": "Tijdstip toetsing",
        "-botova-data.sampleTestedAt": "Tijdstip",
        "-botova-data.message": "BoToVa-specifiek",
        "-botova-data.parameter": "Parameter",
        "-botova-data.group": "Groep",
        "-botova-data.comparator": "Referentie",
        "-botova-data.measured": "Gemeten waarde",
        "-botova-data.calculated": "GSSD",
        "-botova-data.thresholds": "Toetswaarden",
        "-botova-data.analysedAt": "Tijdstip analyse",
        "-botova-data.unavailable": "Resultaat-XML is niet beschikbaar in deze sessie.",
        "-botova-data.error": "Toetsingsresultaten konden niet worden weergegeven",
        "-botova-data.fieldwork-unavailable": "Brongegevens konden niet worden geladen; toetsingsresultaten worden zonder veldwerkkoppelingen getoond",
        "-profile-count.one": "1 profiel",
        "-profile-count.many": "%d profielen",
        "-profile-count.filtered": "%d/%d profielen",
        "-profile-count.rendered": "%d van %d profielen gerenderd",
        "-follow-editor.label": "Weergave volgt editor",
        "-follow-editor.title": "Selecteer automatisch in de weergave het profiel van de SIKB-feature bij de cursor",
        "-validate.label": "Valideren",
        "-test.label": "Toetsen",
        "-options.label": "Opties",
        "-source-settings.label": "Broncode instellingen",
        "-options.title": "Weergave- en navigatieopties",
        "-layout-horizontal.label": "Horizontaal",
        "-layout-vertical.label": "Verticaal",
        "-layout-auto.label": "•",
        "-layout-auto.title": "Pas het aantal profielen aan de beschikbare ruimte aan",
        "-profile-scroll.label": "Door profielen scrollen",
        "-profile-focus.label": "Meetpunt",
        "-profile-layer.label": "Lagen",
        "-profile-filter.label": "Filters",
        "-profile-finishing.label": "Afwerkingen",
        "-profile-sample.label": "Monsters",
        "-unrelated-profiles.label": "Niet-betrokken profielen",
        "-unrelated-none.label": "•",
        "-unrelated-none.title": "Geen effect op niet-betrokken profielen",
        "-unrelated-dim.label": "dim",
        "-unrelated-dim.title": "Niet-betrokken profielen lichter tonen",
        "-unrelated-hide.label": "verberg",
        "-unrelated-hide.title": "Niet-betrokken profielen verbergen",
        "-short-urn-codes.label": "Afgekorte urn codes weergeven",
        "-botova-overview.title": "BoToVa-toetsingen",
        "-botova-overview.empty": "Toetsresultaten zijn nog niet bekend.",
        "-botova-overview.pending": "Bezig met toetsen",
        "-botova-overview.result": "Gereed",
        "-botova-overview.no-results": "Geen resultaten",
        "-botova-overview.unchecked": "Gereed",
        "-botova-overview.error": "Toetsing mislukt",
        "-botova-overview.result-link": "Resultaat",
        "-botova-overview.log-link": "Log",
        "-botova-overview.error-link": "Fout",
        "-botova-overview.round": "Toetsronde",
        "-botova-overview.refresh": "Verversen",
        "-botova-overview.duration": "Toetsduur",
        "-botova-duration.less-than-second": "<1 s",
        "-botova-duration.day": "d",
        "-botova-duration.hour": "u",
        "-botova-duration.minute": "min",
        "-botova-duration.second": "s",
        "-botova-overview.expand-all": "Alle toetsingen uitklappen",
        "-botova-overview.collapse-all": "Alle toetsingen inklappen",
        "-botova-overview.expand": "Toetsing uitklappen",
        "-botova-overview.collapse": "Toetsing inklappen",
        "-botova-overview.analyses": "Analyses",
        "-map-document-with-testing": "Document (alles, inclusief toetsing)",
        "-map-document-all": "Document (alles)",
        "-botova-overview.map": "Toon op kaart",
        "-botova-overview.map-active": "Op kaart; klik om te verwijderen",
        "-botova-overview.map-hidden": "Op kaart, maar de laag is uitgeschakeld; klik om te verwijderen",
        "-botova-overview.map-remove-confirm": "De volgende toetsing(en) van de kaart halen: %s?",
        "-botova-overview.retry": "Opnieuw proberen",
    },
    en: {
        "-map-document-with-testing": "Document (all, including assessments)",
        "-map-document-all": "Document (all)",
        "-bkn-template.label": "BKN template (v202606)",
        "-bkn-boskalis.label": "BKN template (v202610)",
        "-bkn-v202612.label": "BKN template (v202612)",
        "-bkn-result-unavailable": "BoToVa result unavailable: %s",
        "-botova-data.filter-soil": "AS3000 Soil",
        "-botova-data.filter-water": "AS3000 Water",
        "-botova-data.filter-judgment": "Assessment",
        "-botova-data.filter-calculated": "Calculated value",
        "-botova-data.samples": "Analysis samples",
        "-botova-data.analyses": "Analysis results",
        "-botova-data.testing": "Testing",
        "-tab.profiles": "View",
        "-tab.testing": "Testing",
        "-botova-data.sample": "Sample",
        "-botova-data.analysisSample": "Analysis sample",
        "-botova-data.judgment": "Assessment",
        "-botova-data.description": "Assessment description",
        "-botova-data.location": "Location",
        "-botova-data.depth": "Depth (cm below surface)",
        "-botova-data.observations": "Observations",
        "-botova-data.package": "Analysis package",
        "-botova-data.matrix": "Sample type",
        "-botova-data.sampleMatrix": "Matrix",
        "-botova-data.testedAt": "Testing time",
        "-botova-data.sampleTestedAt": "Time",
        "-botova-data.message": "BoToVa specific",
        "-botova-data.parameter": "Parameter",
        "-botova-data.group": "Group",
        "-botova-data.comparator": "Comparator",
        "-botova-data.measured": "Measured value",
        "-botova-data.calculated": "Standardized value",
        "-botova-data.thresholds": "Thresholds",
        "-botova-data.analysedAt": "Analysis time",
        "-botova-data.unavailable": "Result XML is unavailable in this session.",
        "-botova-data.error": "Unable to display testing results",
        "-botova-data.fieldwork-unavailable": "Source data could not be loaded; testing results are shown without fieldwork links",
        "-profile-count.one": "1 profile",
        "-profile-count.many": "%d profiles",
        "-profile-count.filtered": "%d/%d profiles",
        "-profile-count.rendered": "%d of %d profiles rendered",
        "-follow-editor.label": "View follows editor",
        "-follow-editor.title": "Automatically select in the view the profile for the SIKB feature at the cursor",
        "-validate.label": "Validate",
        "-test.label": "Test",
        "-options.label": "Options",
        "-source-settings.label": "Source code settings",
        "-options.title": "Display and navigation options",
        "-layout-horizontal.label": "Horizontal",
        "-layout-vertical.label": "Vertical",
        "-layout-auto.label": "•",
        "-layout-auto.title": "Fit the number of profiles to the available space",
        "-profile-scroll.label": "Scroll through profiles",
        "-profile-focus.label": "Borehole",
        "-profile-layer.label": "Layers",
        "-profile-filter.label": "Filters",
        "-profile-finishing.label": "Finishings",
        "-profile-sample.label": "Samples",
        "-unrelated-profiles.label": "Unrelated profiles",
        "-unrelated-none.label": "•",
        "-unrelated-none.title": "No effect on unrelated profiles",
        "-unrelated-dim.label": "dim",
        "-unrelated-dim.title": "Dim unrelated profiles",
        "-unrelated-hide.label": "hide",
        "-unrelated-hide.title": "Hide unrelated profiles",
        "-short-urn-codes.label": "Show abbreviated URN codes",
        "-botova-overview.title": "BoToVa tests",
        "-botova-overview.empty": "Test results are not yet available.",
        "-botova-overview.pending": "Testing in progress",
        "-botova-overview.result": "Ready",
        "-botova-overview.no-results": "No results",
        "-botova-overview.unchecked": "Ready",
        "-botova-overview.error": "Test failed",
        "-botova-overview.result-link": "Result",
        "-botova-overview.log-link": "Log",
        "-botova-overview.error-link": "Error",
        "-botova-overview.round": "Test run",
        "-botova-overview.refresh": "Refresh",
        "-botova-overview.duration": "Test duration",
        "-botova-duration.less-than-second": "<1 s",
        "-botova-duration.day": "d",
        "-botova-duration.hour": "h",
        "-botova-duration.minute": "min",
        "-botova-duration.second": "s",
        "-botova-overview.expand-all": "Expand all tests",
        "-botova-overview.collapse-all": "Collapse all tests",
        "-botova-overview.expand": "Expand test",
        "-botova-overview.collapse": "Collapse test",
        "-botova-overview.analyses": "Analyses",
        "-botova-overview.map": "Show on map",
        "-botova-overview.map-active": "On map; click to remove",
        "-botova-overview.map-hidden": "On map, but the layer is hidden; click to remove",
        "-botova-overview.map-remove-confirm": "Remove these tests from the map: %s?",
        "-botova-overview.retry": "Try again",
    }
});
const locale = locale_ns.prefixed("Document");
const sikbLocale = locale_ns.prefixed("Document.sikb");

function parseSikbDocument(text, doc, opts) {
    opts = opts || {};
    const parsed = opts.parsed || {};
    if(parsed.capabilities && parsed.capabilities.sikb) return parsed;
    const resource = Object.assign({}, opts.resource || {});
    resource.text = text;
    resource.name = resource.name || doc && (doc.naam || doc.id) || "document.xml";
    return Parser.run({ resource: resource, type: opts.type });
}

function uploadOnderzoekDocument(url, text, fields) {
    fields = fields || {};
    return new Promise((resolve, reject) => {
        const formData = new FormData();
        const request = new XMLHttpRequest();

        const file = text instanceof Blob ? text : new Blob([text], { type: "text/xml" });
        formData.append("file", file, fields.name || "file.xml");
        Object.keys(fields).forEach(name => formData.append(name, fields[name]));

        request.open("POST", "/office-rest/action/" + url);
        request.addEventListener("readystatechange", event => {
            if(event.target.readyState !== 4) return;
            if(event.target.status < 200 || event.target.status >= 400) {
                reject(event);
                return;
            }
            try {
                resolve(JSON.parse(event.target.responseText));
            } catch(e) {
                resolve(event.target.responseText);
            }
        });
        request.send(formData);
    });
}

function importSikbOnderzoek(action) {
    const ace = action.ud("#ace");
    const loading = action.ud("#loading");
    const now = new Date();
    let prepared;
    try {
        prepared = BotovaRequestXml.prepare(ace.getValue());
    } catch(error) {
        action.app().alert(error.message);
        return;
    }
    const changes = prepared.stats;
    if(changes.removedAnalyses || changes.addedLimitSymbols || changes.addedAlphanumericValues) {
        action.app().toast({
            content: js.sf("BoToVa-invoer voorbereid: %d ongekoppelde analyses weggelaten, %d limietsymbolen en %d tekstwaarden aangevuld.",
                changes.removedAnalyses, changes.addedLimitSymbols, changes.addedAlphanumericValues),
            classes: "fade glassy"
        });
    }

    action.ud("#tab-console").setSelected(true);
    loading.show();

    const request = uploadOnderzoekDocument("io/upload?type=onderzoek", xml)
        .then(result => {
            if(result.success !== true || result.onderzoekId === undefined) {
                throw result;
            }
            return uploadOnderzoekDocument("documenten/upload", xml, {
                onderzoekId: result.onderzoekId,
                name: "generated.xml",
                omschrijving: js.sf("Project import %02d:%02d:%02d %02d-%02d-%4d",
                    now.getHours(), now.getMinutes(), now.getSeconds(),
                    now.getDate(), now.getMonth() + 1, now.getFullYear())
            }).then(() => result);
        })
        .then(result => {
            window.open(js.sf("%s//%s/#/onderzoek/%s", window.location.protocol,
                window.location.host, result.onderzoekId));
            return result;
        })
        .finally(() => loading.hide());

    ace.print(request);
    return request;
}

const SIKB_VALIDATION_TYPES = ["BRO SAD IMBRO 1.1", "BRO SAD IMBRO/A 1.1", "Labopdracht", "Labresultaat", "LIB", "Melding", "Onderzoek"];
const SIKB_BODEMSOORT_PATTERN_BY_ID = {
    1: "sand",
    2: "sand",
    3: "sand",
    4: "sand",
    5: "sand",
    35: "sand",
    44: "sand",
    6: "clay",
    7: "clay",
    8: "clay",
    9: "clay",
    10: "clay",
    11: "clay",
    12: "clay",
    36: "clay",
    42: "clay",
    13: "silt",
    14: "silt",
    25: "silt",
    26: "silt",
    27: "silt",
    28: "silt",
    29: "silt",
    30: "silt",
    31: "silt",
    32: "silt",
    33: "silt",
    34: "silt",
    37: "silt",
    43: "silt",
    15: "peat",
    16: "peat",
    17: "peat",
    18: "peat",
    19: "peat",
    38: "peat",
    41: "peat",
    20: "gravel",
    21: "gravel",
    22: "gravel",
    23: "gravel",
    24: "gravel",
    39: "gravel",
    40: "gravel"
};
const SIKB_GUESSED_ENTITY_ALIASES = {
    Afwerking: "Finishing",
    Analysemonster: "Sample",
    Analyseresultaat: "Analysis",
    Bodemlaag: "Layer",
    Bodemmonster: "Sample",
    Meetpunt: "Borehole",
    Onderzoek: "Project"
};

const LEGACY_SIKB9_GRONDSOORT = {
    1: {
        label: "grind",
        pattern: "gravel"
    },
    2: {
        label: "zand",
        pattern: "sand"
    },
    3: {
        label: "leem",
        pattern: "silt"
    },
    4: {
        label: "klei",
        pattern: "clay"
    },
    5: {
        label: "veen",
        pattern: "peat"
    },
    6: {
        label: "slib",
        pattern: "silt"
    },
    7: {
        label: "puin",
        pattern: "gravel"
    },
    8: {
        label: "water",
        pattern: ""
    }
};
const LEGACY_SIKB9_AANDEEL = {
    1: "geen",
    2: "zwak",
    3: "matig",
    4: "sterk",
    5: "uiterst"
};
const SIKB91_LAYER_PROPERTY_SPECS = [{
    indicator: "Grondsoort",
    attribute: "grondsoort",
    lookup: "Grondsoort"
},
{
    indicator: "Hoofdkleur",
    child: "kleur",
    attribute: "hoofdkleur",
    lookup: "Kleur"
},
{
    indicator: "Bijkleur",
    child: "kleur",
    attribute: "bijkleur",
    lookup: "Kleur"
},
{
    indicator: "Kleursterkte",
    child: "kleur",
    attribute: "sterkte",
    lookup: "Kleurint"
},
{
    indicator: "Mediaan",
    attribute: "mediaan",
    lookup: "Mediaan"
},
{
    indicator: "Apparaat",
    attribute: "apparaat",
    lookup: "Boorapparaat"
}];

const BKN_TEMPLATE_SHEETS = SikbBknTemplate.sheets;
const SIKB_PROFILE_CODE_COLLATOR = typeof Intl !== "undefined" && Intl.Collator ? new Intl.Collator("nl-NL", {
    numeric: true,
    sensitivity: "base"
}) : null;
const SIKB_PREVIEW_FILTER_UI_DEFAULT = "vcl";
const SIKB_PREVIEW_INITIAL_BATCH_SIZE = 10;
const SIKB_PREVIEW_BATCH_SIZE = 20;
const SIKB_NAVIGATION_MATERIALIZE_LIMIT = 8;
const SIKB_PREVIEW_SCROLL_MARGIN = 900;
const SIKB_PREVIEW_FILTER_DEBOUNCE_MS = 300;
const SIKB_GUID_CURSOR_SCAN_MAX_LINES_PER_DIRECTION = 64;
const SIKB_GUID_CURSOR_SCAN_MAX_CHARS_PER_DIRECTION = 64 * 1024;
const SIKB_GUID_CURSOR_LINE_MAX_CHARS_PER_DIRECTION = 4 * 1024;
const SIKB_PROFILE_CLICK_FOCUS_SCALE = 0.72;
const SIKB_PROFILE_CLICK_FOCUS_WIDTH_RATIO = 0.94;
const SIKB_PROFILE_LAYOUT_COUNTS = [1, 2, 3, 4, 5];
const SIKB_VCL_FILTER_NAMES = ["name", "text", "sort", "depth-min", "depth-max", "date-min", "date-max", "layer", "filter", "sample", "finishing", "characteristic", "analysis"];
const SIKB_VCL_VALUE_SELECT_FILTERS = ["layer", "filter", "sample", "finishing", "characteristic", "analysis"];
const SIKB_VCL_TYPE_FILTERS = {
    grondboring: /grondboring/i,
    peilbuis: /peilbuis|filter/i,
    overig: null
};
const SIKB_IMSIKB_ENTITY_LAYERS = [
SikbProjectLayer, SikbSoilLocationLayer, SikbContaminationInformationLayer, SikbRemediationLayer, SikbBoreholeLayer, SikbTrenchLayer];
const SIKB_MAIN_FEATURE_TYPES = ["Project", "Borehole", "SoilLocation", "Trench", "ContaminationInformation", "Remediation"];
const SIKB_TOETSOORDEEL_BY_CODE = {};
const SIKB_TOETSOORDEEL_INDEX_BY_CODE = SikbToetsoordelen.reduce((acc, item, index) => {
    [item.ID, item.id, item.ServiceID, item.serviceId, item.Value, item.value].filter(value => value !== undefined && value !== null && value !== "").forEach(value => {
        SIKB_TOETSOORDEEL_BY_CODE[value] = item;
        SIKB_TOETSOORDEEL_BY_CODE[String(value)] = item;
        SIKB_TOETSOORDEEL_BY_CODE[String(value).split(":").pop()] = item;
        acc[value] = index;
        acc[String(value)] = index;
        acc[String(value).split(":").pop()] = index;
    });
    return acc;
},
{});

const sikbFilterExpressionTokens = SikbFilter.expressionTokens;
const sikbFilterTextMatches = SikbFilter.textMatches;
const sikbQuoteFilterTerm = SikbFilter.quoteTerm;
const sikbExpressionContainsExactTerm = SikbFilter.containsExactTerm;
const removeSikbExpressionPart = SikbFilter.removeExpressionPart;
const buildSikbFilterSelectExpression = state => SikbFilter.buildSelectExpression(state, compareNaturalProfileCodes);
const mergeSikbFilterSelectState = SikbFilter.mergeSelectState;

function sikbVclProps(base, props) {
    const result = {};
    Object.keys(base || {}).forEach(key => result[key] = base[key]);
    Object.keys(props || {}).forEach(key => result[key] = props[key]);
    return result;
}
function sikbVclCheckbox(label, name, props) {
    return ["vcl/ui/Checkbox", "sikb_filter_" + name, sikbVclProps({
        label: label,
        checked: true
    },
    props)];
}
function sikbVclInput(label, name, props) {
    return ["vcl/ui/Group", props && props.classes ? {
        classes: props.classes
    } : {}, [["vcl/ui/Element", {
        classes: "header",
        content: label
    }], ["vcl/ui/Input", "sikb_filter_" + name.replace(/-/g, "_"), sikbVclProps({
        type: "text",
        placeholder: ""
    },
    props)]]];
}
function sikbVclSelect(label, name, options, props) {
    return ["vcl/ui/Group", {}, [["vcl/ui/Element", {
        classes: "header",
        content: label
    }], ["vcl/ui/Select", "sikb_filter_" + name.replace(/-/g, "_"), sikbVclProps({
        options: options,
        value: options[0] && options[0].value !== undefined ? options[0].value : options[0]
    },
    props)]]];
}
function sikbVclLayerCharacteristicResultSelects() {
    return sikbVclFilterValueSelects("layer");
}
function sikbVclFilterValueSelects(name) {
    return ["vcl/ui/Group", "sikb_filter_" + name + "_indicator_results", {
        classes: "sikb-filter-indicator-results fullwidth"
    }, [["vcl/ui/Element", {
        classes: "header",
        content: "Waarden"
    }]]];
}
function sikbVclFilterGroup(text, children, props) {
    return ["vcl/ui/CheckGroup", sikbVclProps({
        text: text,
        expanded: false,
        classes: "sikb-filter-group"
    },
    props), children];
}
function isSikbVclFilterControl(component) {
    const name = component && component._name || "";
    return name.indexOf("sikb_filter_") === 0 && ["sikb_filter_header", "sikb_filter_stats", "sikb_filter_count", "sikb_filter_reset"].indexOf(name) === -1;
}
function sikbPreviewForVclFilter(component) {
    const root = component && component.up && component.up("Tabs<Document>:root");
    return component && component.ud && component.ud("#preview") || (root && root.qs && root.qs("#preview"));
}
function dispatchSikbVclFilterEvent(root, component, name) {
    if ((name === "change" || name === "realchange") && isSikbVclFilterControl(component) && component.hasParent instanceof Function && component.hasParent(root)) {
        const apply = () => {
            const preview = sikbPreviewForVclFilter(component) || sikbPreviewForVclFilter(root);
            if (!preview) return;
            updateSikbPreviewFilterStateFromVcl(preview);
            applySikbPreviewFilters(preview);
        };
        if (root.setTimeout instanceof Function) {
            root.setTimeout("sikb-vcl-filter-change", apply, SIKB_PREVIEW_FILTER_DEBOUNCE_MS);
        } else {
            setTimeout(apply, SIKB_PREVIEW_FILTER_DEBOUNCE_MS);
        }
        return true;
    }
    return false;
}
function sikbValidationActionNameFor(type) {
    return "validate-sikb-xml-" + type.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
}

function naturalProfileCode(value) {
    return String(value || "").trim().replace(/\s+/g, " ");
}
function compareNaturalProfileCodes(left, right) {
    const a = naturalProfileCode(left);
    const b = naturalProfileCode(right);
    const result = SIKB_PROFILE_CODE_COLLATOR ? SIKB_PROFILE_CODE_COLLATOR.compare(a, b) : a.localeCompare(b);
    return result || a.localeCompare(b) || (String(left || "").length - String(right || "").length);
}
/* GML geometry helpers for map and preview actions */
function closeRing(coordinates) {
    return SikbGeometry.closeRing(coordinates);
}
function pushUnique(values, value) {
    value && values.indexOf(value) === -1 && values.push(value);
    return value;
}
function geometryOf(obj) {
    return SikbGeometry.geometryOf(obj);
}
function openLayersGeometryFrom(obj) {
    return SikbGeometry.openLayersGeometryFrom(obj);
}
/* SIKB object identity and relation helpers */
function featureNameOf(obj, fallback) {
    return SikbCommon.featureNameOf(obj, fallback);
}
function createFeature(obj, type, index, geometry) {
    if (!geometry) return null;
    const name = featureNameOf(obj, js.sf("%s %d", type, index + 1));
    const feature = new ol.Feature({
        geometry: geometry
    });
    feature.set("name", name);
    feature.set("sikb:type", type);
    feature.set("sikb:object", obj);
    feature.set("hint", js.sf("<b>%H</b><br><span class='muted'>%H</span>", name, type));
    return feature;
}
function idKeysOf(obj) {
    return SikbCommon.idKeysOf(obj);
}
function indexObjects(objects) {
    return SikbCommon.indexObjects(objects);
}
function specimenTypeOf(sample) {
    const value = js.get("spec:specimenType", sample) || js.get("imsikb0101:specimenType", sample) || js.get("specimenType", sample);
    return textOf(value) || normalizedReference(value);
}
function isAnalysisSample(sample) {
    return /(?:monstertype:)?id:10(?:\b|$)|urn:10|analysemonster/i.test(specimenTypeOf(sample));
}
function relationRoleOf(relation) {
    return SikbProfiles.relationRoleOf(relation);
}
function isBoreholeRelation(relation) {
    return /RelatedSamplingFeatureRollen:id:6(?:\b|$)|InBorehole|urn:6/i.test(relationRoleOf(relation));
}
function isReverseSampleRelation(relation) {
    return /RelatedSamplingFeatureRollen:id:9(?:\b|$)|InMengMonster|urn:9/i.test(relationRoleOf(relation));
}
function normalizedReference(value) {
    return SikbCommon.normalizedReference(value);
}
function relationEntriesOf(obj) {
    return SikbProfiles.relationEntriesOf(obj);
}
function resolveRelationTargets(obj, index, predicate) {
    return SikbProfiles.resolveRelationTargets(obj, index, predicate);
}
function xlinkResolvedTargetsOf(obj) {
    const values = [];
    const pushValue = value => (Array.as(value) || []).forEach(item => values.push(item));
    if (obj && typeof obj === "object") {
        pushValue(obj["@_xlink:href-resolved"]);
        pushValue(obj["@xlink:href-resolved"]);
        pushValue(obj["xlink:href-resolved"]);
    }
    return values.filter(value => value !== undefined && value !== null);
}
function sikbAlphaviewPrepareRows(rows) {
    const root = this.up("Tabs<Document>:root") || this.up(":root");
    const result = root.vars("parser-document-result");
    const xml = sikbXmlOfResult(result);
    let cache = root.vars("sikb.alphaview.rows");
    if (!cache || cache.result !== result || cache.xml !== xml) {
        const resolve = ensureSikbResolveGmlIdInterface(root);
        cache = { result: result, xml: xml, prepare: SikbAlphaviewRows.create(resolve) };
        root.vars("sikb.alphaview.rows", cache);
    }
    return cache.prepare(rows);
}
function sikbAlphaviewTransform(value) {
    if (! (value instanceof Array) || value.length === 0) return undefined;

    if (value.every(obj => obj instanceof ol.Feature)) {
        return value.map(feature => {
            const properties = js.mixIn({},
            feature.getProperties());
            properties.feature = feature;
            return properties;
        });
    }
    if (value.every(obj => obj instanceof Component)) {
        return value.map(component => ({
            component: component,
            uri: component._uri,
            vars: component._vars,
            name: component.getName(),
            "@factory": component["@factory"],
            "@properties": component["@properties"]
        }));
    }
    return undefined;
}
function featureOfInterestTargetsOf(analysis, sampleIndex) {
    const targets = [];
    Array.as(js.get("om:featureOfInterest", analysis)).concat(Array.as(js.get("featureOfInterest", analysis))).forEach(featureOfInterest => {
        if (featureOfInterest && typeof featureOfInterest === "object") {
            xlinkResolvedTargetsOf(featureOfInterest).forEach(target => targets.push(target));
        }
        const ref = normalizedReference(featureOfInterest);
        if (ref) {
            const target = sampleIndex[ref] || sampleIndex["#" + ref];
            target && targets.push(target);
        }
        if (featureOfInterest && typeof featureOfInterest === "object" && idKeysOf(featureOfInterest).length) {
            targets.push(featureOfInterest);
        }
    });
    return targets;
}
function collectIdentifiedObjects(obj, values, seen) {
    values = values || [];
    seen = seen || new WeakSet();
    if (obj && typeof obj === "object") {
        if (seen.has(obj)) return values;
        seen.add(obj);
        if (obj instanceof Array) {
            obj.forEach(value => collectIdentifiedObjects(value, values, seen));
        } else {
            if (idKeysOf(obj).length) values.push(obj);
            Object.keys(obj).filter(key => key !== "@_xlink:href-resolved" &&
                key !== "@xlink:href-resolved" && key !== "xlink:href-resolved")
                .forEach(key => collectIdentifiedObjects(obj[key], values, seen));
        }
    }
    return values;
}
function cachedIdentifiedObjects(context, obj) {
    const cache = context.identifiedSourceObjectsCache ||
        (context.identifiedSourceObjectsCache = new WeakMap());
    let objects = cache.get(obj);
    if(objects === undefined) {
        objects = collectIdentifiedObjects(obj);
        cache.set(obj, objects);
    }
    return objects;
}
function objectKeyOf(obj, fallback) {
    return idKeysOf(obj)[0] || featureNameOf(obj, fallback || "") || fallback || "";
}
function cachedIdKeysOf(context, obj) {
    if (!obj || typeof obj !== "object") return [];
    if (context && context.idKeysCache) {
        let keys = context.idKeysCache.get(obj);
        if (keys === undefined) {
            keys = idKeysOf(obj);
            context.idKeysCache.set(obj, keys);
        }
        return keys;
    }
    return idKeysOf(obj);
}
function cachedObjectKeyOf(context, obj, fallback) {
    return cachedIdKeysOf(context, obj)[0] || featureNameOf(obj, fallback || "") || fallback || "";
}
function sikbGuidOf(value) {
    const match = /(?:^|[^0-9a-f])(?:#?[_-]?)([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?![0-9a-f])/i.exec(String(value || ""));
    return match ? match[1].toLowerCase() : "";
}
function cachedSikbSourceGuids(context, object) {
    const cache = context.sourceGuidCache ||
        (context.sourceGuidCache = new WeakMap());
    let guids = cache.get(object);
    if(guids === undefined) {
        const seen = new Set();
        guids = [];
        cachedIdentifiedObjects(context, object).forEach(identified => {
            cachedIdKeysOf(context, identified).forEach(key => {
                const guid = sikbGuidOf(key);
                if(guid && !seen.has(guid)) {
                    seen.add(guid);
                    guids.push(guid);
                }
            });
        });
        cache.set(object, guids);
    }
    return guids;
}
function sikbAnalysisSourceTargets(context, analysis) {
    const cache = context.analysisSourceTargetsCache ||
        (context.analysisSourceTargetsCache = new WeakMap());
    let targets = cache.get(analysis);
    if(targets === undefined) {
        targets = [];
        const pairsCache = context.sampleBoreholePairsCache ||
            (context.sampleBoreholePairsCache = new WeakMap());
        featureOfInterestTargetsOf(analysis, context.objectIndex).forEach(target => {
            SikbProfiles.sampleProfileTargets(target, context).forEach(value => targets.push(value));
            let pairs = pairsCache.get(target);
            if(pairs === undefined) {
                pairs = resolveSampleBoreholes(target, context.sampleIndex || context.objectIndex,
                    context.boreholeIndex || context.objectIndex);
                pairsCache.set(target, pairs);
            }
            pairs.forEach(pair => targets.push(pair.sample, pair.borehole));
        });
        targets = uniqueObjects(targets);
        cache.set(analysis, targets);
    }
    return targets;
}
function ensureSikbProfileGuids(context, profile) {
    if(profile.guids !== undefined) return profile.guids;
    const targets = uniqueObjects([profile.borehole].concat((profile.intervals || []).map(interval => interval.target)));
    const related = context && !context.legacy;
    const characteristics = related ? uniqueObjects(targets.flatMap(target =>
        resolveCharacteristicTargets(target, context.objectIndex, context))) : [];
    let analyses = [];
    if(related) {
        ensureAnalysesByTargetIndex(context);
        analyses = context.analysesByTargetKey ?
            collectByReferenceKeys(context, context.analysesByTargetKey, targets) : [];
    }
    const analysisTargets = related ? uniqueObjects(analyses.flatMap(analysis =>
        sikbAnalysisSourceTargets(context, analysis))) : [];
    profile.guids = [];
    profile.guidPriorities = Object.create(null);
    const seenGuids = new Set();
    [
        { objects: targets, priority: 4 },
        { objects: characteristics, priority: 3 },
        { objects: analyses, priority: 2 },
        { objects: analysisTargets, priority: 1 }
    ].forEach(group => group.objects.forEach(object => {
        cachedSikbSourceGuids(context, object).forEach(guid => {
            if(!seenGuids.has(guid)) {
                seenGuids.add(guid);
                profile.guids.push(guid);
            }
            profile.guidPriorities[guid] = Math.max(profile.guidPriorities[guid] || 0, group.priority);
        });
    }));
    return profile.guids;
}
function assignSikbProfileSourceGuids(profiles, context) {
    const claims = Object.create(null);
    profiles.forEach(profile => ensureSikbProfileGuids(context, profile).forEach(guid => {
        const priority = profile.guidPriorities && profile.guidPriorities[guid] || 1;
        const claim = claims[guid];
        if(!claim || priority > claim.priority) {
            claims[guid] = { profile: profile, priority: priority, ambiguous: false };
        } else if(priority === claim.priority && claim.profile !== profile) {
            claim.ambiguous = true;
        }
    }));
    profiles.forEach(profile => {
        profile.sourceGuids = ensureSikbProfileGuids(context, profile).filter(guid =>
            claims[guid].profile === profile && !claims[guid].ambiguous);
    });
}
function resolveSampleBoreholes(sample, sampleIndex, boreholeIndex, seen, depth) {
    const pairs = [];
    seen = seen || [];
    depth = depth || 0;
    const sampleKey = objectKeyOf(sample);
    if (!sample || depth > 12 || seen.indexOf(sampleKey) !== -1) return pairs;
    seen = seen.concat([sampleKey]);

    relationEntriesOf(sample).forEach(relation => {
        if (isBoreholeRelation(relation)) {
            resolveRelationTargets(sample, boreholeIndex, rel => rel === relation).forEach(borehole => pairs.push({
                sample: sample,
                borehole: borehole
            }));
            return;
        }
        if (isReverseSampleRelation(relation)) return;
        resolveRelationTargets(sample, sampleIndex, rel => rel === relation).forEach(relatedSample => {
            resolveSampleBoreholes(relatedSample, sampleIndex, boreholeIndex, seen, depth + 1).forEach(pair => pairs.push(pair));
        });
    });

    return pairs;
}
/* Legacy SIKB 9/10 geometry helpers for map actions */
function numberAttr(obj, names) {
    const value = names.map(name => obj && obj[name]).filter(value => value !== undefined && value !== null)[0];
    return value !== undefined ? parseCoordinateNumber(value) : NaN;
}
function parseCoordinateNumber(value) {
    if (value === undefined || value === null) return NaN;
    const text = typeof value === "object" ? textOf(value) : value;
    const match = String(text).replace(",", ".").match(/-?\d+(?:\.\d+)?/);
    return match ? parseFloat(match[0]) : NaN;
}
function coordinateFromPairValue(value) {
    if (value instanceof Array && value.length >= 2) {
        const coordinate = [parseCoordinateNumber(value[0]), parseCoordinateNumber(value[1])];
        return coordinate.every(isFinite) ? coordinate : null;
    }
    const text = textOf(value) || (value !== undefined && value !== null && typeof value !== "object" ? "" + value : "");
    const numbers = String(text).match(/-?\d+(?:[.,]\d+)?/g);
    if (numbers && numbers.length >= 2) {
        const coordinate = numbers.slice(0, 2).map(number => parseFloat(number.replace(",", ".")));
        return coordinate.every(isFinite) ? coordinate : null;
    }
    return null;
}
function coordinateFromXY(obj) {
    const pair = coordinateFromPairValue(obj);
    if (pair) return pair;
    const point = obj && (obj.point || obj.Point);
    if (point && point !== obj) {
        const coordinate = coordinateFromXY(point);
        if (coordinate) return coordinate;
    }
    const coordinate = [
    numberAttr(obj, ["@_xcoord", "@xcoord", "xcoord", "x", "@_x", "@x"]), numberAttr(obj, ["@_ycoord", "@ycoord", "ycoord", "y", "@_y", "@y"])];
    return coordinate.every(isFinite) ? coordinate : null;
}
function legacyPolygonGeometryFrom(obj) {
    const polygons = Array.as(js.get("geoobject.polygon", obj)).map(polygon => {
        const rings = Array.as(js.get("part", polygon)).map(part => {
            const coordinates = Array.as(js.get("point", part)).map(point => coordinateFromXY(point.point || point)).filter(Boolean);
            return coordinates.length ? closeRing(coordinates) : null;
        }).filter(Boolean);
        return rings.length ? rings : null;
    }).filter(Boolean);

    if (polygons.length > 1) {
        return new ol.geom.MultiPolygon(polygons);
    }
    return polygons.length ? new ol.geom.Polygon(polygons[0]) : null;
}
function legacyPointGeometryFrom(obj) {
    const coordinate = coordinateFromXY(obj && (obj.point || obj.Point || obj));
    return coordinate ? new ol.geom.Point(coordinate) : null;
}
function legacyObjectsAt(obj, names) {
    return names.reduce((values, name) => values.concat(Array.as(js.get(name, obj))), []);
}
function pushLegacyObject(values, obj) {
    obj && values.indexOf(obj) === -1 && values.push(obj);
    return obj;
}
function collectLegacySikbObjects(xml) {
    const objects = {
        Locatie: [],
        Onderzoek: [],
        Meetpunt: [],
        Analysemonster: []
    };
    const bodeminformatie = js.get("bodeminformatie", xml) || xml;
    const collectMeetpunten = onderzoek => {
        legacyObjectsAt(onderzoek, ["meetpunt", "Meetpunt", "Meetpunten"]).forEach(meetpunt => pushLegacyObject(objects.Meetpunt, meetpunt));
        legacyObjectsAt(onderzoek, ["analysemonster", "Analysemonster", "Analysemonsters"]).forEach(analysemonster => pushLegacyObject(objects.Analysemonster, analysemonster));
    };
    const collectOnderzoeken = locatie => {
        legacyObjectsAt(locatie, ["onderzoek", "Onderzoek", "Onderzoeken"]).forEach(onderzoek => {
            pushLegacyObject(objects.Onderzoek, onderzoek);
            collectMeetpunten(onderzoek);
        });
    };

    legacyObjectsAt(bodeminformatie, ["locatie", "Locatie", "Locaties"]).forEach(locatie => {
        pushLegacyObject(objects.Locatie, locatie);
        collectOnderzoeken(locatie);
    });
    legacyObjectsAt(bodeminformatie, ["onderzoek", "Onderzoek", "Onderzoeken"]).forEach(onderzoek => {
        pushLegacyObject(objects.Onderzoek, onderzoek);
        collectMeetpunten(onderzoek);
    });
    legacyObjectsAt(bodeminformatie, ["meetpunt", "Meetpunt", "Meetpunten"]).forEach(meetpunt => pushLegacyObject(objects.Meetpunt, meetpunt));
    legacyObjectsAt(bodeminformatie, ["analysemonster", "Analysemonster", "Analysemonsters"]).forEach(analysemonster => pushLegacyObject(objects.Analysemonster, analysemonster));
    return objects;
}
function legacyObjectGeometry(type, obj) {
    return type === "Meetpunt" ? legacyPointGeometryFrom(obj) : legacyPolygonGeometryFrom(obj);
}
function legacyAttribute(obj, name) {
    return obj && (obj["@_" + name] !== undefined ? obj["@_" + name] : (obj["@" + name] !== undefined ? obj["@" + name] : obj[name]));
}
function legacySikbVersionOf(xml) {
    return SikbProfiles.legacySikbVersionOf(xml);
}
const SikbStyles = {
    Borehole: new ol.style.Style({
        image: new ol.style.Circle({
            radius: 6,
            fill: new ol.style.Fill({
                color: "rgba(56, 121, 217, 0.85)"
            }),
            stroke: new ol.style.Stroke({
                color: "white",
                width: 2
            })
        })
    }),
    Project: new ol.style.Style({
        fill: new ol.style.Fill({
            color: "rgba(255, 204, 51, 0.25)"
        }),
        stroke: new ol.style.Stroke({
            color: "#ff9900",
            width: 2
        }),
        image: new ol.style.Circle({
            radius: 7,
            fill: new ol.style.Fill({
                color: "#ff9900"
            }),
            stroke: new ol.style.Stroke({
                color: "white",
                width: 2
            })
        })
    }),
    SoilLocation: new ol.style.Style({
        fill: new ol.style.Fill({
            color: "rgba(137, 84, 43, 0.25)"
        }),
        stroke: new ol.style.Stroke({
            color: "#8a542b",
            width: 2
        }),
        image: new ol.style.Circle({
            radius: 7,
            fill: new ol.style.Fill({
                color: "#8a542b"
            }),
            stroke: new ol.style.Stroke({
                color: "white",
                width: 2
            })
        })
    }),
    ContaminationInformation: new ol.style.Style({
        fill: new ol.style.Fill({
            color: "rgba(220, 38, 38, 0.22)"
        }),
        stroke: new ol.style.Stroke({
            color: "#dc2626",
            width: 2
        }),
        image: new ol.style.Circle({
            radius: 7,
            fill: new ol.style.Fill({
                color: "#dc2626"
            }),
            stroke: new ol.style.Stroke({
                color: "white",
                width: 2
            })
        })
    }),
    Remediation: new ol.style.Style({
        fill: new ol.style.Fill({
            color: "rgba(34, 139, 76, 0.22)"
        }),
        stroke: new ol.style.Stroke({
            color: "#228b4c",
            width: 2
        }),
        image: new ol.style.Circle({
            radius: 7,
            fill: new ol.style.Fill({
                color: "#228b4c"
            }),
            stroke: new ol.style.Stroke({
                color: "white",
                width: 2
            })
        })
    }),
    Sample: new ol.style.Style({
        image: new ol.style.Circle({
            radius: 6,
            fill: new ol.style.Fill({
                color: "rgba(183, 82, 168, 0.88)"
            }),
            stroke: new ol.style.Stroke({
                color: "white",
                width: 2
            })
        })
    })
};

function createVectorLayer(name, features, style) {
    const source = new ol.source.Vector({
        features: features
    });
    const layer = ol.create(["ol:layer.Vector", {
        name: name,
        source: source,
        style: style
    }]);
    return {
        name: name,
        features: features,
        source: source,
        layer: layer
    };
}
/* Borehole profile preview helpers */
function depthValueFor(obj, keys) {
    return keys.map(key => js.get(key, obj)).filter(value => value !== undefined && value !== null && (typeof value === "object" || textOf(value) !== ""))[0];
}
function parseDepthCm(value) {
    return SikbCommon.parseDepthCm(value);
}
function formatDepthCm(value) {
    if (value === undefined || value === null || !isFinite(value)) return "";
    return value % 1 === 0 ? js.sf("%d cm", value) : js.sf("%s cm", value.toFixed(1));
}
function upperDepthOf(obj) {
    return SikbCommon.upperDepthOf(obj);
}
function lowerDepthOf(obj) {
    return SikbCommon.lowerDepthOf(obj);
}
function depthOf(obj) {
    return SikbCommon.depthOf(obj);
}
function labelFromValue(value) {
    const text = textOf(value) || normalizedReference(value);
    return String(text || "").replace(new RegExp("^.*[:/#]([^:/#]+)$", "g"), "$1");
}
function rawLabelOf(obj, keys) {
    return labelFromValue(depthValueFor(obj, keys));
}
function guessedSikbEntityTypeOf(obj) {
    if (!obj || typeof obj !== "object") return "";
    const guessed = guessSikbEntity(obj);
    return SIKB_GUESSED_ENTITY_ALIASES[guessed] || guessed || "";
}
function objectTypeOf(obj, fallback) {
    const name = obj && Object.keys(obj).filter(key => /:(?:Layer|Finishing|Filter|Sample|Borehole|Trench|Characteristic|Analysis)$/.test(key))[0];
    if (name) return name.split(":").pop();
    const guessed = guessedSikbEntityTypeOf(obj);
    if (guessed) return guessed;
    if (obj && (js.get("immetingen:indicator", obj) || js.get("indicator", obj))) return "Characteristic";
    if (obj && (js.get("imsikb0101:finishingType", obj) || js.get("finishingType", obj))) return "Finishing";
    if (obj && (js.get("imsikb0101:filtertubeMaterial", obj) || js.get("filtertubeMaterial", obj) || js.get("imsikb0101:filtertubeDiameter", obj) || js.get("filtertubeDiameter", obj))) return "Filter";
    if (obj && (js.get("imsikb0101:layerType", obj) || js.get("layerType", obj))) return "Layer";
    return fallback;
}
function materialLabelOf(obj) {
    return labelFromValue(
    js.get("spec:materialClass", obj) || js.get("immetingen:materialClass", obj) || js.get("imsikb0101:materialClass", obj) || js.get("immetingen:soilType", obj) || js.get("imsikb0101:soilType", obj) || js.get("soilType", obj) || js.get("lithology", obj) || js.get("grondsoort", obj));
}
function characteristicIndicatorValueOf(characteristic) {
    return js.get("immetingen:indicator", characteristic) || js.get("indicator", characteristic);
}
function characteristicResultValueOf(characteristic) {
    return js.get("om:result.immetingen:ClassifiedResult.immetingen:classifiedResult", characteristic) || js.get("om:result.immetingen:ClassifiedResult.classifiedResult", characteristic) || js.get("om:result.immetingen:classifiedResult", characteristic) || js.get("om:result.classifiedResult", characteristic) || js.get("om:result.immetingen:MeasureResult.immetingen:numericValue", characteristic) || js.get("om:result.immetingen:MeasureResult.numericValue", characteristic) || js.get("om:result.immetingen:numericValue", characteristic) || js.get("om:result.numericValue", characteristic) || js.get("om:result.immetingen:TextResult.immetingen:textValue", characteristic) || js.get("om:result.immetingen:TextResult.textValue", characteristic) || js.get("om:result.textValue", characteristic);
}
function characteristicResultLabelOf(characteristic) {
    return labelFromValue(characteristicResultValueOf(characteristic));
}
function shortUrnLabelOf(value) {
    const text = String(value || "");
    const tail = text.replace(new RegExp("^.*[:/#]([^:/#]+)$", "g"), "$1");
    return tail && tail !== text ? "urn:" + tail : text;
}
function displayLabelOfValue(value) {
    const name = value && js.nameOf instanceof Function && js.nameOf(value);
    if (name && name !== "[object Object]") {
        return String(name);
    }
    const text = textOf(value);
    const ref = normalizedReference(value);
    const shortRef = shortUrnLabelOf(ref);
    if (text && shortRef && text.indexOf(shortRef) === -1) {
        return js.sf("%s (%s)", text, shortRef);
    }
    return text || shortRef || "";
}
function numericUrnPartOfValue(value) {
    const text = [
    normalizedReference(value), textOf(value), displayLabelOfValue(value)].filter(Boolean).join(" ");
    const matches = String(text).match(/(?:urn:|id:|[:/#])(\d+)(?=[)\s:/#]|$)/ig) || [];
    const match = matches.length && matches[matches.length - 1].match(/(\d+)/);
    return match ? parseInt(match[1], 10) : null;
}
function characteristicResultDisplayInfoOf(characteristic) {
    const result = characteristicResultValueOf(characteristic);
    const indicator = characteristicIndicatorValueOf(characteristic);
    const indicatorLabel = displayLabelOfValue(xlinkResolvedTargetsOf(indicator)[0] || indicator);
    const resultValue = xlinkResolvedTargetsOf(result)[0] || result;
    const resultLabel = displayLabelOfValue(resultValue);
    return {
        indicator: indicatorLabel,
        result: resultLabel,
        resultUrn: numericUrnPartOfValue(resultValue),
        label: [indicatorLabel, resultLabel].filter(Boolean).join(": ")
    };
}
function characteristicResultDisplayLabelOf(characteristic) {
    return characteristicResultDisplayInfoOf(characteristic).label;
}
function compareCharacteristicResultDisplayInfo(left, right) {
    return compareNaturalProfileCodes(left.indicator, right.indicator) || ((left.resultUrn === null ? Number.MAX_SAFE_INTEGER : left.resultUrn) - (right.resultUrn === null ? Number.MAX_SAFE_INTEGER : right.resultUrn)) || compareNaturalProfileCodes(left.result, right.result);
}
function characteristicLabelOf(characteristic) {
    const indicator = labelFromValue(characteristicIndicatorValueOf(characteristic));
    const result = characteristicResultLabelOf(characteristic);
    const remarks = textOf(js.get("immetingen:remarks", characteristic) || js.get("remarks", characteristic));
    return [indicator, result || remarks].filter(Boolean).join(": ");
}
function relatedObservationEntriesOf(obj) {
    return (Array.as(js.get("sam:relatedObservation", obj)) || []).concat(Array.as(js.get("relatedObservation", obj)) || []);
}
function relatedObservationLabelOf(relatedObservation) {
    const label = relatedObservation && js.nameOf(relatedObservation);
    return label && label !== "[object Object]" ? String(label) : "";
}
function objectMatchesReferenceInContext(context, obj, value) {
    if (value === obj) return true;
    const keys = cachedIdKeysOf(context, obj);
    const ref = normalizedReference(value);
    if (ref && (keys.indexOf(ref) !== -1 || keys.indexOf("#" + ref) !== -1)) return true;
    return value && typeof value === "object" && cachedIdKeysOf(context, value).some(key => keys.indexOf(key) !== -1);
}
function referenceKeysForValue(context, value) {
    return SikbProfiles.referenceKeysForValue(context, value);
}
function collectByReferenceKeys(context, map, values) {
    return SikbProfiles.collectByReferenceKeys(context, map, values);
}
function resolveCharacteristicTargets(obj, objectIndex, context) {
    return SikbProfiles.resolveCharacteristicTargets(obj, objectIndex, context);
}
function soilPatternScopeFor(preview) {
    const code = preview && preview.hashCode instanceof Function ? preview.hashCode() : Date.now();
    return String(code).replace(/[^A-Za-z0-9_-]/g, "-");
}
function renderSoilPatternDefs(profileIndex) {
    return SikbProfileRendering.renderSoilPatternDefs(profileIndex);
}
function sikbProfileRenderingOptions(context) {
    return {
        coordinateLabelOf: coordinateLabelOf,
        factLabels: {
            Laag: sikbLocale("-profile-layer.label"),
            Filter: sikbLocale("-profile-filter.label"),
            Afwerking: sikbLocale("-profile-finishing.label"),
            Monster: sikbLocale("-profile-sample.label")
        },
        featureNameOf: featureNameOf,
        formatDepthCm: formatDepthCm,
        inspectObjectFor: sikbPreviewInspectObjectFor,
        profileDataAttrs: (profile, index) => profileDataAttrs(profile, index, context),
        profileFocusLabel: sikbLocale("-profile-focus.label"),
        profileSourceGuids: profile => profile.sourceGuids ||
            (context && context.deferGuids ? [] : ensureSikbProfileGuids(context, profile))
    };
}
function sikbProfileHoverStyle() {
    return SikbProfileRendering.sikbProfileHoverStyle();
}
function renderBoreholeProfileHoverPreview(profile, index, patternScope) {
    return SikbProfileRendering.renderBoreholeProfileHoverPreview(profile, index, patternScope, sikbProfileRenderingOptions());
}
function intervalFillFor(interval, profileIndex) {
    return SikbProfileRendering.intervalFillFor(interval, profileIndex);
}
function compactDepthLabel(value) {
    return SikbProfileRendering.compactDepthLabel(value);
}
function wrapSvgText(value, charsPerLine, maxLines) {
    return SikbProfileRendering.wrapSvgText(value, charsPerLine, maxLines);
}
function reportProfileDescriptionFor(interval) {
    return SikbProfileRendering.reportProfileDescriptionFor(interval);
}
function registerSikbPreviewInstance(registry, instance, meta) {
    if (!registry || !instance) return "";
    const key = "sikb-" + registry.count++;
    registry.items[key] = {
        instance: instance,
        meta: meta || {}
    };
    return key;
}
function sikbInstanceAttrs(registry, instance, label, meta) {
    const key = registerSikbPreviewInstance(registry, instance, meta);
    return key ? js.sf(" data-sikb-ref='%H' role='button' tabindex='0' aria-label='Open %H'", key, label || "SIKB object") : "";
}
function collectLegacySikbPreview(result) {
    return SikbProfiles.collectLegacySikbPreview(result);
}
function collectSikbSharedObjects(xml) {
    return SikbProfiles.collectSikbSharedObjects(xml);
}
function createSikbObjectContext(result) {
    return SikbProfiles.createSikbObjectContext(result);
}
function sikbTimingConsole() {
    return typeof window !== "undefined" && window.console ? window.console : null;
}
function sikbTimingMs(value) {
    return Math.max(0, Math.round(Number(value) || 0));
}
function sikbProfileNow() {
    return typeof performance !== "undefined" && performance.now instanceof Function ?
        performance.now() : Date.now();
}
function logSikbProfileTiming(label, timing) {
    const console = sikbTimingConsole();
    if(console && console.info instanceof Function) {
        console.info("[Document.sikb profiles] " + label, timing);
    }
}
function logSikbTimingEvent(label, step) {
    const console = sikbTimingConsole();
    if (console && console.info instanceof Function) {
        console.info("[Document.sikb timing - " + sikbTimingMs(step.end) + "ms] " + label + ":" + step.name, step);
    }
}
function printSikbTiming(component, label, timing) {
    const app = component && component.app instanceof Function && component.app();
    if (app && app.print instanceof Function) {
        app.print("Document.sikb timing: " + label, timing);
    }
    const console = sikbTimingConsole();
    if (console && console.info instanceof Function) {
        console.info("[Document.sikb timing - " + sikbTimingMs(timing && timing.total) + "ms] " + label, timing);
    }
}
function ensureAnalysesByTargetIndex(context) {
    return SikbProfiles.ensureAnalysesByTargetIndex(context);
}
function createSikbPreviewContext(result) {
    return SikbProfiles.createSikbPreviewContext(result);
}
function collectBoreholeProfileIntervals(borehole, xml, objectIndex, context) {
    return SikbProfiles.collectBoreholeProfileIntervals(borehole, xml, objectIndex, context);
}
function coordinateLabelOf(borehole) {
    const legacyCoordinate = coordinateFromXY(borehole && (borehole.point || borehole));
    if (legacyCoordinate) {
        return js.sf("%s %s", legacyCoordinate[0].toFixed(2), legacyCoordinate[1].toFixed(2));
    }
    const geometry = geometryOf(borehole);
    const coordinates = geometry && coordinatePairsFromText(
    js.get("gml:Point.gml:pos", geometry) || js.get("gml:pos", geometry) || js.get("gml:coordinates", geometry) || geometry);
    const coordinate = coordinates && coordinates[0];
    return coordinate ? js.sf("%s %s", coordinate[0].toFixed(2), coordinate[1].toFixed(2)) : "";
}
function renderBoreholeProfileSvg(profile, index, patternScope, registry) {
    return SikbProfileRendering.renderBoreholeProfileSvg(profile, index, patternScope, registry, sikbProfileRenderingOptions());
}
function profileCountsOf(profile) {
    return SikbProfileRendering.profileCountsOf(profile);
}
function profileTypeLabelOf(profile) {
    return SikbProfileRendering.profileTypeLabelOf(profile);
}
function profileIntervalTextOf(profile, kind) {
    return profile.intervals.filter(interval => interval.kind === kind).map(interval => [
    interval.label, interval.material, formatDepthCm(interval.upper), formatDepthCm(interval.lower), interval.details && interval.details.join(" ")].filter(Boolean).join(" ")).join(" ");
}
function isSikb91PreviewContext(context) {
    const version = context && context.xml && SikbProfiles.legacySikbVersionOf(context.xml);
    return !!(context && context.legacy && String(version || "").trim() === "9.1.0");
}
function sikb91LayerAttributeOf(obj, name) {
    if (!obj) return undefined;
    if (obj["@_" + name] !== undefined) return obj["@_" + name];
    if (obj["@" + name] !== undefined) return obj["@" + name];
    return obj[name];
}
function sikb91LayerPropertyTargets(layer, spec) {
    if (!spec.child) return [layer];
    const value = layer && (layer[spec.child] !== undefined ? layer[spec.child] : layer[spec.child.charAt(0).toUpperCase() + spec.child.substring(1)]);
    return Array.isArray(value) ? value : (value ? [value] : []);
}
function sikb91LayerPropertyInfo(value, spec) {
    const rawValue = sikb91LayerAttributeOf(value, spec.attribute);
    const raw = textOf(rawValue) || (rawValue !== undefined && rawValue !== null && typeof rawValue !== "object" ? String(rawValue) : "");
    if (!raw) return null;
    const lookup = Sikb91Lookups[spec.lookup] || {};
    const item = lookup[raw] || lookup[parseInt(raw, 10)] || {};
    const label = String(item.omschrijving || item.waarde || raw);
    const result = String(item.waarde || item.omschrijving || raw);
    return {
        indicator: spec.indicator,
        label: label,
        result: result,
        text: [spec.indicator, label, result, item.bm, raw].filter(Boolean).join(" ")
    };
}
function sikb91LayerPropertyInfos(layer) {
    return SIKB91_LAYER_PROPERTY_SPECS.reduce((infos, spec) => infos.concat(sikb91LayerPropertyTargets(layer, spec).map(value => sikb91LayerPropertyInfo(value, spec)).filter(Boolean)), []);
}
function sikb91ProfileLayerPropertyTextOf(profile, context) {
    if (!isSikb91PreviewContext(context)) return "";
    return (profile.intervals || []).filter(interval => interval.kind === "Laag").reduce((parts, interval) => parts.concat(sikb91LayerPropertyInfos(interval.target).map(info => info.text)), []).join(" ");
}
function profileIntervalRangesOf(profile, kind) {
    return profile.intervals.filter(interval => interval.kind === kind).map(interval => js.sf("%s:%s", isFinite(interval.upper) ? interval.upper : "", isFinite(interval.lower) ? interval.lower : "")).join(" ");
}
function sikbObjectFilterTextOf(obj) {
    if (!obj || typeof obj !== "object") return textOf(obj) || normalizedReference(obj);
    return [
    js.nameOf(obj), featureNameOf(obj, ""), Object.keys(obj).map(key => {
        const value = obj[key];
        return typeof value === "object" ? (textOf(value) || normalizedReference(value)) : textOf(value);
    }).filter(Boolean).join(" ")].filter(Boolean).join(" ");
}
function cachedSikbObjectFilterTextOf(context, obj) {
    if (!obj || typeof obj !== "object" || !context || !context.objectFilterTextCache) {
        return sikbObjectFilterTextOf(obj);
    }
    let text = context.objectFilterTextCache.get(obj);
    if (text === undefined) {
        text = sikbObjectFilterTextOf(obj);
        context.objectFilterTextCache.set(obj, text);
    }
    return text;
}
function uniqueObjects(values) {
    const seen = new Set();
    return values.filter(value => {
        if(!value || seen.has(value)) return false;
        seen.add(value);
        return true;
    });
}
function profileCharacteristicTextOf(context, borehole, intervals) {
    if (!context) return "";
    const targets = uniqueObjects([borehole].concat(intervals.map(interval => interval.target)));
    const characteristics = uniqueObjects(targets.reduce((acc, target) => acc.concat(resolveCharacteristicTargets(target, context.objectIndex, context)), []));
    return characteristics.map(characteristic => [
    characteristicResultDisplayLabelOf(characteristic), characteristicLabelOf(characteristic), cachedSikbObjectFilterTextOf(context, characteristic)].filter(Boolean).join(" ")).join(" ");
}
function profileAnalysisTextOf(context, borehole, intervals) {
    if (!context || !context.objects) return "";
    const targets = uniqueObjects([borehole].concat(intervals.map(interval => interval.target)));
    ensureAnalysesByTargetIndex(context);
    const analyses = context.analysesByTargetKey ? collectByReferenceKeys(context, context.analysesByTargetKey, targets) : context.objects.analyses.filter(analysis => featureOfInterestTargetsOf(analysis, context.objectIndex).some(value => targets.some(target => objectMatchesReferenceInContext(context, target, value))));
    return analyses.map(analysis => cachedSikbObjectFilterTextOf(context, analysis)).join(" ");
}
function ensureProfileCharacteristicText(context, profile) {
    if (profile.characteristicText === undefined) {
        profile.characteristicText = profileCharacteristicTextOf(context, profile.borehole, profile.intervals);
    }
    return profile.characteristicText || "";
}
function ensureProfileAnalysisText(context, profile) {
    if (profile.analysisText === undefined) {
        profile.analysisText = profileAnalysisTextOf(context, profile.borehole, profile.intervals);
    }
    return profile.analysisText || "";
}
function characteristicNeedsGradation(context, characteristic) {
    const text = [
    characteristicLabelOf(characteristic), cachedSikbObjectFilterTextOf(context, characteristic)].join(" ");
    return /BodemlaagBijzonderheid|Bodemlaag bijzonder/i.test(text) && !/gradatie/i.test(text);
}
function profileDiagnosticsOf(context, borehole, intervals) {
    const samples = intervals.filter(interval => interval.kind === "Monster").map(interval => interval.target);
    const characteristics = context ? uniqueObjects([borehole].concat(intervals.map(interval => interval.target)).reduce((acc, target) => acc.concat(resolveCharacteristicTargets(target, context.objectIndex, context)), [])) : [];
    return {
        sampleWithoutRelated: samples.some(sample => !relationEntriesOf(sample).length),
        boreholeWithoutCoordinates: !openLayersGeometryFrom(borehole),
        characteristicWithoutGradation: characteristics.some(characteristic => characteristicNeedsGradation(context, characteristic))
    };
}
function ensureProfileDiagnostics(context, profile) {
    if (profile.diagnostics === undefined) {
        profile.diagnostics = profileDiagnosticsOf(context, profile.borehole, profile.intervals);
    }
    return profile.diagnostics || {};
}
function sikbProfileFilterData(profile, index, context, source) {
    const textFilter = source ? sikbFilterStateValue(source, "text") : "";
    const layerFilter = source ? sikbFilterStateValue(source, "layer") : "";
    const filterFilter = source ? sikbFilterStateValue(source, "filter") : "";
    const sampleFilter = source ? sikbFilterStateValue(source, "sample") : "";
    const finishingFilter = source ? sikbFilterStateValue(source, "finishing") : "";
    const characteristicFilter = source ? sikbFilterStateValue(source, "characteristic") : "";
    const analysisFilter = source ? sikbFilterStateValue(source, "analysis") : "";
    const diagnosticsFilter = source ? sikbSelectedDiagnostics(source) : [];
    const needsAllFields = !source;
    const needsLayerText = needsAllFields || !!(textFilter || layerFilter);
    const needsFilterText = needsAllFields || !!(textFilter || filterFilter);
    const needsSampleText = needsAllFields || !!(textFilter || sampleFilter);
    const needsFinishingText = needsAllFields || !!(textFilter || finishingFilter);
    const needsCharacteristicText = !!(textFilter || layerFilter || characteristicFilter || diagnosticsFilter.indexOf("characteristicWithoutGradation") !== -1);
    const needsAnalysisText = !!(textFilter || analysisFilter);
    const needsDiagnostics = diagnosticsFilter.length > 0;
    const characteristicText = needsCharacteristicText ? ensureProfileCharacteristicText(context, profile) : (profile.characteristicText || "");
    const analysisText = needsAnalysisText ? ensureProfileAnalysisText(context, profile) : (profile.analysisText || "");
    const diagnostics = needsDiagnostics ? ensureProfileDiagnostics(context, profile) : (profile.diagnostics || {});
    const layerText = needsLayerText ? [
    profileIntervalTextOf(profile, "Laag"), characteristicText, sikb91ProfileLayerPropertyTextOf(profile, context)].filter(Boolean).join(" ") : "";
    const filterText = needsFilterText ? profileIntervalTextOf(profile, "Filter") : "";
    const sampleText = needsSampleText ? profileIntervalTextOf(profile, "Monster") : "";
    const finishingText = needsFinishingText ? profileIntervalTextOf(profile, "Afwerking") : "";
    const text = needsAllFields || textFilter ? [
    profile.name, profileTypeLabelOf(profile), formatDepthCm(profile.depth), profile.startTime, profile.endTime, layerText, filterText, sampleText, finishingText, analysisText].filter(Boolean).join(" ").toLowerCase() : "";
    return {
        index: index,
        name: profile.name || "",
        type: profileTypeLabelOf(profile),
        depth: isFinite(profile.depth) ? profile.depth : "",
        start: profile.startTime || "",
        end: profile.endTime || "",
        text: text,
        layer: layerText.toLowerCase(),
        layerRanges: needsLayerText ? profileIntervalRangesOf(profile, "Laag") : "",
        filter: filterText.toLowerCase(),
        filterRanges: needsFilterText ? profileIntervalRangesOf(profile, "Filter") : "",
        sample: sampleText.toLowerCase(),
        sampleRanges: needsSampleText ? profileIntervalRangesOf(profile, "Monster") : "",
        finishing: finishingText.toLowerCase(),
        characteristic: String(characteristicText || "").toLowerCase(),
        analysis: String(analysisText || "").toLowerCase(),
        diagSampleWithoutRelated: diagnostics && diagnostics.sampleWithoutRelated ? "1" : "0",
        diagBoreholeWithoutCoordinates: diagnostics && diagnostics.boreholeWithoutCoordinates ? "1" : "0",
        diagCharacteristicWithoutGradation: diagnostics && diagnostics.characteristicWithoutGradation ? "1" : "0"
    };
}
function profileDataAttrs(profile, index, context) {
    const data = sikbProfileFilterData(profile, index);
    const guids = context && context.deferGuids && !profile.sourceGuids ? [] :
        (profile.sourceGuids || ensureSikbProfileGuids(context, profile));
    return [
    js.sf("data-index='%d'", data.index), js.sf("data-name='%H'", data.name), js.sf("data-type='%H'", data.type), js.sf("data-depth='%s'", data.depth), js.sf("data-start='%H'", data.start), js.sf("data-end='%H'", data.end), js.sf("data-text='%H'", data.text), js.sf("data-layer='%H'", data.layer), js.sf("data-layer-ranges='%H'", data.layerRanges), js.sf("data-filter='%H'", data.filter), js.sf("data-filter-ranges='%H'", data.filterRanges), js.sf("data-sample='%H'", data.sample), js.sf("data-sample-ranges='%H'", data.sampleRanges), js.sf("data-finishing='%H'", data.finishing), js.sf("data-characteristic='%H'", data.characteristic), js.sf("data-analysis='%H'", data.analysis), js.sf("data-sikb-guids='%H'", guids.join(" ")), "data-source-focus-target='profile'", js.sf("data-diag-sample-without-related='%s'", data.diagSampleWithoutRelated), js.sf("data-diag-borehole-without-coordinates='%s'", data.diagBoreholeWithoutCoordinates), js.sf("data-diag-characteristic-without-gradation='%s'", data.diagCharacteristicWithoutGradation)].join(" ");
}
function sikbProfilePlaceholderHeight(profile) {
    const depth = Math.max(10, Math.ceil((profile.depth || 0) / 10) * 10);
    const chartHeight = Math.min(620, Math.max(220, depth * 1.8));
    return chartHeight + 224;
}
function renderSikbProfileSourceBookmarks(profiles, context, entries) {
    entries = entries || profiles.map((profile, index) => ({ profile: profile, index: index }));
    return entries.map(entry => {
        const guids = (entry.profile.sourceGuids || (context && context.deferGuids ? [] :
            ensureSikbProfileGuids(context, entry.profile))).join(" ");
        const counts = entry.filteredOut ? null : SikbProfiles.profileCollectionCounts(entry.profile, context);
        const summary = counts && [
            js.sf("%H %d", sikbLocale("-profile-layer.label"), counts.Laag),
            js.sf("%H %d", sikbLocale("-profile-filter.label"), counts.Filter),
            js.sf("%H %d", sikbLocale("-profile-finishing.label"), counts.Afwerking),
            js.sf("%H %d", sikbLocale("-profile-sample.label"), counts.Monster)
        ].join(" · ");
        return entry.filteredOut ? js.sf(
            "<span class='sikb-profile-bookmark filtered-out' hidden data-sikb-profile-placeholder='%d' data-source-id='%H' data-source-focus-target='profile'></span>",
            entry.index, guids) : js.sf(
            "<div class='sikb-profile-placeholder' style='aspect-ratio:640/%d' data-sikb-profile-placeholder='%d' data-source-id='%H' data-source-focus-target='profile'><div class='sikb-profile-placeholder-title'>%H</div><div class='sikb-profile-placeholder-summary'>%s</div></div>",
            sikbProfilePlaceholderHeight(entry.profile), entry.index, guids, entry.profile.name, summary);
    }).join("");
}
function renderSikbPreviewFilterControls(profiles, stats) {
    const types = profiles.map(profileTypeLabelOf).filter((type, index, all) => type && all.indexOf(type) === index).sort(compareNaturalProfileCodes);
    const typeControls = types.map((type, index) => js.sf("<label><input type='checkbox' data-sikb-profile-type value='%H' checked> %H</label>", type, type)).join("");
    return profiles.length ? ["<details class='sikb-preview-filters' data-sikb-preview-filters>", "<summary><span>Filteren en sorteren</span><span class='sikb-filter-count' data-sikb-filter-count></span></summary>", "<div class='sikb-preview-filter-body'>", renderSikbPreviewStats(stats), "<div class='sikb-filter-row'>", "<label class='wide'><span>Boring</span><input data-sikb-filter='name' type='search' placeholder='A01 A05'></label>", "<label class='wide'><span>Zoeken</span><input data-sikb-filter='text' type='search' placeholder='laag, monster, analyse, kenmerk'></label>", "<label><span>Sorteer</span><select data-sikb-filter='sort'><option value='name'>Naam</option><option value='depth'>Diepte</option><option value='original'>Origineel</option></select></label>", "<button type='button' data-sikb-filter-reset>Reset</button>", "</div>", "<div class='sikb-filter-row compact'>", "<label><span>Diepte</span><input data-sikb-filter='depth-min' type='number' inputmode='decimal' placeholder='van cm'></label>", "<label><span>&nbsp;</span><input data-sikb-filter='depth-max' type='number' inputmode='decimal' placeholder='tot cm'></label>", "<label><span>Datum</span><input data-sikb-filter='date-min' type='date'></label>", "<label><span>&nbsp;</span><input data-sikb-filter='date-max' type='date'></label>", js.sf("<fieldset><legend>Type</legend>%s</fieldset>", typeControls), "<fieldset><legend>Diagnose</legend>", "<label><input type='checkbox' data-sikb-diagnostic='sampleWithoutRelated'> Samples zonder relatedSamplingFeature</label>", "<label><input type='checkbox' data-sikb-diagnostic='boreholeWithoutCoordinates'> Boringen zonder coordinaten</label>", "<label><input type='checkbox' data-sikb-diagnostic='characteristicWithoutGradation'> Bijzonderheden zonder gradatie</label>", "</fieldset>", "</div>", "<div class='sikb-filter-row compact'>", "<label class='wide'><span>Lagen</span><input data-sikb-filter='layer' type='search' placeholder='Hoofdkleur geel, Grondsoort Zs1'></label>", "<label class='wide'><span>Filters</span><input data-sikb-filter='filter' type='search' placeholder='materiaal, traject, diameter'></label>", "</div>", "<div class='sikb-filter-row compact'>", "<label class='wide'><span>Monsters</span><input data-sikb-filter='sample' type='search' placeholder='veldmonster, analysemonster, diepte'></label>", "<label class='wide'><span>Afwerking</span><input data-sikb-filter='finishing' type='search' placeholder='materiaal, traject'></label>", "</div>", "<div class='sikb-filter-row compact'>", "<label class='wide'><span>Kenmerken</span><input data-sikb-filter='characteristic' type='search' placeholder='Hoofdkleur, Grondsoort, olie'></label>", "<label class='wide'><span>Analyses</span><input data-sikb-filter='analysis' type='search' placeholder='parameter, resultaat, monster'></label>", "</div>", "</div>", "</details>"].join("") : "";
}
function renderBoreholeProfileCard(profile, index, registry, patternScope, context) {
    return SikbProfileRendering.renderBoreholeProfileCard(profile, index, registry, patternScope, sikbProfileRenderingOptions(context));
}
function renderSikbProfileLegend(descriptionNorm, profiles) {
    const total = profiles.length;
    const title = js.sf(sikbLocale("-profile-count.rendered"), 0, total);
    return SikbProfileRendering.renderProfileLegend(descriptionNorm, profiles).replace(/<\/div>$/,
        js.sf("<span class='sikb-legend-profile-count' data-sikb-profile-count title='%H' aria-label='%H'>0/%d</span></div>",
            title, title, total));
}
function normalizeSikbExportFileName(value, fallback) {
    const name = String(value || fallback || "data").trim().replace(/[\\\/:*?"<>|]+/g, "_").replace(/\s+/g, "_").replace(/^_+|_+$/g, "");
    return name || fallback || "data";
}
function stripSikbXmlNamespacePrefix(value) {
    return String(value || "").replace(/(^|@_)([A-Za-z_][A-Za-z0-9_.-]*):(?=[A-Za-z_][A-Za-z0-9_.-]*)/g, "$1");
}
function sikbExportTableName(name, table) {
    return stripSikbXmlNamespacePrefix(table.key || name);
}
const SIKB_GEOJSON_COLLECTION_NAMES = {
    Addresses: "Address",
    Analyses: "Analysis",
    Boreholes: "Borehole",
    Characteristics: "Characteristic",
    Dossiers: "Dossier",
    Filters: "Filter",
    Finishings: "Finishing",
    Layers: "Layer",
    Projects: "Project",
    Remediations: "Remediation",
    Samples: "Sample",
    SoilLocations: "SoilLocation",
    TestingConclusions: "TestingConclusion",
    Trenches: "Trench"
};
function sikbTechnicalGeojsonCollectionName(value) {
    const name = stripSikbXmlNamespacePrefix(value).trim().split(/[\s_-]+/).filter(Boolean).map(part => part.charAt(0).toUpperCase() + part.substring(1)).join("");
    return SIKB_GEOJSON_COLLECTION_NAMES[name] || name;
}
function mergeSikbGeojsonCollections(left, right) {
    if (left && right && left.type === "FeatureCollection" && right.type === "FeatureCollection") {
        const result = {};
        Object.keys(left).forEach(key => result[key] = left[key]);
        Object.keys(right).forEach(key => result[key] = right[key]);
        result.features = (left.features || []).concat(right.features || []);
        return result;
    }
    return right;
}
function normalizeSikbGeojsonExportRoot(geojson) {
    const result = {};
    Object.keys(geojson || {}).forEach(key => {
        const name = sikbTechnicalGeojsonCollectionName(key) || key;
        result[name] = result[name] ? mergeSikbGeojsonCollections(result[name], geojson[key]) : geojson[key];
    });
    return result;
}
function sikbGeojsonExportBlob(result) {
    return new Blob([
    JSON.stringify(normalizeSikbGeojsonExportRoot(SikbGeoJSON.toObject(result)), null, "\t")], {
        type: "application/geo+json;charset=utf-8"
    });
}
function sikbExportColumnMap(rows) {
    const keys = [];
    const used = {};
    const map = {};
    rows.forEach(row => {
        if (row && typeof row === "object" && !(row instanceof Date) && !(row instanceof Array)) {
            Object.keys(row).forEach(key => keys.indexOf(key) === -1 && keys.push(key));
        }
    });
    keys.forEach(key => {
        const base = stripSikbXmlNamespacePrefix(key) || key;
        let column = base;
        let index = 2;
        while (used[column]) {
            column = base + "_" + index++;
        }
        used[column] = true;
        map[key] = column;
    });
    return map;
}
function sikbExportRows(rows) {
    const map = sikbExportColumnMap(rows);
    return rows.map(row => {
        if (row && typeof row === "object" && !(row instanceof Date) && !(row instanceof Array)) {
            const result = {};
            Object.keys(row).forEach(key => result[map[key] || stripSikbXmlNamespacePrefix(key) || key] = row[key]);
            return result;
        }
        return row;
    });
}
function sikbExportBaseName(action) {
    const onderzoek = action.vars(["veldoffice/Onderzoek"]) || {};
    const root = action.up("Tabs<Document>:root") || action;
    const doc = root.vars(["document.instance"]) || {};
    const resource = action.vars(["resource"]) || {};
    const project = normalizeSikbExportFileName(onderzoek.projectcode || onderzoek.naam, "data");
    const source = normalizeSikbExportFileName(
    String(doc.naam || resource.name || resource.uri || doc.id || "document").split("/").pop(), "document");
    return project + "-" + source;
}
function downloadSikbExportBlob(action, blob, name) {
    const link = document.createElement("a");
    const href = URL.createObjectURL(blob);
    link.setAttribute("href", href);
    link.setAttribute("download", name);
    document.body.appendChild(link);
    return new Promise(resolve => {
        const trigger = () => {
            link.click();
            URL.revokeObjectURL(href);
            document.body.removeChild(link);
            resolve();
        };
        if (action.nextTick instanceof Function) {
            action.nextTick(trigger);
        } else {
            setTimeout(trigger, 0);
        }
    });
}
function destroySikbExportLoading(loading) {
    if (loading && loading.destroy instanceof Function) {
        loading.destroy();
    } else if (loading && loading.hide instanceof Function) {
        loading.hide();
    }
}
function afterSikbExportLoadingRendered(loading, work) {
    return new Promise((resolve, reject) => {
        const run = () => Promise.resolve().then(work).then(resolve, reject);
        const schedule = () => setTimeout(run, 200);
        if (loading && loading.update instanceof Function) {
            loading.update(schedule);
        } else {
            schedule();
        }
    });
}
function withSikbExportLoading(work) {
    return B.i("Loading").then(loading => afterSikbExportLoadingRendered(loading, work).
    finally(() => destroySikbExportLoading(loading)));
}
function requireSikbAsync(name) {
    return new Promise((resolve, reject) => req([name], resolve, reject));
}
function loadSikbSpreadsheetLibrary() {
    if (window.require && window.require.config instanceof Function) {
        window.require.config({
            paths: {
                "xlsx": "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min"
            },
            shim: {
                "xlsx": {
                    exports: "XLSX"
                }
            }
        });
    }
    return requireSikbAsync("xlsx").then(xlsx => xlsx || window.XLSX);
}
function bknNow() {
    return window.performance && window.performance.now instanceof Function ? window.performance.now() : Date.now();
}
function bknCreateTimer() {
    const start = bknNow();
    const entries = [];
    const timer = {
        measure(label, work) {
            const mark = bknNow();
            try {
                return work();
            } finally {
                entries.push({
                    label: label,
                    ms: Math.round((bknNow() - mark) * 10) / 10
                });
            }
        },
        mark(label) {
            entries.push({
                label: label,
                ms: Math.round((bknNow() - start) * 10) / 10
            });
        },
        log() {
            const total = Math.round((bknNow() - start) * 10) / 10;
            if (window.console && console.info instanceof Function) {
                console.info("SIKB BKN export timings", entries.concat([{
                    label: "total",
                    ms: total
                }]));
            }
        }
    };
    return timer;
}
function bknWorkbookRows(result, action, timer, testingDocs) {
    return SikbBknTemplate.createRows(result, {
        timer: timer,
        testingDocs: testingDocs,
        compareNaturalCodes: compareNaturalProfileCodes,
        isAnalysisSample: isAnalysisSample,
        testingConclusionLabel: testingConclusionLabel,
        analysisParameterLabel: analysisParameterLabel,
        resolveGmlId: action ? sikbLinkGmlIdResolverForAction(action) : null,
        warn: e => {
            if (typeof console !== "undefined" && console.warn) {
                console.warn("[Document.sikb] BKN export", e);
            }
        }
    });
}
async function bknTestingDocuments(action) {
    const source = action.up("vcl/ui/Node-closeable");
    const resource = action.vars(["resource"]) || {};
    const inputs = isBotovaInputResource(resource, documentNameFor(action)) ? [source] : sikbTestingInputNodes(source);
    const latest = new Map();
    inputs.forEach(input => {
        reconcileBotovaTestingRuns(input);
        (botovaTestingRuns.get(input) || []).forEach(run => {
            const file = run.files.filter(item => botovaFileKind(item) === "result").slice(-1)[0];
            if(run.status === "result" && file) latest.set(String(run.toets).replace(/^T/i, "").toUpperCase(), { file, code: run.toets });
        });
    });
    return Promise.all(Array.from(latest.values()).map(async entry => {
        const file = entry.file;
        const node = file.text ? null : await file.node;
        const resource = node && node.vars && node.vars(["resource"]) || node && node.resource || {};
        let text = file.text || resource.text || node && node.text;
        if(!text && file.uri) text = await content(await req("devtools/Resources").get(file.uri));
        if(!text) throw new Error(js.sf(sikbLocale("-bkn-result-unavailable"), file.uri || entry.code));
        return { uri: file.uri, code: entry.code, result: BotovaStreamResult.collect(text).xml };
    }));
}
function sikbBknTemplateVersion(variant) {
    return variant === "boskalis" ? "v202610" :
        variant === "v202612" ? "v202612" : "v202606";
}
function exportSikbBknTemplateExcel(action, variant) {
    return withSikbExportLoading(() => {
        const timer = bknCreateTimer();
        const root = action.up("Tabs<Document>:root") || action;
        const result = root.vars(["parser-document-result"]);
        if (!result) {
            action.app().alert("Geen SIKB-document gevonden om te exporteren.");
            return null;
        }
        return Promise.all([loadSikbSpreadsheetLibrary(), bknTestingDocuments(action)]).then(async ([XLSX, testingDocs]) => {
            timer.mark("loadSikbSpreadsheetLibrary");
            if (!XLSX || !XLSX.utils || !(XLSX.write instanceof Function)) {
                throw new Error("SheetJS module xlsx is niet beschikbaar");
            }
            const workbook = XLSX.utils.book_new();
            const baseRows = bknWorkbookRows(result, action, timer, testingDocs);
            const rowsBySheet = variant === "boskalis" ? SikbBknTemplate.createBoskalisRows(baseRows) :
                variant === "v202612" ? SikbBknTemplate.createV202612Rows(baseRows) : baseRows;
            const sheets = variant === "boskalis" ? SikbBknTemplate.boskalisSheets :
                variant === "v202612" ? SikbBknTemplate.v202612Sheets : BKN_TEMPLATE_SHEETS;
            sheets.forEach(def => {
                const headers = def.columns;
                const rows = rowsBySheet[def.name] || [];
                const aoa = headers.length ? [headers].concat(rows.map(row => headers.map(column => row[column] === undefined || row[column] === null ? "" : row[column]))) : [];
                const sheet = timer.measure("aoa_to_sheet " + def.name + " (" + rows.length + ")", () => XLSX.utils.aoa_to_sheet(aoa));
                if (def.widths) {
                    sheet["!cols"] = def.widths.map(width => ({ width }));
                } else if (headers.length) {
                    sheet["!cols"] = headers.map(header => ({
                        wch: Math.max(10, Math.min(32, String(header).length + 2))
                    }));
                }
                XLSX.utils.book_append_sheet(workbook, sheet, def.name.substring(0, 31));
            });
            let array = timer.measure("XLSX.write", () => XLSX.write(workbook, {
                bookType: "xlsx",
                type: "array"
            }));
            if (variant === "v202612") {
                array = await SikbBknTemplate.formatV202612Workbook(array, rowsBySheet, XLSX.utils.encode_col);
                timer.mark("formatV202612Workbook");
            }
            timer.log();
            return downloadSikbExportBlob(action, new Blob([array], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            }), sikbExportBaseName(action) + "-BKN_template-" + sikbBknTemplateVersion(variant) + ".xlsx").then(() => workbook);
        }).
        catch(e => {
            timer.log();
            action.app().alert((e && e.message) || String(e));
            return null;
        });
    });
}
function exportSikbGeoJSON(action) {
    return withSikbExportLoading(() => {
        const root = action.up("Tabs<Document>:root") || action;
        const result = root.vars(["parser-document-result"]);
        if (!result) {
            action.app().alert("Geen SIKB-document gevonden om te exporteren.");
            return null;
        }
        return downloadSikbExportBlob(action, sikbGeojsonExportBlob(result), sikbExportBaseName(action) + ".geojson");
    });
}
function sikbProfileSvgViewBox(svg) {
    const match = String(svg || "").match(/viewBox=['"]0 0 ([0-9.]+) ([0-9.]+)['"]/);
    return {
        width: match ? parseFloat(match[1]) : 640,
        height: match ? parseFloat(match[2]) : 780
    };
}
function sikbProfileSvgExportStyle() {
    return SikbProfileRendering.sikbProfileSvgExportStyle();
}
function sikbExportPreviewTitle(action, count) {
    const onderzoek = action.vars(["veldoffice/Onderzoek"]) || {};
    const name = onderzoek.projectcode || onderzoek.naam || "SIKB-profielen";
    return {
        title: name,
        subtitle: count === 1 ? "1 gefilterd profiel" : js.sf("%d gefilterde profielen", count)
    };
}
function syncSikbPreviewSvgExportAction(component) {
    const action = component && component.ud && component.ud("#export-data-svg");
    const button = component && component.ud && component.ud("#export-data-svg-button");
    const tab = component && component.ud && component.ud("#tab-preview");
    const preview = component && component.ud && component.ud("#preview");
    const node = preview && preview.getNode && preview.getNode();
    const tabVisible = !! tab &&
        !(tab.isVisible instanceof Function && !tab.isVisible()) &&
        !(tab.get instanceof Function && tab.get("visible") === false);
    const visible = tabVisible && !! (node && node.querySelector &&
        node.querySelector("svg:not(.svg-inline--fa):not([data-icon])"));
    action && action.setVisible(visible);
    button && button.setVisible(visible);
}
function sikbFilteredPreviewEntries(preview) {
    const renderState = preview && preview.vars("sikb.preview.render-state");
    if (!renderState) return [];
    if (sikbPreviewUseVclFilters(preview)) {
        updateSikbPreviewFilterStateFromVcl(preview);
    }
    applySikbPreviewFilters(preview);
    return (renderState.matches || []).slice();
}
function renderSikbFilteredProfilesSvg(action, entries, renderState) {
    const gap = 24;
    const padding = 28;
    const headerHeight = 54;
    const columns = entries.length > 1 ? 2 : 1;
    const profileWidth = 640;
    const patternScope = normalizeSikbExportFileName((renderState.patternScope || "sikb") + "-export", "sikb-export");
    const registry = {
        count: 0,
        items: {}
    };
    const rendered = entries.map(entry => {
        const svg = renderBoreholeProfileSvg(entry.profile, entry.index, patternScope, registry);
        return {
            svg: svg,
            box: sikbProfileSvgViewBox(svg)
        };
    });
    const rowHeights = [];
    rendered.forEach((item, index) => {
        const row = Math.floor(index / columns);
        rowHeights[row] = Math.max(rowHeights[row] || 0, item.box.height);
    });
    const rowTops = [];
    rowHeights.reduce((y, height, index) => {
        rowTops[index] = y;
        return y + height + gap;
    },
    padding + headerHeight);
    const width = padding * 2 + columns * profileWidth + (columns - 1) * gap;
    const height = padding + headerHeight + rowHeights.reduce((sum, value) => sum + value, 0) + Math.max(0, rowHeights.length - 1) * gap + padding;
    const title = sikbExportPreviewTitle(action, entries.length);
    const profiles = rendered.map((item, index) => {
        const row = Math.floor(index / columns);
        const column = index % columns;
        const x = padding + column * (profileWidth + gap);
        const y = rowTops[row];
        const svg = item.svg.replace(/^<svg\b/, js.sf("<svg x='%s' y='%s' width='%s' height='%s'", x, y, item.box.width, item.box.height));
        return [
        js.sf("<rect class='sikb-export-card' x='%s' y='%s' width='%s' height='%s'/>", x, y, item.box.width, item.box.height), svg].join("");
    }).join("");
    return ["<?xml version='1.0' encoding='UTF-8'?>", js.sf("<svg xmlns='http://www.w3.org/2000/svg' class='sikb-preview-export' width='%s' height='%s' viewBox='0 0 %s %s'>", width, height, width, height), "<defs>", renderSoilPatternDefs(patternScope), "</defs>", "<style><![CDATA[", sikbProfileSvgExportStyle(), "]]></style>", js.sf("<rect x='0' y='0' width='%s' height='%s' fill='white'/>", width, height), js.sf("<text x='%s' y='28' class='sikb-export-heading'>%H</text>", padding, title.title), js.sf("<text x='%s' y='46' class='sikb-export-subheading'>%H</text>", padding, title.subtitle), profiles, "</svg>"].join("");
}
function exportSikbPreviewSvg(action) {
    return withSikbExportLoading(() => {
        const preview = action.ud("#preview");
        if (!preview) {
            action.app().alert("Geen Weergave-tab gevonden om te exporteren.");
            return null;
        }
        let renderState = preview.vars("sikb.preview.render-state");
        if (!renderState) {
            const root = action.up("Tabs<Document>:root") || action;
            renderSikbPreview(action, root.vars(["parser-document-result"]) || {});
            renderState = preview.vars("sikb.preview.render-state");
        }
        if(renderState && renderState.progressive) {
            renderState.profiles.forEach(profile =>
                SikbProfiles.hydrateBoreholeProfile(profile, renderState.context));
        }
        const entries = sikbFilteredPreviewEntries(preview);
        if (!renderState || !entries.length) {
            action.app().alert("Geen gefilterde profielen gevonden om te exporteren.");
            return null;
        }
        const svg = renderSikbFilteredProfilesSvg(action, entries, renderState);
        return downloadSikbExportBlob(action, new Blob([svg], {
            type: "image/svg+xml;charset=utf-8"
        }), sikbExportBaseName(action) + "-profielen.svg").then(() => entries.length);
    });
}
function conclusionSortLabel(conclusion) {
    return [
    testingConclusionDescription(conclusion), BotovaTesting.toetsingLabelOfConclusion(conclusion, "")].filter(Boolean).join(" ");
}
function testingConclusionDescription(conclusion) {
    const toetsoordeel = BotovaTesting.toetsoordeelOfConclusion(conclusion);
    return toetsoordeel && (toetsoordeel.Omschrijving || toetsoordeel.Afkorting) || BotovaRendering.toetsoordeelDescription(conclusion);
}
function isInformativeTestingConclusion(conclusion) {
    return BotovaTesting.isInformativeTestingConclusion(conclusion);
}
function testingConclusionLabels(conclusions, getter) {
    return conclusions.map(getter).filter(Boolean).filter((value, index, all) => all.indexOf(value) === index);
}
function testingConclusionLabel(conclusion) {
    const label = BotovaRendering.testingLabel(conclusion);
    return label && !/TNaN/.test(label) ? label : BotovaTesting.toetsingLabelOfConclusion(conclusion, "");
}
function testingConclusionDate(conclusion) {
    return BotovaRendering.testingDate(conclusion);
}
function testingConclusionMessageDescription(conclusion) {
    const melding = BotovaTesting.toetsmeldingOfConclusion(conclusion);
    return melding && (melding.Omschrijving || js.nameOf(melding)) || BotovaRendering.testingMessageDescription(conclusion);
}
function analysisParameterLabel(analysis) {
    const component = js.get("component", analysis);
    if (component) {
        return component.naam || js.nameOf(component) || component.xid || "";
    }
    const physicalProperty = js.get("immetingen:physicalProperty.immetingen:PhysicalProperty", analysis) || js.get("immetingen:physicalProperty", analysis) || js.get("physicalProperty", analysis);
    return [
    displayLabelOfValue(js.get("immetingen:quantity", physicalProperty) || js.get("quantity", physicalProperty)), displayLabelOfValue(js.get("immetingen:parameter", physicalProperty) || js.get("parameter", physicalProperty))].filter(Boolean).join(" / ");
}
function analysisValueLabel(analysis) {
    return BotovaRendering.calculatedAnalysisValue(analysis) || [
    displayLabelOfValue(js.get("meetwaarde", analysis)), displayLabelOfValue(js.get("eenheid", analysis))].filter(Boolean).join(" ");
}
function sampleTestingBadgeItems(conclusions) {
    const items = {};
    conclusions.forEach(conclusion => {
        const toetsoordeel = BotovaTesting.toetsoordeelOfConclusion(conclusion);
        const label = toetsoordeel && (toetsoordeel.Omschrijving || toetsoordeel.Afkorting) || testingConclusionDescription(conclusion) || "Toetsoordeel";
        const zero = !isInformativeTestingConclusion(conclusion);
        const key = (zero ? "zero:" : "info:") + ((toetsoordeel && toetsoordeel.ID) || label);
        const item = items[key] || (items[key] = {
            label: label,
            toetsoordeel: toetsoordeel,
            zero: zero,
            count: 0
        });
        item.count++;
    });
    const orderOf = item => {
        const value = parseFloat(item.toetsoordeel && item.toetsoordeel.Volgorde);
        return isFinite(value) ? value : Infinity;
    };
    return Object.keys(items).map(key => items[key]).sort((left, right) => {
        const leftOrder = orderOf(left);
        const rightOrder = orderOf(right);
        return leftOrder !== rightOrder ? leftOrder - rightOrder :
            compareNaturalProfileCodes(left.label, right.label) ||
            ((left.toetsoordeel && left.toetsoordeel.ID || 0) - (right.toetsoordeel && right.toetsoordeel.ID || 0));
    }).map(item => ({
        label: item.label,
        className: item.zero ? "sample-testing-zero" : "",
        color: item.toetsoordeel && item.toetsoordeel.Kleur || "#64748b",
        abbreviation: item.toetsoordeel && (item.toetsoordeel.Afkorting || item.toetsoordeel.Omschrijving) || item.label || "Toetsoordeel",
        count: item.count
    }));
}
function collectSikbSampleTestingReport(result, context, action) {
    return SikbSampleReport.collectReport(result, context, {
        compareNaturalCodes: compareNaturalProfileCodes,
        isAnalysisSample: isAnalysisSample,
        warn: e => {
            if (typeof console !== "undefined" && console.warn) {
                console.warn("[Document.sikb] link testing observations failed", e);
            }
        }
    });
}
function sampleTestingFilterState(filterState) {
    return SikbSampleReport.filterState(filterState);
}
function renderSikbSampleTestingFilterControls(report, filterState) {
    return SikbSampleTestingRendering.renderFilterControls(sampleTestingFilterState(filterState));
}
function sampleTestingSourceRows(report) {
    return SikbSampleReport.sourceRows(report);
}
function sampleTestingRowsForFilter(report, filterState) {
    return SikbSampleReport.rowsForFilter(report, filterState);
}
function filterSikbSampleTestingReport(report, filterState) {
    return SikbSampleReport.filterReport(report, filterState, {
        compareNaturalCodes: compareNaturalProfileCodes
    });
}
function sampleTestingDepthRangeOf(sample) {
    let top = upperDepthOf(sample);
    let bottom = lowerDepthOf(sample);
    const depth = depthOf(sample);

    if (top === null && depth !== null) top = 0;
    if (bottom === null && depth !== null) bottom = depth;
    return top !== null && bottom !== null ? {
        top: top,
        bottom: bottom
    } : null;
}
function sampleTestingDepthLabelForRange(range) {
    return range ? js.sf("%s-%s", compactDepthLabel(range.top), compactDepthLabel(range.bottom)) : "";
}
function sampleTestingSourceSamplesForRow(row, context) {
    if(row && row.fieldwork && row.fieldwork.sample) {
        return [row.fieldwork.sample].concat(row.fieldwork.samples.filter(sample => sample !== row.fieldwork.sample));
    }
    const samples = [];
    const seen = {};
    const sampleIndex = context && context.sampleIndex || {};
    const visit = (sample, depth) => {
        const key = cachedObjectKeyOf(context, sample, featureNameOf(sample, ""));
        if (!sample || seen[key] || depth > 8) return;
        seen[key] = true;
        pushUnique(samples, sample);
        resolveRelationTargets(sample, sampleIndex, relation => !isBoreholeRelation(relation) && !isReverseSampleRelation(relation)).forEach(target => visit(target, depth + 1));
    };

    visit(row && row.sample, 0);
    return samples;
}
function sampleTestingBoreholesForRow(row, context) {
    if(row && row.fieldwork) return row.fieldwork.boreholes;
    const boreholes = [];
    const sampleIndex = context && context.sampleIndex || {};
    const boreholeIndex = context && context.boreholeIndex || {};

    sampleTestingSourceSamplesForRow(row, context).forEach(sample => {
        resolveSampleBoreholes(sample, sampleIndex, boreholeIndex).forEach(pair => pushUnique(boreholes, pair.borehole));
    });
    return boreholes;
}
function sampleTestingMeetpuntenLabelForRow(row, context) {
    return sampleTestingBoreholesForRow(row, context).map(borehole => featureNameOf(borehole, "Meetpunt")).filter(Boolean).filter((value, index, all) => all.indexOf(value) === index).join(", ");
}
function sampleTestingTrajectoryLabelForRow(row, context) {
    const samples = sampleTestingSourceSamplesForRow(row, context);
    const trajectories = row && row.fieldwork ? samples.concat(row.fieldwork.filters) : samples;
    return trajectories.map(sampleTestingDepthRangeOf).map(sampleTestingDepthLabelForRange).filter(Boolean).filter((value, index, all) => all.indexOf(value) === index).join(", ");
}
const sampleTestingVersionedLookups = new Map();
function sampleTestingLookupVersion(context) {
    const source = context && context.model && context.model.source;
    const version = context && SikbProfiles.sikbVersionOf(source || {}, context.xml);
    if(version === 13.5 || version === 14.8) return String(version);
    return version === 14.9 ? "current" : "";
}
function requestSampleTestingVersionedLookup(context, onReady) {
    const version = sampleTestingLookupVersion(context);
    if(!version || version === "current") return;
    const existing = sampleTestingVersionedLookups.get(version);
    if(existing && existing.tables) return;
    let pending = existing && existing.pending;
    if(!pending) {
        const paths = version === "13.5" ?
            ["json!sikb/13.5/immetingen/lookup/nl_NL", "json!sikb/13.5/imsikb0101/lookup/nl_NL"] :
            ["json!sikb/14.8/immetingen-all", "json!sikb/14.8/imsikb0101-all"];
        const state = {};
        sampleTestingVersionedLookups.set(version, state);
        pending = new Promise(resolve => require(paths, (immetingen, imsikb0101) => {
            state.tables = { immetingen, imsikb0101 };
            resolve(true);
        }, error => {
            if(sampleTestingVersionedLookups.get(version) === state) sampleTestingVersionedLookups.delete(version);
            console.warn("SIKB-monstersoortcodelijst kon niet worden geladen", error);
            resolve(false);
        }));
        state.pending = pending;
    }
    pending.then(loaded => { if(loaded) onReady(); });
}
function sampleTestingVersionedEntry(reference, tables) {
    const parts = reference.toLowerCase().split(":");
    const domain = parts[1], category = parts[2], id = parts[4];
    const other = domain === "immetingen" ? "imsikb0101" : "immetingen";
    for(const namespace of [domain, other]) {
        const source = tables[namespace] || {};
        const key = Object.keys(source).find(name => {
            const table = source[name];
            return name.replace(/^sikb\./i, "").replace(/_c$/i, "").toLowerCase() === category ||
                String(table && table["@_urnKey"] || "").toLowerCase() === category;
        });
        const table = source[key];
        const entries = Array.isArray(table) ? table : table && Object.values(table).find(Array.isArray);
        const entry = entries && entries.find(item => String(item.ID) === id);
        if(entry) return entry;
    }
    return null;
}
function sampleTestingMatrixValueOf(sample) {
    return depthValueFor(sample, ["spec:materialClass", "immetingen:materialClass",
        "imsikb0101:materialClass", "materialClass", "immetingen:soilType",
        "imsikb0101:soilType", "soilType", "lithology", "grondsoort"]);
}
function sampleTestingMatrixValueLabel(value, context) {
    const reference = normalizedReference(value);
    const text = textOf(value);
    // Resolve the complete reference: its namespace and codelist matter.
    const version = sampleTestingLookupVersion(context);
    const tables = version && sampleTestingVersionedLookups.get(version);
    const entry = /^urn:(?:immetingen|imsikb0101):[^:]+:id:[^:]+$/i.test(reference) ?
        version === "current" ? SikbLookup(reference) :
            tables && tables.tables && sampleTestingVersionedEntry(reference, tables.tables) : null;
    const description = entry && (entry.Omschrijving || entry.omschrijving || entry.Waarde || entry.waarde || entry.Code);
    if(description) return String(description);
    // Keep an unknown reference intact, including its namespace and codelist.
    return String(reference || text || "");
}
function sampleTestingMatrixLabelForRow(row, context) {
    return sampleTestingSourceSamplesForRow(row, context).map(sampleTestingMatrixValueOf)
        .map(value => sampleTestingMatrixValueLabel(value, context)).filter(Boolean)
        .filter((value, index, all) => all.indexOf(value) === index).join(", ");
}
function sampleTestingIntervalOverlapsRanges(interval, ranges) {
    return ranges.some(range => interval.upper < range.bottom && interval.lower > range.top);
}
function sampleTestingObservationLabelsForRow(row, context, references) {
    const samples = sampleTestingSourceSamplesForRow(row, context);
    const ranges = (row && row.fieldwork ? samples.concat(row.fieldwork.filters) : samples)
        .map(sampleTestingDepthRangeOf).filter(Boolean);
    const labels = [];
    const xml = context && context.xml;
    const objectIndex = context && context.objectIndex;

    if (!ranges.length || !xml) return "";
    sampleTestingBoreholesForRow(row, context).forEach(borehole => {
        const linked = row.fieldwork && row.fieldwork.samplesByBorehole.get(borehole);
        const boreholeRanges = linked ? linked.map(sampleTestingDepthRangeOf).filter(Boolean) : ranges;
        collectBoreholeProfileIntervals(borehole, xml, objectIndex, context)
            .filter(interval => interval.kind === "Laag" && sampleTestingIntervalOverlapsRanges(interval, boreholeRanges))
            .forEach(interval => {
                pushUnique(labels, reportProfileDescriptionFor(interval));
                if(!references || !interval.target) return;
                resolveCharacteristicTargets(interval.target, objectIndex, context).forEach(characteristic => {
                    [characteristicIndicatorValueOf(characteristic), characteristicResultValueOf(characteristic)]
                        .map(value => normalizedReference(value) || textOf(value))
                        .filter(value => /^urn:/i.test(value))
                        .forEach(value => references.add(value));
                });
            });
    });
    return labels.join(" | ");
}
function sampleTestingAnalysisPackageLabelForRow(row) {
    const groups = (row.paramGroups || []).map(group => group.name || group.key).filter(Boolean).filter((value, index, all) => all.indexOf(value) === index);
    return groups.join(", ");
}
function buildSikbSampleTestingViewModel(report, context, filterState) {
    filterState = sampleTestingFilterState(filterState);
    const filteredReport = filterSikbSampleTestingReport(report, filterState);
    const reportRows = filteredReport.rows;
    return {
        filterState: filterState,
        filteredReport: filteredReport,
        facts: [{
            label: "Analysemonsters",
            count: reportRows.length
        },
        {
            label: "Met toetsing",
            count: filteredReport.testedRows.length
        },
        {
            label: "Nulniveau",
            count: reportRows.length - filteredReport.testedRows.length
        },
        {
            label: "Analyses",
            count: reportRows.reduce((count, row) => count + row.analyses.length, 0)
        }],
        rows: reportRows.map((row, analysisIndex) => {
            const allConclusions = row.conclusions.slice().filter(conclusion => filterState.showZero || isInformativeTestingConclusion(conclusion)).sort((left, right) => compareNaturalProfileCodes(conclusionSortLabel(left), conclusionSortLabel(right)));
            const informativeConclusions = allConclusions.filter(isInformativeTestingConclusion);
            const conclusions = informativeConclusions.length ? informativeConclusions : allConclusions;
            return {
                row: row,
                sample: row.sample,
                name: row.name,
                zeroOnly: !informativeConclusions.length,
                testingLabels: testingConclusionLabels(conclusions, testingConclusionLabel),
                badges: sampleTestingBadgeItems(allConclusions),
                meetpunten: sampleTestingMeetpuntenLabelForRow(row, context),
                trajectory: sampleTestingTrajectoryLabelForRow(row, context),
                observations: sampleTestingObservationLabelsForRow(row, context),
                analysisPackage: sampleTestingAnalysisPackageLabelForRow(row),
                matrix: sampleTestingMatrixLabelForRow(row, context),
                dates: testingConclusionLabels(conclusions, testingConclusionDate),
                messages: testingConclusionLabels(conclusions, testingConclusionMessageDescription),
                analysisIndex: analysisIndex,
                analysisCount: (row.analyses || []).length
            };
        })
    };
}
function renderSikbSampleTestingReportResults(report, context, registry, filterState) {
    return SikbSampleTestingRendering.renderReportResults(
    buildSikbSampleTestingViewModel(report, context, filterState), {
        instanceAttrs: (instance, label, meta) => sikbInstanceAttrs(registry, instance, label, meta),
        lazyAnalyses: true
    });
}
function renderSikbSampleTestingReport(report, context, registry, filterState, botovaOverview) {
    filterState = sampleTestingFilterState(filterState);
    const hasConclusions = (context.objects.testingConclusions || []).length ||
        (report.allRows || report.rows).some(row => row.conclusions && row.conclusions.length);
    if(!hasConclusions) {
        const samples = context.objects.samples.length;
        const analyses = context.objects.analyses.length;
        const projectSummary = renderSikbProjectSummary(context, "Monsters en analyses",
            "SIKB-document met monsters en analyses, nog zonder toetsingsresultaten.", registry);
        return js.sf("<div class='sikb-profile-preview sikb-analysis-input-summary'>%s" +
            "<section class='sikb-analysis-input-overview'><h2>Monsters en analyses</h2>" +
            "<p>%d monsters · %d analyses</p>%s</section>%s</div>",
            projectSummary, samples, analyses,
            botovaOverview === undefined ? "<p>Dit document bevat nog geen toetsingsresultaten.</p>" : "",
            botovaOverview || "");
    }
    const projectSummary = renderSikbProjectSummary(context, "Analysemonster-toetsingen", "Geen meetpunten gevonden; rapportage op basis van Sample-objecten met specimenType urn:immetingen:MonsterType:id:10.", registry);
    return SikbSampleTestingRendering.renderReport({
        showZero: filterState.showZero,
        projectSummary: projectSummary,
        filterControls: renderSikbSampleTestingFilterControls(report, filterState),
        results: renderSikbSampleTestingReportResults(report, context, registry, filterState)
    });
}
function collectBoreholeProfiles(result, options) {
    return SikbProfiles.collectBoreholeProfiles(result, options);
}
function largeSikbProfilePreview(result, context) {
    const view = result && result.view;
    const collections = view && Object.keys(view).length ? view : context && context.objects || {};
    let objectCount = 0;
    return Object.keys(collections).some(key => {
        if(key === "identified") return false;
        const values = collections[key];
        if(!Array.isArray(values)) return false;
        objectCount += values.length;
        return (/(^|:)Borehole$|^boreholes$/.test(key) && values.length > 100) || objectCount > 5000;
    });
}
function collectSikbPreviewStats(context, profiles) {
    const objects = context && context.objects;
    const profileLabel = context && context.legacy ? "Meetpunten" : "Boringen";
    return [{
        label: profileLabel,
        count: profiles.length
    },
    {
        label: "Lagen",
        count: objects ? objects.layers.length : 0
    },
    {
        label: "Filters",
        count: objects ? objects.filters.length : 0
    },
    {
        label: "Afwerkingen",
        count: objects ? objects.finishings.length : 0
    },
    {
        label: "Monsters",
        count: objects ? objects.samples.length : 0
    },
    {
        label: "Watermonsters",
        count: objects && objects.waterSamples ? objects.waterSamples.length : 0
    },
    {
        label: "Kenmerken",
        count: objects ? objects.characteristics.length : 0
    },
    {
        label: "Analyses",
        count: objects ? objects.analyses.length : 0
    },
    {
        label: "Toetsingen",
        count: objects ? objects.testingConclusions.length : 0
    }].filter(item => item.count);
}
function renderSikbPreviewStats(stats) {
    return stats.length ? js.sf("<div class='sikb-preview-stats'>%s</div>", stats.map(item => js.sf("<button type='button' data-sikb-stat='%H'><b>%d</b>%H</button>", item.label, item.count, item.label)).join("")) : "";
}
function sikbFilterStateValue(source, name) {
    if (source && source._sikbFilterState) return source.values[name] || "";
    return sikbFilterStringValue(source, name);
}
function sikbFilterNumberValue(root, name) {
    const input = root.querySelector(js.sf("[data-sikb-filter='%H']", name));
    const value = input && input.value !== "" ? parseFloat(input.value) : null;
    return value !== null && isFinite(value) ? value : null;
}
function sikbFilterStateNumberValue(source, name) {
    if (source && source._sikbFilterState) {
        const value = source.values[name] !== "" ? parseFloat(source.values[name]) : null;
        return value !== null && isFinite(value) ? value : null;
    }
    return sikbFilterNumberValue(source, name);
}
function sikbFilterStringValue(root, name) {
    const input = root.querySelector(js.sf("[data-sikb-filter='%H']", name));
    return input ? input.value : "";
}
function sikbSelectedProfileTypes(source) {
    if (source && source._sikbFilterState) return source.types || [];
    return Array.prototype.slice.call(source.querySelectorAll("[data-sikb-profile-type]")).filter(input => input.checked).map(input => input.value);
}
function sikbSelectedDiagnostics(source) {
    if (source && source._sikbFilterState) return source.diagnostics || [];
    return Array.prototype.slice.call(source.querySelectorAll("[data-sikb-diagnostic]:checked")).map(input => input.dataset.sikbDiagnostic);
}
function sikbSelectedMeetpoints(source) {
    return source && source._sikbFilterState ? source.meetpoints || [] : [];
}
function sikbTypeCategoryMatches(type, categories) {
    if (!categories || !categories.length) return true;
    return categories.some(category => {
        const pattern = SIKB_VCL_TYPE_FILTERS[category];
        return pattern ? pattern.test(type || "") : !/grondboring|peilbuis|filter/i.test(type || "");
    });
}
function sikbDiagnosticFilterMatches(card, source) {
    return sikbSelectedDiagnostics(source).every(name => card.dataset["diag" + name[0].toUpperCase() + name.slice(1)] === "1");
}
function sikbProfileDataDiagnosticMatches(data, source) {
    return sikbSelectedDiagnostics(source).every(name => data["diag" + name[0].toUpperCase() + name.slice(1)] === "1");
}
function sikbProfileDataMatchesFilter(data, source) {
    const selectedTypes = sikbSelectedProfileTypes(source);
    const selectedMeetpoints = sikbSelectedMeetpoints(source);
    const depth = parseFloat(data.depth || "");
    const depthMin = sikbFilterStateNumberValue(source, "depth-min");
    const depthMax = sikbFilterStateNumberValue(source, "depth-max");
    const dateMin = sikbFilterStateValue(source, "date-min");
    const dateMax = sikbFilterStateValue(source, "date-max");
    const date = data.start || data.end || "";
    return sikbFilterTextMatches(data.name, sikbFilterStateValue(source, "name"), true) && sikbFilterTextMatches(data.text, sikbFilterStateValue(source, "text")) && sikbFilterTextMatches(data.layer, sikbFilterStateValue(source, "layer")) && sikbFilterTextMatches(data.filter, sikbFilterStateValue(source, "filter")) && sikbFilterTextMatches(data.sample, sikbFilterStateValue(source, "sample")) && sikbFilterTextMatches(data.finishing, sikbFilterStateValue(source, "finishing")) && sikbFilterTextMatches(data.characteristic, sikbFilterStateValue(source, "characteristic")) && sikbFilterTextMatches(data.analysis, sikbFilterStateValue(source, "analysis")) && (!selectedTypes.length || (source && source._sikbFilterState ? sikbTypeCategoryMatches(data.type, selectedTypes) : selectedTypes.indexOf(data.type) !== -1)) && (!selectedMeetpoints.length || selectedMeetpoints.indexOf(data.name) !== -1) && (depthMin === null || (isFinite(depth) && depth >= depthMin)) && (depthMax === null || (isFinite(depth) && depth <= depthMax)) && (!dateMin || (date && date >= dateMin)) && (!dateMax || (date && date <= dateMax)) && sikbProfileDataDiagnosticMatches(data, source);
}
function sikbFilteredProfileEntries(profiles, context, source) {
    const nameFilter = sikbFilterStateValue(source, "name");
    const selectedMeetpoints = new Set(sikbSelectedMeetpoints(source));
    return profiles.reduce((matches, profile, index) => {
        if(!sikbFilterTextMatches(profile.name, nameFilter, true) ||
            (selectedMeetpoints.size && !selectedMeetpoints.has(profile.name))) return matches;
        const data = sikbProfileFilterData(profile, index, context, source);
        if(sikbProfileDataMatchesFilter(data, source)) matches.push({ profile: profile, index: index, data: data });
        return matches;
    }, []);
}
function sikbProfileCardMatchesFilter(card, source) {
    const selectedTypes = sikbSelectedProfileTypes(source);
    const selectedMeetpoints = sikbSelectedMeetpoints(source);
    const depth = parseFloat(card.dataset.depth || "");
    const depthMin = sikbFilterStateNumberValue(source, "depth-min");
    const depthMax = sikbFilterStateNumberValue(source, "depth-max");
    const dateMin = sikbFilterStateValue(source, "date-min");
    const dateMax = sikbFilterStateValue(source, "date-max");
    const date = card.dataset.start || card.dataset.end || "";
    return sikbFilterTextMatches(card.dataset.name, sikbFilterStateValue(source, "name"), true) && sikbFilterTextMatches(card.dataset.text, sikbFilterStateValue(source, "text")) && sikbFilterTextMatches(card.dataset.layer, sikbFilterStateValue(source, "layer")) && sikbFilterTextMatches(card.dataset.filter, sikbFilterStateValue(source, "filter")) && sikbFilterTextMatches(card.dataset.sample, sikbFilterStateValue(source, "sample")) && sikbFilterTextMatches(card.dataset.finishing, sikbFilterStateValue(source, "finishing")) && sikbFilterTextMatches(card.dataset.characteristic, sikbFilterStateValue(source, "characteristic")) && sikbFilterTextMatches(card.dataset.analysis, sikbFilterStateValue(source, "analysis")) && (!selectedTypes.length || (source && source._sikbFilterState ? sikbTypeCategoryMatches(card.dataset.type, selectedTypes) : selectedTypes.indexOf(card.dataset.type) !== -1)) && (!selectedMeetpoints.length || selectedMeetpoints.indexOf(card.dataset.name) !== -1) && (depthMin === null || (isFinite(depth) && depth >= depthMin)) && (depthMax === null || (isFinite(depth) && depth <= depthMax)) && (!dateMin || (date && date >= dateMin)) && (!dateMax || (date && date <= dateMax)) && sikbDiagnosticFilterMatches(card, source);
}
function sikbProfileCardSortValue(card, mode) {
    if (mode === "depth") return parseFloat(card.dataset.depth || "") || 0;
    if (mode === "original") return parseInt(card.dataset.index || "0", 10) || 0;
    return card.dataset.name || "";
}
function sikbProfileEntrySortValue(entry, mode) {
    if (mode === "depth") return parseFloat(entry.data.depth || "") || 0;
    if (mode === "original") return entry.index || 0;
    return entry.data.name || "";
}
function sikbPreviewContentNodeOf(preview) {
    const state = preview && preview.vars("sikb.preview.render-state");
    const htmlNode = state && state.previewHtml && state.previewHtml.getNode && state.previewHtml.getNode();
    const previewHtml = preview && preview.vars("sikb.preview.html");
    const previewHtmlNode = previewHtml && previewHtml.getNode && previewHtml.getNode();
    return htmlNode || previewHtmlNode || (preview && preview.getNode && preview.getNode());
}
function sikbPreviewGridOf(preview) {
    const root = sikbPreviewContentNodeOf(preview);
    return root && root.querySelector(".sikb-profile-grid");
}
function sikbPreviewSentinelOf(preview) {
    const root = sikbPreviewContentNodeOf(preview);
    return root && root.querySelector("[data-sikb-profile-sentinel]");
}
function sikbProfileZoomWheelPixels(evt, viewport) {
    const multiplier = evt.deltaMode === 1 ? 16 : (evt.deltaMode === 2 ? viewport.clientHeight : 1);
    return {
        x: evt.deltaX * multiplier,
        y: evt.deltaY * multiplier
    };
}
function sikbProfileZoomClosest(target, selector) {
    return target && target.closest instanceof Function ? target.closest(selector) : null;
}
function sikbProfileVisibleInViewport(card, viewport) {
    if(!card || !viewport) return false;
    const item = card.getBoundingClientRect();
    const view = viewport.getBoundingClientRect();
    if(item.width <= 0 || item.height <= 0 || view.width <= 40 || view.height <= 40) return false;
    const left = view.left + 16;
    const right = view.right - 16;
    const top = view.top + 20;
    const bottom = view.bottom - 16;
    const overlapX = Math.max(0, Math.min(item.right, right) - Math.max(item.left, left));
    const overlapY = Math.max(0, Math.min(item.bottom, bottom) - Math.max(item.top, top));
    return overlapX >= Math.min(item.width, right - left) * 0.65 &&
        overlapY >= Math.min(item.height, bottom - top) * 0.65;
}
function attachSikbProfileZoom(preview) {
    const root = sikbPreviewContentNodeOf(preview);
    if (!root) return;
    const viewport = root.querySelector(".sikb-profile-zoom-viewport");
    const content = viewport && viewport.querySelector(".sikb-profile-zoom-content");
    if (!viewport || !content) return;
    const scrollProxy = viewport.querySelector(".sikb-profile-scroll-proxy");
    const scrollSpacer = scrollProxy && scrollProxy.querySelector(".sikb-profile-scroll-spacer");
    if (root._sikbProfileZoom && root._sikbProfileZoom.viewport === viewport) return;
    root._sikbProfileZoom && root._sikbProfileZoom.destroy && root._sikbProfileZoom.destroy();
    const state = {
        x: 0,
        y: 0,
        scale: 1,
        targetX: 0,
        targetY: 0,
        targetScale: 1,
        frame: null,
        rasterRefreshTimer: null,
        drag: null
    };
    let expectedProxyScrollTop = null;
    const dimensions = () => {
        const box = {
            viewportWidth: viewport.clientWidth || 1,
            viewportHeight: viewport.clientHeight || 1,
            contentWidth: content.scrollWidth || content.offsetWidth || viewport.clientWidth || 1,
            contentHeight: content.scrollHeight || content.offsetHeight || viewport.clientHeight || 1
        };
        state.contentHeight = box.contentHeight;
        return box;
    };
    const minScale = () => 0.1;
    const clampTargets = () => {
        const box = dimensions();
        state.targetScale = Math.max(minScale(), Math.min(5, state.targetScale));
        const width = box.contentWidth * state.targetScale;
        const height = box.contentHeight * state.targetScale;
        if (width <= box.viewportWidth) {
            state.targetX = (box.viewportWidth - width) / 2;
        } else {
            state.targetX = Math.max(box.viewportWidth - width, Math.min(0, state.targetX));
        }
        if (height <= box.viewportHeight) {
            state.targetY = (box.viewportHeight - height) / 2;
        } else {
            state.targetY = Math.max(box.viewportHeight - height, Math.min(0, state.targetY));
        }
    };
    const syncScrollProxy = () => {
        if (!scrollProxy || !scrollSpacer) return;
        const height = Math.max(scrollProxy.clientHeight,
            Math.ceil((state.contentHeight || content.scrollHeight) * state.scale));
        const spacerHeight = height + "px";
        if (scrollSpacer.style.height !== spacerHeight) scrollSpacer.style.height = spacerHeight;
        const top = Math.max(0, Math.min(height - scrollProxy.clientHeight, -state.y));
        if (Math.abs(scrollProxy.scrollTop - top) > 0.5) {
            expectedProxyScrollTop = top;
            scrollProxy.scrollTop = top;
        }
    };
    const paintNow = () => {
        const transform = "matrix(" + state.scale.toFixed(5) + ",0,0," + state.scale.toFixed(5) + "," + state.x.toFixed(2) + "," + state.y.toFixed(2) + ")";
        content.style.transform = transform;
        syncScrollProxy();
        scheduleSikbPreviewLoadMore(preview);
    };
    const animate = () => {
        state.frame = null;
        const ease = 0.28;
        state.x += (state.targetX - state.x) * ease;
        state.y += (state.targetY - state.y) * ease;
        state.scale += (state.targetScale - state.scale) * ease;
        const done = Math.abs(state.targetX - state.x) < 0.08 && Math.abs(state.targetY - state.y) < 0.08 && Math.abs(state.targetScale - state.scale) < 0.0008;
        if (done) {
            state.x = state.targetX;
            state.y = state.targetY;
            state.scale = state.targetScale;
        }
        paintNow();
        if (!done) {
            state.frame = window.requestAnimationFrame(animate);
        }
    };
    const schedulePaint = () => {
        clampTargets();
        if (typeof window !== "undefined" && window.requestAnimationFrame instanceof Function) {
            if (!state.frame) state.frame = window.requestAnimationFrame(animate);
        } else {
            state.x = state.targetX;
            state.y = state.targetY;
            state.scale = state.targetScale;
            paintNow();
        }
    };
    const refreshZoomRaster = () => {
        state.rasterRefreshTimer = null;
        if (!root._sikbProfileZoom || root._sikbProfileZoom.viewport !== viewport ||
            root.querySelector(".sikb-profile-zoom-viewport") !== viewport) return;
        if (state.frame) {
            state.rasterRefreshTimer = window.setTimeout(refreshZoomRaster, 16);
            return;
        }
        // Tear down the transform layer so the SVGs rasterize at the settled zoom scale.
        const transform = content.style.transform;
        content.style.willChange = "auto";
        content.style.transform = "none";
        content.offsetWidth;
        content.style.transform = transform;
    };
    const scheduleRasterRefresh = () => {
        content.style.willChange = "transform";
        if (state.rasterRefreshTimer !== null) window.clearTimeout(state.rasterRefreshTimer);
        state.rasterRefreshTimer = window.setTimeout(refreshZoomRaster, 450);
    };
    const zoomAt = (scale, x, y) => {
        const previous = state.targetScale;
        const next = Math.max(minScale(), Math.min(5, scale));
        const localX = (x - state.targetX) / previous;
        const localY = (y - state.targetY) / previous;
        state.targetScale = next;
        state.targetX = x - localX * next;
        state.targetY = y - localY * next;
        schedulePaint();
        if (next !== previous) scheduleRasterRefresh();
    };
    const panBy = (dx, dy) => {
        state.targetX -= dx;
        state.targetY -= dy;
        schedulePaint();
    };
    const reset = () => {
        const previous = state.targetScale;
        state.targetScale = 1;
        state.targetX = 0;
        state.targetY = 0;
        schedulePaint();
        if (previous !== state.targetScale) scheduleRasterRefresh();
    };
    const fitLayout = (columns, rows, direction) => {
        const grid = content.querySelector(".sikb-profile-grid");
        const items = grid && Array.prototype.filter.call(grid.children,
            item => !item.classList.contains("filtered-out")).slice(0, columns * rows);
        if (!items || !items.length || !viewport.clientWidth || !viewport.clientHeight) return false;
        const firstTop = items[0].offsetTop;
        const bottom = items.reduce((height, item) => Math.max(height, item.offsetTop + item.offsetHeight), firstTop);
        const visibleHeight = Math.max(1, bottom - firstTop);
        const scale = Math.max(minScale(), Math.min(5,
            direction === "vertical" ? (viewport.clientHeight - 32) / visibleHeight :
                (viewport.clientWidth - 32) / Math.max(grid.offsetWidth, 1)));
        const previous = state.targetScale;
        state.targetScale = scale;
        state.targetX = (viewport.clientWidth - grid.offsetWidth * scale) / 2 - grid.offsetLeft * scale;
        state.targetY = 16 - firstTop * scale;
        clampTargets();
        if (state.frame && typeof window !== "undefined" && window.cancelAnimationFrame instanceof Function) {
            window.cancelAnimationFrame(state.frame);
            state.frame = null;
        }
        state.scale = state.targetScale;
        state.x = state.targetX;
        state.y = state.targetY;
        paintNow();
        state.autoFit = true;
        if (previous !== scale) scheduleRasterRefresh();
        return true;
    };
    const focusProfile = (card, followSource, evt) => {
        if (!card || (!followSource && state.targetScale >= SIKB_PROFILE_CLICK_FOCUS_SCALE)) return false;
        if (!followSource) state.autoFit = false;
        if(followSource) {
            if(state.frame && typeof window !== "undefined" && window.cancelAnimationFrame instanceof Function) {
                window.cancelAnimationFrame(state.frame);
                state.frame = null;
            }
            viewport.scrollLeft = 0;
            viewport.scrollTop = 0;
        }
        const wasVisible = sikbProfileVisibleInViewport(card, viewport);
        const viewportRect = viewport.getBoundingClientRect();
        const contentRect = content.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const scale = state.scale || state.targetScale || 1;
        const box = dimensions();
        const visualScaleX = viewportRect.width / box.viewportWidth || 1;
        const visualScaleY = viewportRect.height / box.viewportHeight || 1;
        const localLeft = (cardRect.left - contentRect.left) / (scale * visualScaleX);
        const localTop = (cardRect.top - contentRect.top) / (scale * visualScaleY);
        const localWidth = cardRect.width / (scale * visualScaleX);
        const localHeight = cardRect.height / (scale * visualScaleY);
        let next = state.targetScale;
        if (!followSource) {
            const fitScale = Math.max(minScale(), Math.min(5,
                box.viewportWidth * SIKB_PROFILE_CLICK_FOCUS_WIDTH_RATIO / Math.max(localWidth, 1)));
            next = Math.max(next, fitScale);
        }
        const scaledWidth = localWidth * next;
        const scaledHeight = localHeight * next;
        const targetLeft = Math.max(16, (box.viewportWidth - scaledWidth) / 2);
        const targetTop = scaledHeight < box.viewportHeight ? Math.min(28, (box.viewportHeight - scaledHeight) / 2) : 28;

        evt && evt.preventDefault && evt.preventDefault();
        evt && evt.stopPropagation && evt.stopPropagation();
        const previousScale = state.targetScale;
        state.targetScale = next;
        state.targetX = targetLeft - localLeft * next;
        state.targetY = targetTop - localTop * next;
        if(followSource) {
            clampTargets();
            state.x = state.targetX;
            state.y = state.targetY;
            state.scale = state.targetScale;
            paintNow();
            const view = viewport.getBoundingClientRect();
            const item = card.getBoundingClientRect();
            const focusOffset = (start, end, frameStart, frameEnd, margin, visualScale) => {
                const insetStart = frameStart + margin * visualScale;
                const insetEnd = frameEnd - margin * visualScale;
                if(end - start > insetEnd - insetStart || start < insetStart) return insetStart - start;
                if(end > insetEnd) return insetEnd - end;
                return 0;
            };
            const dx = focusOffset(item.left, item.right, view.left, view.right, 16, visualScaleX);
            const dy = focusOffset(item.top, item.bottom, view.top, view.bottom, 20, visualScaleY);
            if(dx || dy) {
                state.targetX += dx / visualScaleX;
                state.targetY += dy / visualScaleY;
                clampTargets();
                state.x = state.targetX;
                state.y = state.targetY;
                paintNow();
            }
            root._sikbProfileZoom.lastFocus = {
                card: card,
                visible: sikbProfileVisibleInViewport(card, viewport),
                scroll: wasVisible ? "already-visible" : "zoom-jump"
            };
        } else {
            schedulePaint();
        }
        if (previousScale !== next) scheduleRasterRefresh();
        return true;
    };
    const focusProfileFromEvent = evt => {
        return focusProfile(sikbProfileZoomClosest(evt && evt.target, ".sikb-profile-card"), false, evt);
    };
    const viewportPoint = (evt, viewport) => {
        const rect = viewport.getBoundingClientRect();
        return {
            x: evt.clientX - rect.left,
            y: evt.clientY - rect.top
        };
    };
    const onWheel = evt => {
        if (evt.defaultPrevented) return;
        if (!sikbProfileZoomClosest(evt.target, ".sikb-profile-zoom-viewport")) return;
        noteSikbProfileInteraction(preview);
        state.autoFit = false;
        const delta = sikbProfileZoomWheelPixels(evt, viewport);
        evt.preventDefault();
        if (evt.shiftKey || evt.ctrlKey) {
            const point = viewportPoint(evt, viewport);
            const amount = delta.y || delta.x;
            zoomAt(state.targetScale * Math.exp(-amount * 0.0024), point.x, point.y);
        } else if (delta.y) {
            panBy(0, delta.y);
        }
    };
    const onProxyScroll = () => {
        const top = scrollProxy.scrollTop;
        if (expectedProxyScrollTop !== null && Math.abs(top - expectedProxyScrollTop) < 1) {
            expectedProxyScrollTop = null;
            return;
        }
        expectedProxyScrollTop = null;
        noteSikbProfileInteraction(preview);
        state.autoFit = false;
        if (state.frame && typeof window !== "undefined" && window.cancelAnimationFrame instanceof Function) {
            window.cancelAnimationFrame(state.frame);
            state.frame = null;
        }
        state.targetScale = state.scale;
        state.targetX = state.x;
        state.targetY = -top;
        clampTargets();
        state.y = state.targetY;
        paintNow();
    };
    const onPointerDown = evt => {
        if (!sikbProfileZoomClosest(evt.target, ".sikb-profile-zoom-viewport") || evt.button !== 0 ||
            sikbProfileZoomClosest(evt.target, "[data-sikb-ref], [data-sikb-profile-focus]")) return;
        if (scrollProxy && scrollProxy.contains(evt.target)) return;
        if (state.targetScale < SIKB_PROFILE_CLICK_FOCUS_SCALE && sikbProfileZoomClosest(evt.target, ".sikb-profile-card")) return;
        evt.preventDefault();
        state.autoFit = false;
        state.drag = {
            x: evt.clientX,
            y: evt.clientY
        };
        viewport.classList.add("dragging");
        viewport.setPointerCapture && viewport.setPointerCapture(evt.pointerId);
    };
    const onPointerMove = evt => {
        if (!state.drag) return;
        noteSikbProfileInteraction(preview);
        state.autoFit = false;
        evt.preventDefault();
        panBy(state.drag.x - evt.clientX, state.drag.y - evt.clientY);
        state.drag.x = evt.clientX;
        state.drag.y = evt.clientY;
    };
    const onPointerEnd = evt => {
        if (!state.drag) return;
        state.drag = null;
        viewport.classList.remove("dragging");
        viewport.releasePointerCapture && viewport.releasePointerCapture(evt.pointerId);
    };
    const onDblClick = evt => {
        if (!sikbProfileZoomClosest(evt.target, ".sikb-profile-zoom-viewport") ||
            sikbProfileZoomClosest(evt.target, "[data-sikb-ref], [data-sikb-profile-focus]")) return;
        noteSikbProfileInteraction(preview);
        evt.preventDefault();
        const point = viewportPoint(evt, viewport);
        if (Math.abs(state.targetScale - 1) > 0.05 || Math.abs(state.targetX) > 4 || Math.abs(state.targetY) > 4) {
            reset();
        } else {
            zoomAt(1.8, point.x, point.y);
        }
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    scrollProxy && scrollProxy.addEventListener("scroll", onProxyScroll, { passive: true });
    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", onPointerEnd);
    root.addEventListener("pointercancel", onPointerEnd);
    root.addEventListener("dblclick", onDblClick);
    root._sikbProfileZoom = {
        viewport: viewport,
        refresh: schedulePaint,
        focusProfileFromEvent: focusProfileFromEvent,
        focusProfile: card => focusProfile(card, true),
        reset: reset,
        fitLayout: fitLayout,
        refitLayout: (columns, rows, direction) => state.autoFit && fitLayout(columns, rows, direction),
        destroy: () => {
            root.removeEventListener("wheel", onWheel);
            scrollProxy && scrollProxy.removeEventListener("scroll", onProxyScroll);
            root.removeEventListener("pointerdown", onPointerDown);
            root.removeEventListener("pointermove", onPointerMove);
            root.removeEventListener("pointerup", onPointerEnd);
            root.removeEventListener("pointercancel", onPointerEnd);
            root.removeEventListener("dblclick", onDblClick);
            if (state.frame && typeof window !== "undefined" && window.cancelAnimationFrame instanceof Function) {
                window.cancelAnimationFrame(state.frame);
            }
            if (state.rasterRefreshTimer !== null) window.clearTimeout(state.rasterRefreshTimer);
            if (root._sikbProfileZoom && root._sikbProfileZoom.viewport === viewport) {
                root._sikbProfileZoom = null;
            }
        }
    };
    paintNow();
}
function enhanceSikbProfileZoom(preview, root) {
    attachSikbProfileZoom(preview);
}
function refreshSikbProfileZoom(preview) {
    const node = sikbPreviewContentNodeOf(preview);
    node && node._sikbProfileZoom && node._sikbProfileZoom.refresh();
}
function sikbSourceProfileVisibility(sourceForm, card) {
    const preview = sourceForm && sourceForm.qs && sourceForm.qs("#preview");
    const content = preview && sikbPreviewContentNodeOf(preview);
    const zoom = content && content._sikbProfileZoom;
    const focus = zoom && zoom.lastFocus;
    return {
        visible: !!(card && zoom && sikbProfileVisibleInViewport(card, zoom.viewport)),
        scroll: focus && focus.card === card ? focus.scroll : "unavailable"
    };
}
function sikbProfileCountLabel(matched, total) {
    return matched !== total ? js.sf(sikbLocale("-profile-count.filtered"), matched, total) :
        js.sf(sikbLocale(total === 1 ? "-profile-count.one" : "-profile-count.many"), total);
}
function updateSikbProfileFooterCount(root, rendered, total) {
    const count = root && root.querySelector("[data-sikb-profile-count]");
    if(!count) return;
    const title = js.sf(sikbLocale("-profile-count.rendered"), rendered, total);
    count.textContent = rendered + "/" + total;
    count.setAttribute("title", title);
    count.setAttribute("aria-label", title);
}
function sikbPreviewCountText(state) {
    const total = state.profiles.length;
    const matched = state.matches.length;
    const rendered = state.rendered;
    if (rendered < matched) {
        return js.sf("%d / %d profielen geladen", rendered, matched);
    }
    return matched === total ? js.sf("%d / %d profielen", matched, total) : js.sf("%d / %d profielen", matched, total);
}
function sikbVclFilterHeaderContent(matched, total, rendered) {
    return sikbProfileCountLabel(matched, total) +
        " <span class='sikb-filter-loaded'>(" + rendered + ")</span>";
}
function updateSikbPreviewCount(preview) {
    const state = preview && preview.vars("sikb.preview.render-state");
    if (!state) return;
    const text = sikbPreviewCountText(state);
    const root = sikbPreviewContentNodeOf(preview);
    const filterRoot = root && root.querySelector("[data-sikb-preview-filters]");
    const count = filterRoot && filterRoot.querySelector("[data-sikb-filter-count]");
    if (count) count.textContent = text;
    updateSikbProfileFooterCount(root, state.rendered, state.profiles.length);
    const vclCount = preview.ud && preview.ud("#sikb_filter_count");
    vclCount && vclCount.setContent(text);
    const header = preview.ud && preview.ud("#sikb_filter_header");
    header && header.setContent(sikbVclFilterHeaderContent(
        state.matches.length, state.profiles.length, state.rendered));
}
function updateSikbPreviewSentinel(preview) {
    const state = preview && preview.vars("sikb.preview.render-state");
    const sentinel = sikbPreviewSentinelOf(preview);
    if (!state || !sentinel) return;
    const remaining = state.matches.length - state.rendered;
    if (!state.matches.length) {
        sentinel.innerHTML = "<span>Geen profielen binnen filter.</span>";
    } else if (remaining > 0 && state.observer) {
        sentinel.innerHTML = "";
    } else if (remaining > 0) {
        sentinel.innerHTML = js.sf("<button type='button' data-sikb-load-more>Meer profielen laden (%d)</button>", remaining);
    } else {
        sentinel.innerHTML = "";
    }
}
function sikbProfileNearViewport(placeholder, viewport) {
    if(!placeholder || !viewport) return false;
    const card = placeholder.getBoundingClientRect();
    const view = viewport.getBoundingClientRect();
    const margin = 360;
    return card.width > 0 && card.height > 0 &&
        card.right >= view.left - margin && card.left <= view.right + margin &&
        card.bottom >= view.top - margin && card.top <= view.bottom + margin;
}
function scheduleSikbPreviewLoadMore(preview) {
    const state = preview && preview.vars("sikb.preview.render-state");
    if(!state || state.scheduled || state.rendered >= state.matches.length) return;
    if(!state.observer || !state.pendingVisible.size) return;
    state.scheduled = true;
    const run = () => {
        state.scheduled = false;
        if(preview.vars("sikb.preview.render-state") === state) {
            renderSikbPreviewBatch(preview, state.batchSize);
        }
    };
    if(typeof window !== "undefined" && window.requestAnimationFrame instanceof Function) {
        window.requestAnimationFrame(run);
    } else {
        setTimeout(run, 0);
    }
}
function renderSikbPreviewBatch(preview, size) {
    const state = preview && preview.vars("sikb.preview.render-state");
    const grid = sikbPreviewGridOf(preview);
    if(!state || !grid || state.loading || state.rendered >= state.matches.length) return 0;
    state.loading = true;
    try {
        const started = sikbProfileNow();
        const limit = size || state.batchSize;
        const candidates = state.observer ? Array.from(state.pendingVisible) :
            state.matches.filter(entry => grid.querySelector("[data-sikb-profile-placeholder='" + entry.index + "']"))
                .slice(0, limit).map(entry => entry.index);
        const viewport = state.observer && state.observer.root;
        const visible = candidates.map(index => ({
            index: index,
            placeholder: grid.querySelector("[data-sikb-profile-placeholder='" + index + "']")
        })).filter(item => item.placeholder &&
            (!viewport || sikbProfileNearViewport(item.placeholder, viewport))).slice(0, limit);
        const visibilityMs = sikbProfileNow() - started;
        const timing = { hydrateMs: 0, markupMs: 0, insertMs: 0, updateMs: 0 };
        let rendered = 0;
        for(let position = 0; position < visible.length; position++) {
            if(state.observer && rendered && sikbProfileNow() - started >= 8) break;
            const item = visible[position];
            const profile = state.profiles[item.index];
            state.observer && state.observer.unobserve(item.placeholder);
            let step = sikbProfileNow();
            SikbProfiles.hydrateBoreholeProfile(profile, state.context);
            timing.hydrateMs += sikbProfileNow() - step;
            step = sikbProfileNow();
            const card = renderBoreholeProfileCard(profile, item.index,
                state.registry, state.patternScope, state.context);
            timing.markupMs += sikbProfileNow() - step;
            step = sikbProfileNow();
            item.placeholder.insertAdjacentHTML("beforebegin", card);
            const inserted = item.placeholder.previousElementSibling;
            if((state.selectedIndices || []).indexOf(item.index) !== -1) {
                inserted.classList.add("selected");
                highlightSikbProfileFragments(inserted, state.selectedTargetGuids);
            }
            if(state.bookmarksByIndex) state.bookmarksByIndex[item.index] = item.placeholder.previousElementSibling;
            item.placeholder.remove();
            timing.insertMs += sikbProfileNow() - step;
            state.pendingVisible && state.pendingVisible.delete(item.index);
            rendered++;
        }
        const updateStarted = sikbProfileNow();
        if(rendered) {
            state.rendered += rendered;
            enhanceSikbProfileZoom(preview, grid);
            updateSikbPreviewCount(preview);
            updateSikbProfileGridColumns(preview);
        }
        updateSikbPreviewSentinel(preview);
        timing.updateMs = sikbProfileNow() - updateStarted;
        logSikbProfileTiming("batch", {
            candidates: candidates.length,
            nearViewport: visible.length,
            rendered: rendered,
            loaded: state.rendered,
            total: state.matches.length,
            pending: state.pendingVisible && state.pendingVisible.size || 0,
            visibilityMs: visibilityMs,
            hydrateMs: timing.hydrateMs,
            markupMs: timing.markupMs,
            insertMs: timing.insertMs,
            updateMs: timing.updateMs,
            totalMs: sikbProfileNow() - started
        });
        if(rendered && state.pendingVisible && state.pendingVisible.size) scheduleSikbPreviewLoadMore(preview);
        return rendered;
    } finally {
        state.loading = false;
    }
}
function noteSikbProfileInteraction(preview) {
    const state = preview && preview.vars("sikb.preview.render-state");
    if(state && state.preparation) state.preparation.lastInteraction = sikbProfileNow();
}
function scheduleSikbProfilePreparation(preview) {
    const state = preview && preview.vars("sikb.preview.render-state");
    if(!state || !state.progressive || state.preparation.scheduled) return;
    const progress = state.preparation;
    progress.scheduled = true;
    const run = deadline => {
        if(preview.vars("sikb.preview.render-state") !== state) return;
        if((preview.isShowing instanceof Function && !preview.isShowing()) ||
            (typeof document !== "undefined" && document.hidden)) {
            setTimeout(run, 250);
            return;
        }
        if(deadline && deadline.timeRemaining instanceof Function && deadline.timeRemaining() < 2) {
            progress.scheduled = false;
            scheduleSikbProfilePreparation(preview);
            return;
        }
        const quietMs = sikbProfileNow() - (progress.lastInteraction || 0);
        if(quietMs < 600) {
            setTimeout(run, Math.ceil(600 - quietMs));
            return;
        }
        progress.scheduled = false;
        const started = sikbProfileNow();
        if(!progress.phaseStarted) progress.phaseStarted = started;
        const budget = deadline && deadline.timeRemaining instanceof Function ?
            Math.min(8, Math.max(2, deadline.timeRemaining())) : 6;
        let processed = 0;
        while((!processed || sikbProfileNow() - started < budget) &&
            progress.index < state.profiles.length) {
            const index = progress.index++;
            const profile = state.profiles[index];
            const profileStarted = sikbProfileNow();
            if(progress.phase === "intervals") {
                SikbProfiles.hydrateBoreholeProfile(profile, state.context);
            } else if(progress.phase === "guids") {
                ensureSikbProfileGuids(state.context, profile).forEach(guid => {
                    const priority = profile.guidPriorities[guid];
                    const claim = progress.claims[guid];
                    if(!claim || priority > claim.priority) {
                        progress.claims[guid] = { profile: profile, priority: priority, ambiguous: false };
                    } else if(priority === claim.priority && claim.profile !== profile) {
                        claim.ambiguous = true;
                    }
                });
            } else {
                profile.sourceGuids = profile.guids.filter(guid => {
                    const claim = progress.claims[guid];
                    return claim.profile === profile && !claim.ambiguous;
                });
                if(!state.bookmarksByIndex) {
                    const grid = sikbPreviewGridOf(preview);
                    state.bookmarksByIndex = [];
                    if(grid) Array.prototype.forEach.call(grid.querySelectorAll(
                        "[data-sikb-profile-placeholder],.sikb-profile-card[data-index]"), node => {
                        const value = node.getAttribute("data-sikb-profile-placeholder") || node.getAttribute("data-index");
                        state.bookmarksByIndex[Number(value)] = node;
                    });
                }
                const bookmark = state.bookmarksByIndex[index];
                if(bookmark && bookmark.isConnected) {
                    bookmark.setAttribute("data-source-id", profile.sourceGuids.join(" "));
                    bookmark.setAttribute("data-sikb-guids", profile.sourceGuids.join(" "));
                }
            }
            const profileMs = sikbProfileNow() - profileStarted;
            progress.workMs = (progress.workMs || 0) + profileMs;
            progress.maxProfileMs = Math.max(progress.maxProfileMs || 0, profileMs);
            processed++;
            if(profileMs > 16) logSikbProfileTiming("slow profile", {
                phase: progress.phase, index: index, durationMs: profileMs
            });
        }
        progress.chunks = (progress.chunks || 0) + 1;
        const finished = progress.index >= state.profiles.length;
        if(finished || sikbProfileNow() - (progress.lastLog || 0) >= 1000) {
            logSikbProfileTiming("prepare " + progress.phase, {
                completed: progress.index,
                total: state.profiles.length,
                workMs: progress.workMs || 0,
                wallMs: sikbProfileNow() - progress.phaseStarted,
                maxProfileMs: progress.maxProfileMs || 0,
                chunks: progress.chunks,
                finished: finished
            });
            progress.lastLog = sikbProfileNow();
        }
        if(finished) {
            if(progress.phase === "intervals") progress.phase = "guids";
            else if(progress.phase === "guids") {
                progress.phase = "finalize";
            }
            else {
                state.context.deferGuids = false;
                state.progressive = false;
                const source = sikbPreviewUseVclFilters(preview) ? preview.vars("sikb.preview.filter-state") :
                    sikbPreviewContentNodeOf(preview).querySelector("[data-sikb-preview-filters]");
                if(["text", "layer", "filter", "sample", "finishing", "characteristic", "analysis"]
                    .some(name => sikbFilterStateValue(source, name)) || sikbSelectedDiagnostics(source).length) {
                    applySikbPreviewFilters(preview);
                }
                return;
            }
            progress.index = 0;
            progress.phaseStarted = 0;
            progress.workMs = 0;
            progress.maxProfileMs = 0;
            progress.chunks = 0;
        }
        scheduleSikbProfilePreparation(preview);
    };
    if(typeof window !== "undefined" && window.requestIdleCallback instanceof Function) {
        window.requestIdleCallback(run);
    } else {
        setTimeout(run, 40);
    }
}
function scheduleSikbPreviewApplyFilters(preview) {
    const state = preview && preview.vars("sikb.preview.render-state");
    if (!state) return Promise.resolve(false);
    if (state.applyScheduled) return state.applyReady;
    state.applyScheduled = true;
    let resolve, reject;
    state.applyReady = new Promise((done, fail) => { resolve = done; reject = fail; });
    const apply = () => {
        state.applyScheduled = false;
        if(preview.vars("sikb.preview.render-state") !== state) return resolve(false);
        try {
            applySikbPreviewFilters(preview);
            scheduleSikbPreviewLoadMore(preview);
            resolve(true);
        } catch(error) { reject(error); }
    };
    if (typeof window !== "undefined" && window.requestAnimationFrame instanceof Function) {
        window.requestAnimationFrame(() => window.requestAnimationFrame(apply));
    } else {
        setTimeout(apply, 0);
    }
    return state.applyReady;
}
function detachSikbPreviewLazyLoading(preview) {
    const observer = preview && preview.vars("sikb.preview.observer");
    observer && observer.disconnect();
    preview && preview.vars("sikb.preview.observer", null);
    const previous = preview && preview.vars("sikb.preview.lazy-listeners");
    (previous || []).forEach(item => item.node.removeEventListener(item.type, item.listener));
    preview && preview.vars("sikb.preview.lazy-listeners", []);
}
function observeSikbPreviewProfiles(preview) {
    const state = preview && preview.vars("sikb.preview.render-state");
    const grid = sikbPreviewGridOf(preview);
    const root = sikbPreviewContentNodeOf(preview);
    const viewport = root && root.querySelector(".sikb-profile-zoom-viewport");
    if(!state || !grid || !viewport) return;
    const previous = preview.vars("sikb.preview.observer");
    previous && previous.disconnect();
    state.observer = null;
    state.pendingVisible = new Set();
    if(typeof IntersectionObserver !== "function") {
        scheduleSikbPreviewLoadMore(preview);
        return;
    }
    const observer = new IntersectionObserver(entries => {
        if(preview.vars("sikb.preview.render-state") !== state) return;
        const intersecting = entries.filter(entry => entry.isIntersecting).length;
        entries.forEach(entry => {
            const index = Number(entry.target.getAttribute("data-sikb-profile-placeholder"));
            if(entry.isIntersecting) state.pendingVisible.add(index);
            else state.pendingVisible.delete(index);
        });
        state.observerCallbacks = (state.observerCallbacks || 0) + 1;
        if(state.observerCallbacks === 1 ||
            (intersecting && sikbProfileNow() - (state.lastObserverLog || 0) > 500)) {
            logSikbProfileTiming("viewport", {
                entries: entries.length,
                intersecting: intersecting,
                pending: state.pendingVisible.size,
                loaded: state.rendered,
                viewportWidth: viewport.clientWidth,
                viewportHeight: viewport.clientHeight
            });
            state.lastObserverLog = sikbProfileNow();
        }
        scheduleSikbPreviewLoadMore(preview);
    }, { root: viewport, rootMargin: "360px" });
    state.observer = observer;
    preview.vars("sikb.preview.observer", observer);
    Array.prototype.forEach.call(grid.querySelectorAll(".sikb-profile-placeholder"), placeholder =>
        observer.observe(placeholder));
}
function attachSikbPreviewLazyLoading(preview, previewHtml) {
    detachSikbPreviewLazyLoading(preview);
    const htmlNode = previewHtml && previewHtml.getNode && previewHtml.getNode();
    const previewNode = preview && preview.getNode && preview.getNode();
    const listeners = [];
    const onScroll = () => {
        noteSikbProfileInteraction(preview);
        scheduleSikbPreviewLoadMore(preview);
    };
    const onClick = evt => {
        const target = evt && evt.target;
        if (target && target.closest && target.closest("[data-sikb-load-more]")) {
            evt.preventDefault && evt.preventDefault();
            renderSikbPreviewBatch(preview, SIKB_PREVIEW_BATCH_SIZE);
        }
    };
    const nodes = [];
    let node = htmlNode;
    while (node && nodes.length < 8) {
        nodes.push(node);
        node = node.parentNode;
    }
    nodes.push(previewNode, typeof window !== "undefined" ? window : null);
    nodes.filter((node, index, all) => node && all.indexOf(node) === index && node.addEventListener).forEach(node => {
        node.addEventListener("scroll", onScroll, {
            passive: true
        });
        listeners.push({
            node: node,
            type: "scroll",
            listener: onScroll
        });
    });
    if (previewNode || htmlNode) {
        (previewNode || htmlNode).addEventListener("click", onClick);
        listeners.push({
            node: previewNode || htmlNode,
            type: "click",
            listener: onClick
        });
    }
    preview.vars("sikb.preview.lazy-listeners", listeners);
}
function applySikbPreviewFilters(preview) {
    const root = sikbPreviewContentNodeOf(preview);
    const filterRoot = root && root.querySelector("[data-sikb-preview-filters]");
    const grid = sikbPreviewGridOf(preview);
    const state = sikbPreviewUseVclFilters(preview) ? preview.vars("sikb.preview.filter-state") : null;
    const source = state || filterRoot;
    const renderState = preview.vars("sikb.preview.render-state");
    printSikbFilterDebug(preview, "apply entry", {
        hasSource: !!source,
        hasGrid: !!grid,
        hasFilterState: !!state,
        hasFilterRoot: !!filterRoot,
        hasRenderState: !!renderState,
        matchCount: renderState && renderState.matches ? renderState.matches.length : null
    });
    if (!source) return;
    if (!grid) {
        if (renderState) scheduleSikbPreviewApplyFilters(preview);
        return;
    }
    if (renderState) {
        const started = sikbProfileNow();
        const mode = sikbFilterStateValue(source, "sort") || "name";
        renderState.matches = sikbFilteredProfileEntries(renderState.profiles, renderState.context, source);
        const filterMs = sikbProfileNow() - started;
        renderState.matches.sort((left, right) => {
            const a = sikbProfileEntrySortValue(left, mode);
            const b = sikbProfileEntrySortValue(right, mode);
            return typeof a === "number" || typeof b === "number" ? (a - b) : compareNaturalProfileCodes(a, b);
        });
        const sortMs = sikbProfileNow() - started - filterMs;
        // The initial option lists already cover every profile. Keep those suggestions while
        // typing a meetpuntcode; rebuilding six facets for each keystroke blocks scrolling.
        if(!renderState.suggestionsDeferred && !sikbFilterStateValue(source, "name"))
            updateSikbFacetedFilterValueSelects(preview, renderState);
        const facetMs = sikbProfileNow() - started - filterMs - sortMs;
        renderState.rendered = 0;
        renderState.loading = false;
        renderState.scheduled = false;
        renderState.pendingVisible = new Set();
        renderState.bookmarksByIndex = null;
        const matchedIndexes = renderState.matches.reduce((map, entry) => {
            map[entry.index] = true;
            return map;
        }, {});
        const bookmarkEntries = renderState.matches.concat(renderState.profiles.map((profile, index) => ({
            profile: profile,
            index: index,
            filteredOut: true
        })).filter(entry => !matchedIndexes[entry.index]));
        const placeholders = renderSikbProfileSourceBookmarks(renderState.profiles,
            renderState.context, bookmarkEntries);
        const placeholderMarkupMs = sikbProfileNow() - started - filterMs - sortMs - facetMs;
        if(!renderState.initialFrames || mode !== "name" ||
            renderState.matches.length !== renderState.profiles.length ||
            renderState.matches.some((entry, index) => entry.index !== index)) {
            grid.innerHTML = placeholders;
        }
        renderState.initialFrames = false;
        const domMs = sikbProfileNow() - started - filterMs - sortMs - facetMs - placeholderMarkupMs;
        updateSikbProfileGridColumns(preview);
        if(!renderState.layoutApplied) {
            attachSikbProfileZoom(preview);
            const node = sikbPreviewContentNodeOf(preview);
            const zoom = node && node._sikbProfileZoom;
            const layout = sikbProfileLayoutOf(preview);
            renderState.layoutApplied = !!(zoom && zoom.fitLayout(layout.columns, layout.rows, layout.direction));
        }
        observeSikbPreviewProfiles(preview);
        const observeMs = sikbProfileNow() - started - filterMs - sortMs - facetMs - placeholderMarkupMs - domMs;
        if(!renderState.observer) renderSikbPreviewBatch(preview, renderState.initialBatchSize);
        restoreSikbCurrentProfile(preview);
        updateSikbPreviewCount(preview);
        updateSikbPreviewSentinel(preview);
        logSikbProfileTiming("filters and frames", {
            profiles: renderState.profiles.length,
            matches: renderState.matches.length,
            filterMs: filterMs,
            sortMs: sortMs,
            facetMs: facetMs,
            placeholderMarkupMs: placeholderMarkupMs,
            domMs: domMs,
            observeMs: observeMs,
            totalMs: sikbProfileNow() - started
        });
        scheduleSikbPreviewLoadMore(preview);
        return;
    }
    const mode = sikbFilterStateValue(source, "sort") || "name";
    const cards = Array.prototype.slice.call(grid.querySelectorAll(".sikb-profile-card"));
    cards.sort((left, right) => {
        const a = sikbProfileCardSortValue(left, mode);
        const b = sikbProfileCardSortValue(right, mode);
        return typeof a === "number" || typeof b === "number" ? (a - b) : compareNaturalProfileCodes(a, b);
    }).forEach(card => grid.appendChild(card));
    let visible = 0;
    cards.forEach(card => {
        const match = sikbProfileCardMatchesFilter(card, source);
        card.classList.toggle("filtered-out", !match);
        if (match) visible += 1;
    });
    const count = filterRoot && filterRoot.querySelector("[data-sikb-filter-count]");
    if (count) count.textContent = js.sf("%d / %d profielen", visible, cards.length);
    updateSikbProfileHeaderCount(root, visible, cards.length);
    const vclCount = preview.ud && preview.ud("#sikb_filter_count");
    vclCount && vclCount.setContent(js.sf("%d / %d profielen", visible, cards.length));
    const header = preview.ud && preview.ud("#sikb_filter_header");
    header && header.setContent(sikbVclFilterHeaderContent(visible, cards.length, cards.length));
    updateSikbProfileGridColumns(preview);
}
function attachSikbPreviewFilters(preview) {
    const root = preview && preview.getNode && preview.getNode();
    const filterRoot = root && root.querySelector("[data-sikb-preview-filters]");
    if (!filterRoot) return;
    ["mousedown", "click"].forEach(type => filterRoot.addEventListener(type, evt => {
        evt.stopPropagation && evt.stopPropagation();
    }));
    const apply = () => applySikbPreviewFilters(preview);
    Array.prototype.slice.call(filterRoot.querySelectorAll("input, select")).forEach(input => {
        input.addEventListener("input", apply);
        input.addEventListener("change", apply);
    });
    const reset = filterRoot.querySelector("[data-sikb-filter-reset]");
    reset && reset.addEventListener("click", () => {
        Array.prototype.slice.call(filterRoot.querySelectorAll("input")).forEach(input => {
            if (input.type === "checkbox") input.checked = !input.hasAttribute("data-sikb-diagnostic");
            else input.value = "";
        });
        const sort = filterRoot.querySelector("[data-sikb-filter='sort']");
        if (sort) sort.value = "name";
        apply();
    });
    Array.prototype.slice.call(root.querySelectorAll("[data-sikb-stat]")).forEach(button => {
        button.addEventListener("click", () => {
            const target = {
                Lagen: "layer",
                Filters: "filter",
                Afwerkingen: "finishing",
                Monsters: "sample",
                Watermonsters: "sample",
                Kenmerken: "characteristic",
                Analyses: "analysis",
                Boringen: "name",
                Meetpunten: "name"
            } [button.dataset.sikbStat];
            const input = target && filterRoot.querySelector(js.sf("[data-sikb-filter='%H']", target));
            input && input.focus();
        });
    });
    apply();
}
function sikbSampleTestingFilterStateOf(filterRoot) {
    const nameInput = filterRoot && filterRoot.querySelector("[data-sikb-sample-filter='name']");
    const showZeroInput = filterRoot && filterRoot.querySelector("[data-sikb-sample-filter='show-zero']");
    return sampleTestingFilterState({
        name: nameInput && nameInput.value || "",
        showZero: !!(showZeroInput && showZeroInput.checked)
    });
}
function updateSikbSampleTestingFilterCount(preview) {
    const root = sikbPreviewContentNodeOf(preview);
    const filterRoot = root && root.querySelector("[data-sikb-sample-testing-filters]");
    const count = filterRoot && filterRoot.querySelector("[data-sikb-sample-filter-count]");
    const report = preview && preview.vars("sikb.sample-testing.report");
    const filterState = preview && preview.vars("sikb.sample-testing.filter-state") || sikbSampleTestingFilterStateOf(filterRoot);
    const total = sampleTestingSourceRows(report).length;
    const visible = sampleTestingRowsForFilter(report, filterState).length;
    if (count) count.textContent = js.sf("%d / %d analysemonsters", visible, total);
}
function renderSikbSampleTestingResults(preview) {
    const root = sikbPreviewContentNodeOf(preview);
    const target = root && root.querySelector("[data-sikb-sample-testing-results]");
    const reportRoot = root && root.querySelector(".sikb-sample-testing-report");
    const report = preview && preview.vars("sikb.sample-testing.report");
    const context = preview && preview.vars("sikb.sample-testing.context");
    const registry = preview && preview.vars("sikb.sample-testing.registry");
    const filterState = sampleTestingFilterState(preview && preview.vars("sikb.sample-testing.filter-state"));
    if (!target || !report || !registry) return;
    reportRoot && reportRoot.classList.toggle("show-zero-toetsoordelen", filterState.showZero);
    target.innerHTML = renderSikbSampleTestingReportResults(report, context, registry, filterState);
    updateSikbSampleTestingFilterCount(preview);
}
function scheduleSikbSampleTestingRender(preview) {
    const previous = preview && preview.vars("sikb.sample-testing.render-timer");
    previous && clearTimeout(previous);
    const timer = setTimeout(() => {
        preview.vars("sikb.sample-testing.render-timer", null);
        renderSikbSampleTestingResults(preview);
    },
    180);
    preview.vars("sikb.sample-testing.render-timer", timer);
}
function attachSikbSampleTestingFilters(preview) {
    const root = sikbPreviewContentNodeOf(preview);
    const filterRoot = root && root.querySelector("[data-sikb-sample-testing-filters]");
    if (!filterRoot) return;

    root.addEventListener("toggle", evt => {
        const details = evt.target;
        if (!details || !details.open || !details.hasAttribute("data-sikb-analysis-index") ||
            details.hasAttribute("data-sikb-analysis-loaded")) return;
        const report = preview.vars("sikb.sample-testing.report");
        const registry = preview.vars("sikb.sample-testing.registry");
        const filterState = preview.vars("sikb.sample-testing.filter-state");
        const row = sampleTestingRowsForFilter(report, filterState)[Number(details.getAttribute("data-sikb-analysis-index"))];
        const list = details.querySelector("ul");
        if (!row || !list || !registry) return;
        list.innerHTML = SikbSampleTestingRendering.renderAnalysisItems((row.analyses || []).map(analysis => ({
            instance: analysis,
            label: analysisParameterLabel(analysis) || "Analyse",
            value: analysisValueLabel(analysis)
        })), {
            instanceAttrs: (instance, label, meta) => sikbInstanceAttrs(registry, instance, label, meta)
        });
        details.setAttribute("data-sikb-analysis-loaded", "");
    }, true);

    ["mousedown", "click"].forEach(type => filterRoot.addEventListener(type, evt => {
        evt.stopPropagation && evt.stopPropagation();
    }));
    const schedule = () => {
        preview.vars("sikb.sample-testing.filter-state", sikbSampleTestingFilterStateOf(filterRoot));
        scheduleSikbSampleTestingRender(preview);
    };
    Array.prototype.slice.call(filterRoot.querySelectorAll("input")).forEach(input => {
        input.addEventListener("input", schedule);
        input.addEventListener("change", schedule);
    });
    preview.vars("sikb.sample-testing.filter-state", sikbSampleTestingFilterStateOf(filterRoot));
    updateSikbSampleTestingFilterCount(preview);
}
function sikbPreviewFilterUiMode(preview) {
    const mode = preview && preview.vars("sikb.preview.filter-ui") || SIKB_PREVIEW_FILTER_UI_DEFAULT;
    return mode === "html" ? "html" : "vcl";
}
function sikbPreviewUseVclFilters(preview) {
    return sikbPreviewFilterUiMode(preview) === "vcl";
}
function sikbVclControlValue(control) {
    if (!control) return "";
    if (control.getInputValue instanceof Function) return control.getInputValue();
    if (control.getValue instanceof Function) return control.getValue();
    return control._value || "";
}
function sikbVclSelectValue(control) {
    if (!control) return "";
    if (control.getValue instanceof Function) return control.getValue();
    return sikbVclControlValue(control);
}
function sikbVclCheckboxValue(control) {
    if (!control) return false;
    if (control._nodes && control.getInputValue instanceof Function) return !! control.getInputValue();
    if (control.getChecked instanceof Function) return !! control.getChecked();
    if (control.isChecked instanceof Function) return !! control.isChecked();
    return !! control._checked;
}
function sikbSetVclControlValue(control, value) {
    if (!control) return;
    if (control.setInputValue instanceof Function) control.setInputValue(value);
    else if (control.setValue instanceof Function) control.setValue(value);
}
function sikbSetVclSelectValue(control, value) {
    if (!control) return;
    if (control.setValue instanceof Function) control.setValue(value);
    else sikbSetVclControlValue(control, value);
}
function sikbFilterSelectStateKey(name) {
    return "sikb.preview." + name + "-select-state";
}
function sikbFilterSelectExpressionKey(name) {
    return "sikb.preview." + name + "-select-expression";
}
function sikbSelectOptionLabelForValue(select, value) {
    value = String(value || "").trim();
    if (!value) return "";
    const options = select.vars("sikb.filter.options") || [];
    const exact = options.filter(option => option.label === value)[0];
    if (exact) return exact.label;
    const content = options.filter(option => option.result === value)[0];
    return content ? content.label : value;
}
function sikbSelectOptionsForItems(items) {
    return [{
        value: "",
        content: ""
    }].concat((items || []).map(info => ({
        value: info.label,
        content: info.result
    })));
}
function sikbStoreSelectFilterOptions(select, items) {
    select.vars("sikb.filter.option-labels", (items || []).map(info => info.label));
    select.vars("sikb.filter.options", (items || []).map(info => ({
        label: info.label,
        result: info.result
    })));
}
function sikbSetVclSelectOptions(select, items) {
    const options = sikbSelectOptionsForItems(items);
    if (select.setOptions instanceof Function) select.setOptions(options);
    else if (select.set instanceof Function) select.set("options", options);
    else select._options = options;
    if (select.render instanceof Function && select._node) {
        select.render();
    }
    sikbStoreSelectFilterOptions(select, items);
}
function sikbFilterDebugEnabled(preview) {
    return !! (preview && preview.vars && preview.vars("sikb.preview.filter-debug"));
}
function printSikbFilterDebug(preview, label, info) {
    if (!sikbFilterDebugEnabled(preview)) return;
    const app = preview && preview.app instanceof Function && preview.app();
    if (app && app.print instanceof Function) {
        app.print("Document.sikb filter debug: " + label, info || {});
    }
}
function printSikbFacetedSelectOptions(preview, select) {
    if (!sikbFilterDebugEnabled(preview)) return;
    const app = preview && preview.app instanceof Function && preview.app();
    if (app && app.print instanceof Function) {
        app.print(select, select.getOptions instanceof Function ? select.getOptions() : select._options);
    }
}
function collectSikbFilterSelectControlState(selects) {
    const state = {};
    selects.forEach(select => {
        const indicator = select.vars("sikb.filter.indicator");
        const value = sikbSelectOptionLabelForValue(select, sikbVclSelectValue(select));
        if (indicator && value) {
            const values = state[indicator] || (state[indicator] = []);
            if (values.indexOf(value) === -1) values.push(value);
        }
    });
    return state;
}
function collectSikbFilterSelectState(preview, name) {
    if (!preview) return {};
    const container = preview.ud && preview.ud("#sikb_filter_" + name + "_indicator_results");
    const selects = container && container.qsa ? container.qsa("vcl/ui/Select") : [];
    const control = sikbVclFilterControl(preview, name);
    const expression = String(sikbVclControlValue(control) || "");
    const state = {};
    selects.forEach(select => {
        const indicator = select.vars("sikb.filter.indicator");
        const options = select.vars("sikb.filter.option-labels") || [];
        const matches = options.filter(label => sikbExpressionContainsExactTerm(expression, label));
        if (matches.length) state[indicator] = matches;
    });
    return state;
}
function sikbFilterSelectsFor(preview, name) {
    const container = preview && preview.ud && preview.ud("#sikb_filter_" + name + "_indicator_results");
    return container && container.qsa ? container.qsa("vcl/ui/Select") : [];
}
function syncSikbFilterValueSelects(preview, name) {
    if (!preview) return {};
    const selects = sikbFilterSelectsFor(preview, name);
    const state = collectSikbFilterSelectState(preview, name);
    if (!selects.length || preview.vars("sikb.preview.syncing-selects")) return state;
    preview.vars("sikb.preview.syncing-selects", true);
    try {
        selects.forEach(select => {
            const indicator = select.vars("sikb.filter.indicator");
            const matches = state[indicator] || [];
            sikbSetVclSelectValue(select, matches.length === 1 ? matches[0] : "");
        });
        preview.vars(sikbFilterSelectStateKey(name), state);
        return state;
    } finally {
        preview.vars("sikb.preview.syncing-selects", false);
    }
}
function syncSikbFilterValueSelectsAll(preview) {
    SIKB_VCL_VALUE_SELECT_FILTERS.forEach(name => syncSikbFilterValueSelects(preview, name));
}
function appendSikbFilterSelectTerm(preview, name, control, value, indicator) {
    const current = String(sikbVclControlValue(control) || "").trim();
    const state = mergeSikbFilterSelectState(
    mergeSikbFilterSelectState({},
    preview.vars(sikbFilterSelectStateKey(name)) || {}), collectSikbFilterSelectState(preview, name));
    mergeSikbFilterSelectState(state, collectSikbFilterSelectControlState(sikbFilterSelectsFor(preview, name)));
    const values = state[indicator] || [];
    if (values.indexOf(value) === -1) values.push(value);
    state[indicator] = values;
    const previousExpression = preview.vars(sikbFilterSelectExpressionKey(name)) || "";
    const manualExpression = removeSikbExpressionPart(current, previousExpression);
    const selectExpression = buildSikbFilterSelectExpression(state);
    const expression = [manualExpression, selectExpression].filter(Boolean).join(" && ");
    preview.vars(sikbFilterSelectStateKey(name), state);
    preview.vars(sikbFilterSelectExpressionKey(name), selectExpression);
    sikbSetVclControlValue(control, expression);
    syncSikbFilterValueSelects(preview, name);
}
function removeSikbFilterSelectIndicator(preview, name, control, indicator) {
    const current = String(sikbVclControlValue(control) || "").trim();
    const state = mergeSikbFilterSelectState(
    mergeSikbFilterSelectState({},
    preview.vars(sikbFilterSelectStateKey(name)) || {}), collectSikbFilterSelectState(preview, name));
    mergeSikbFilterSelectState(state, collectSikbFilterSelectControlState(sikbFilterSelectsFor(preview, name)));
    delete state[indicator];
    const previousExpression = preview.vars(sikbFilterSelectExpressionKey(name)) || buildSikbFilterSelectExpression(collectSikbFilterSelectState(preview, name));
    const manualExpression = removeSikbExpressionPart(current, previousExpression);
    const selectExpression = buildSikbFilterSelectExpression(state);
    const expression = [manualExpression, selectExpression].filter(Boolean).join(" && ");
    preview.vars(sikbFilterSelectStateKey(name), state);
    preview.vars(sikbFilterSelectExpressionKey(name), selectExpression);
    sikbSetVclControlValue(control, expression);
    syncSikbFilterValueSelects(preview, name);
}
function appendSikbFilterInputTerm(preview, name, value, indicator) {
    const term = sikbQuoteFilterTerm(value);
    const control = sikbVclFilterControl(preview, name);
    if (!control) return;
    if (!term && indicator && SIKB_VCL_VALUE_SELECT_FILTERS.indexOf(name) !== -1) {
        removeSikbFilterSelectIndicator(preview, name, control, indicator);
        updateSikbPreviewFilterStateFromVcl(preview);
        applySikbPreviewFilters(preview);
        control.setFocus && control.setFocus();
        return;
    }
    if (!term) return;
    if (indicator && SIKB_VCL_VALUE_SELECT_FILTERS.indexOf(name) !== -1) {
        appendSikbFilterSelectTerm(preview, name, control, String(value || "").trim(), indicator);
    } else {
        const current = String(sikbVclControlValue(control) || "").trim();
        sikbSetVclControlValue(control, current ? current + " && " + term : term);
    }
    updateSikbPreviewFilterStateFromVcl(preview);
    applySikbPreviewFilters(preview);
    control.setFocus && control.setFocus();
}
function sikbSetVclCheckboxValue(control, value) {
    if (!control) return;
    if (control.setChecked instanceof Function) control.setChecked( !! value);
    else if (control.setValue instanceof Function) control.setValue( !! value);
    if (control._nodes && control._nodes.input) {
        control._nodes.input.checked = !!value;
    }
}
function sikbVclFilterControl(preview, name) {
    return preview.ud("#sikb_filter_" + name.replace(/-/g, "_"));
}
function updateSikbPreviewFilterStateFromVcl(preview) {
    const values = {};
    SIKB_VCL_FILTER_NAMES.forEach(name => {
        values[name] = String(sikbVclControlValue(sikbVclFilterControl(preview, name)) || "");
    });
    const types = Object.keys(SIKB_VCL_TYPE_FILTERS).filter(name => sikbVclCheckboxValue(sikbVclFilterControl(preview, "type_" + name)));
    const diagnostics = [["diagnostic_sample_without_related", "sampleWithoutRelated"], ["diagnostic_borehole_without_coordinates", "boreholeWithoutCoordinates"], ["diagnostic_characteristic_without_gradation", "characteristicWithoutGradation"]].filter(item => sikbVclCheckboxValue(sikbVclFilterControl(preview, item[0]))).map(item => item[1]);
    preview.vars("sikb.preview.filter-state", {
        _sikbFilterState: true,
        values: values,
        types: types,
        diagnostics: diagnostics
    });
    SIKB_VCL_VALUE_SELECT_FILTERS.filter(name => !String(values[name] || "").trim()).forEach(name => resetSikbFilterValueSelects(preview, name));
    syncSikbFilterValueSelectsAll(preview);
}
function sikbLayerCharacteristicResultGroups(context) {
    const seen = {};
    const groups = {};
    (context && context.objects && context.objects.characteristics || []).map(characteristicResultDisplayInfoOf).filter(info => info.indicator && info.result && info.label).sort(compareCharacteristicResultDisplayInfo).forEach(info => {
        const key = String(info.label).toLowerCase();
        if (seen[key]) return;
        seen[key] = true;
        const group = groups[info.indicator] || (groups[info.indicator] = {
            indicator: info.indicator,
            items: []
        });
        group.items.push(info);
    });
    return Object.keys(groups).map(key => groups[key]).sort((left, right) => compareNaturalProfileCodes(left.indicator, right.indicator));
}
function sikbCharacteristicResultGroupsFromProfiles(profiles, context) {
    const seen = {};
    const groups = {};
    if (!context || !context.objectIndex) return sikbLayerCharacteristicResultGroups(context);
    (profiles || []).forEach(profile => {
        const targets = uniqueObjects([profile.borehole].concat((profile.intervals || []).map(interval => interval.target)));
        targets.forEach(target => {
            resolveCharacteristicTargets(target, context.objectIndex, context).map(characteristicResultDisplayInfoOf).filter(info => info.indicator && info.result && info.label).sort(compareCharacteristicResultDisplayInfo).forEach(info => {
                const key = String(info.label).toLowerCase();
                if (seen[key]) return;
                seen[key] = true;
                const group = groups[info.indicator] || (groups[info.indicator] = {
                    indicator: info.indicator,
                    items: []
                });
                group.items.push(info);
            });
        });
    });
    return Object.keys(groups).map(key => {
        groups[key].items.sort(compareCharacteristicResultDisplayInfo);
        return groups[key];
    }).sort((left, right) => compareNaturalProfileCodes(left.indicator, right.indicator));
}
function sikbPushValueSelectItem(groups, seen, indicator, value, content) {
    indicator = String(indicator || "").trim();
    value = String(value || "").trim();
    if (!indicator || !value) return;
    const key = (indicator + "\u0000" + value).toLowerCase();
    if (seen[key]) return;
    seen[key] = true;
    const group = groups[indicator] || (groups[indicator] = {
        indicator: indicator,
        items: []
    });
    group.items.push({
        label: value,
        result: content || value,
        resultUrn: numericUrnPartOfValue(value)
    });
}
function sikbValueSelectGroupsFromIntervals(profiles, kind, specs) {
    const seen = {};
    const groups = {};
    (profiles || []).forEach(profile => {
        (profile.intervals || []).filter(interval => interval.kind === kind).forEach(interval => specs.forEach(spec => sikbPushValueSelectItem(groups, seen, spec.indicator, spec.value(interval.target, interval))));
    });
    return Object.keys(groups).map(key => {
        groups[key].items.sort(compareCharacteristicResultDisplayInfo);
        return groups[key];
    }).filter(group => group.items.length).sort((left, right) => compareNaturalProfileCodes(left.indicator, right.indicator));
}
function sikb91LayerPropertyValueGroups(profiles) {
    const seen = {};
    const groups = {};
    (profiles || []).forEach(profile => {
        (profile.intervals || []).filter(interval => interval.kind === "Laag").forEach(interval => {
            sikb91LayerPropertyInfos(interval.target).forEach(info => sikbPushValueSelectItem(groups, seen, info.indicator, info.label, info.result));
        });
    });
    return Object.keys(groups).map(key => {
        groups[key].items.sort(compareCharacteristicResultDisplayInfo);
        return groups[key];
    }).filter(group => group.items.length).sort((left, right) => compareNaturalProfileCodes(left.indicator, right.indicator));
}
function sikbAnalysisParameterValueOf(analysis) {
    return js.get("immetingen:physicalProperty.immetingen:PhysicalProperty.immetingen:parameter", analysis) || js.get("immetingen:physicalProperty.immetingen:parameter", analysis) || js.get("physicalProperty.PhysicalProperty.parameter", analysis) || js.get("physicalProperty.parameter", analysis);
}
function sikbAnalysisValueGroups(context) {
    const seen = {};
    const groups = {};
    (context && context.objects && context.objects.analyses || []).forEach(analysis => {
        const parameterValue = sikbAnalysisParameterValueOf(analysis);
        const parameter = displayLabelOfValue(xlinkResolvedTargetsOf(parameterValue)[0] || parameterValue);
        sikbPushValueSelectItem(groups, seen, "Parameter", parameter);
    });
    return Object.keys(groups).map(key => {
        groups[key].items.sort(compareCharacteristicResultDisplayInfo);
        return groups[key];
    }).filter(group => group.items.length).sort((left, right) => compareNaturalProfileCodes(left.indicator, right.indicator));
}
function sikbAnalysisValueGroupsFromProfiles(profiles, context) {
    const seen = {};
    const groups = {};
    if (!context || !context.objects) return [];
    ensureAnalysesByTargetIndex(context);
    (profiles || []).forEach(profile => {
        const targets = uniqueObjects([profile.borehole].concat((profile.intervals || []).map(interval => interval.target)));
        const analyses = context.analysesByTargetKey ? collectByReferenceKeys(context, context.analysesByTargetKey, targets) : context.objects.analyses.filter(analysis => featureOfInterestTargetsOf(analysis, context.objectIndex).some(value => targets.some(target => objectMatchesReferenceInContext(context, target, value))));
        uniqueObjects(analyses).forEach(analysis => {
            const parameterValue = sikbAnalysisParameterValueOf(analysis);
            const parameter = displayLabelOfValue(xlinkResolvedTargetsOf(parameterValue)[0] || parameterValue);
            sikbPushValueSelectItem(groups, seen, "Parameter", parameter);
        });
    });
    return Object.keys(groups).map(key => {
        groups[key].items.sort(compareCharacteristicResultDisplayInfo);
        return groups[key];
    }).filter(group => group.items.length).sort((left, right) => compareNaturalProfileCodes(left.indicator, right.indicator));
}
function sikbFilterValueGroups(name, profiles, context) {
    if (name === "layer" && isSikb91PreviewContext(context)) return sikb91LayerPropertyValueGroups(profiles);
    if (name === "layer" || name === "characteristic") return sikbCharacteristicResultGroupsFromProfiles(profiles, context);
    if (name === "filter") {
        return sikbValueSelectGroupsFromIntervals(profiles, "Filter", [{
            indicator: "Materiaal",
            value: target => rawLabelOf(target, ["imsikb0101:filtertubeMaterial", "filtertubeMaterial"])
        },
        {
            indicator: "Diameter",
            value: target => rawLabelOf(target, ["imsikb0101:filtertubeDiameter", "filtertubeDiameter"])
        }]);
    }
    if (name === "sample") {
        return sikbValueSelectGroupsFromIntervals(profiles, "Monster", [{
            indicator: "Materiaal",
            value: target => materialLabelOf(target)
        }]);
    }
    if (name === "finishing") {
        return sikbValueSelectGroupsFromIntervals(profiles, "Afwerking", [{
            indicator: "Type",
            value: target => rawLabelOf(target, ["imsikb0101:finishingType", "finishingType"])
        },
        {
            indicator: "Materiaal",
            value: target => rawLabelOf(target, ["imsikb0101:finishingMaterial", "finishingMaterial"])
        }]);
    }
    if (name === "analysis") return profiles ? sikbAnalysisValueGroupsFromProfiles(profiles, context) : sikbAnalysisValueGroups(context);
    return [];
}
function resetSikbFilterValueSelects(preview, name) {
    const container = preview && preview.ud && preview.ud("#sikb_filter_" + name + "_indicator_results");
    const selects = container && container.qsa ? container.qsa("vcl/ui/Select") : [];
    const syncing = preview && preview.vars("sikb.preview.syncing-selects");
    preview && preview.vars("sikb.preview.syncing-selects", true);
    try {
        selects.forEach(select => sikbSetVclSelectValue(select, ""));
    } finally {
        preview && preview.vars("sikb.preview.syncing-selects", syncing || false);
    }
    preview && preview.vars(sikbFilterSelectStateKey(name), {});
    preview && preview.vars(sikbFilterSelectExpressionKey(name), "");
}
function resetSikbFilterValueSelectsAll(preview) {
    SIKB_VCL_VALUE_SELECT_FILTERS.forEach(name => resetSikbFilterValueSelects(preview, name));
}
function updateSikbFilterValueSelects(action, preview, name, groups) {
    const container = action.ud("#sikb_filter_" + name + "_indicator_results");
    if (!container) return;
    const Group = req("vcl/ui/Group");
    const Element = req("vcl/ui/Element");
    const Select = req("vcl/ui/Select");
    container.destroyControls && container.destroyControls();
    new Element({
        parent: container,
        classes: "header",
        content: "Waarden"
    });
    (groups || []).forEach(group => {
        const control = new Group({
            parent: container,
            classes: "sikb-filter-indicator-result"
        });
        new Element({
            parent: control,
            classes: "header",
            content: group.indicator
        });
        const select = new Select({
            parent: control,
            options: sikbSelectOptionsForItems(group.items),
            value: "",
            onChange() {
                if (preview.vars("sikb.preview.syncing-selects") || preview.vars("sikb.preview.updating-select-options")) return;
                appendSikbFilterInputTerm(preview, this.vars("sikb.filter.name"), sikbSelectOptionLabelForValue(this, sikbVclSelectValue(this)), this.vars("sikb.filter.indicator"));
            }
        });
        select.vars("sikb.filter.name", name);
        select.vars("sikb.filter.indicator", group.indicator);
        sikbStoreSelectFilterOptions(select, group.items);
    });
    syncSikbFilterValueSelects(preview, name);
}
function updateSikbFilterValueSelectsAll(action, preview, profiles, context) {
    SIKB_VCL_VALUE_SELECT_FILTERS.forEach(name => updateSikbFilterValueSelects(action, preview, name, sikbFilterValueGroups(name, profiles, context)));
}
function sikbLargeFilterValueGroups(name, context) {
    if(name === "analysis") return sikbAnalysisValueGroups(context);
    if(name === "layer" || name === "characteristic") return sikbLayerCharacteristicResultGroups(context);
    const collection = {
        filter: ["filters", "Filter"],
        sample: ["samples", "Monster"],
        finishing: ["finishings", "Afwerking"]
    }[name];
    const intervals = (context.objects[collection[0]] || []).map(target => ({ target: target, kind: collection[1] }));
    return sikbFilterValueGroups(name, [{ intervals: intervals }], context);
}
function scheduleSikbLargeFilterSuggestions(action, preview) {
    const state = preview.vars("sikb.preview.render-state");
    if(!state || !state.suggestionsDeferred || state.suggestionsScheduled) return;
    state.suggestionsScheduled = true;
    let index = 0;
    const run = () => {
        if(preview.vars("sikb.preview.render-state") !== state) return;
        const name = SIKB_VCL_VALUE_SELECT_FILTERS[index++];
        updateSikbFilterValueSelects(action, preview, name,
            sikbLargeFilterValueGroups(name, state.context));
        if(index < SIKB_VCL_VALUE_SELECT_FILTERS.length) setTimeout(run, 0);
    };
    setTimeout(run, 0);
}
function indexSikbFilterValueGroups(groups) {
    return (groups || []).reduce((acc, group) => {
        acc[group.indicator] = group;
        return acc;
    },
    {});
}
function selectedSikbFilterStateFor(preview, name) {
    return mergeSikbFilterSelectState(
    mergeSikbFilterSelectState({},
    preview.vars(sikbFilterSelectStateKey(name)) || {}), collectSikbFilterSelectState(preview, name));
}
function updateSikbFacetedFilterValueSelects(preview, renderState) {
    printSikbFilterDebug(preview, "facet entry", {
        hasPreview: !!preview,
        hasRenderState: !!renderState,
        hasMatches: !!(renderState && renderState.matches),
        updating: !!(preview && preview.vars("sikb.preview.updating-select-options"))
    });
    if (!preview || !renderState || !renderState.matches || preview.vars("sikb.preview.updating-select-options")) return;
    const profiles = renderState.matches.map(entry => entry.profile);
    preview.vars("sikb.preview.updating-select-options", true);
    try {
        SIKB_VCL_VALUE_SELECT_FILTERS.forEach(name => {
            const selected = selectedSikbFilterStateFor(preview, name);
            const groups = indexSikbFilterValueGroups(sikbFilterValueGroups(name, profiles, renderState.context));
            sikbFilterSelectsFor(preview, name).forEach(select => {
                const indicator = select.vars("sikb.filter.indicator");
                if (selected[indicator] && selected[indicator].length) {
                    printSikbFilterDebug(preview, "skip selected " + name + " / " + indicator, {
                        name,
                        indicator,
                        selected: selected[indicator],
                        profiles: profiles.length
                    });
                    return;
                }
                const group = groups[indicator] || {
                    items: []
                };
                sikbSetVclSelectOptions(select, group.items || []);
                printSikbFacetedSelectOptions(preview, select);
                sikbSetVclSelectValue(select, "");
            });
        });
    } finally {
        preview.vars("sikb.preview.updating-select-options", false);
    }
    syncSikbFilterValueSelectsAll(preview);
}
function setupSikbPreviewVclFilters(action, preview, profiles, stats, context, progressive) {
    const html = action.ud("#sikb_preview_html");
    html && html.setVisible(true);
    const filterPanel = action.ud("#sikb_preview_filter_panel");
    const root = preview.up("Tabs<Document>:root");
    if(!root.vars(["sikb.preview.filterSidebarNode"])) {
        filterPanel.setVisible(true);
    }
    if(progressive) {
        SIKB_VCL_VALUE_SELECT_FILTERS.forEach(name => updateSikbFilterValueSelects(action, preview, name, []));
    } else {
        updateSikbFilterValueSelectsAll(action, preview, profiles, context);
    }
    const statsText = stats.map(item => js.sf("%d %s", item.count, item.label)).join("   ");
    const statsElement = action.ud("#sikb_filter_stats");
    statsElement && statsElement.setContent(statsText || "");
    updateSikbPreviewFilterStateFromVcl(preview);
}
function clearSikbPreviewVclFilters(preview) {
    SIKB_VCL_FILTER_NAMES.forEach(name => sikbSetVclControlValue(sikbVclFilterControl(preview, name), name === "sort" ? "name" : ""));
    resetSikbFilterValueSelectsAll(preview);
    Object.keys(SIKB_VCL_TYPE_FILTERS).forEach(name => sikbSetVclCheckboxValue(sikbVclFilterControl(preview, "type_" + name), true));
    ["diagnostic_sample_without_related", "diagnostic_borehole_without_coordinates", "diagnostic_characteristic_without_gradation"].forEach(name => sikbSetVclCheckboxValue(sikbVclFilterControl(preview, name), false));
    updateSikbPreviewFilterStateFromVcl(preview);
    applySikbPreviewFilters(preview);
}
function sikbPreviewLabelOf(value) {
    const raw = textOf(value) || normalizedReference(value);
    if (!raw) return "";

    const urn = String(raw).replace(/^urn:/i, "urn:");
    if (urn.indexOf("urn:") === 0) {
        const resolved = js.nameOf(urn);
        if (resolved && resolved !== urn && resolved !== "[object Object]") {
            return String(resolved).replace(/\s*\(urn:[^)]+\)\s*$/, "");
        }
    }
    return String(raw);
}
function sikbPreviewValueOf(obj, keys) {
    return keys.map(key => js.get(key, obj)).map(sikbPreviewLabelOf).filter(Boolean)[0] || "";
}
function renderSikbProjectSummaryContent(context, profileTitle, fallbackText, registry) {
    const project = context && context.objects && context.objects.projects && context.objects.projects[0];
    if (!project) {
        return [js.sf("<strong>%H</strong>", profileTitle), js.sf("<span class='sikb-summary-value'>%H</span>", fallbackText)].join("<span class='sikb-preview-separator'>·</span>");
    }
    const title = sikbPreviewValueOf(project, ["imsikb0101:name", "name", "imsikb0101:reportNumber", "reportNumber", "imsikb0101:projectCode", "projectCode", "imsikb0101:assignmentCode", "assignmentCode"]) || profileTitle;
    const parts = [
    sikbPreviewValueOf(project, ["imsikb0101:projectCode", "projectCode", "imsikb0101:assignmentCode", "assignmentCode"]), sikbPreviewValueOf(project, ["imsikb0101:projectType", "projectType"]), sikbPreviewValueOf(project, ["imsikb0101:investigationReason", "investigationReason"]), sikbPreviewValueOf(project, ["imsikb0101:phase", "phase"]), sikbPreviewValueOf(project, ["imsikb0101:reportDate", "reportDate"])].filter(Boolean).filter((part, index, arr) => arr.indexOf(part) === index);
    return [js.sf("<strong class='profile-clickable'%s>%H</strong>", sikbInstanceAttrs(registry, project, title), title)].concat((parts.length ? parts : [fallbackText]).map(part => js.sf("<span class='sikb-summary-value'>%H</span>", part))).join("<span class='sikb-preview-separator'>·</span>");
}
function renderSikbProjectSummary(context, profileTitle, fallbackText, registry) {
    return renderSikbPreviewHeader(context, profileTitle, fallbackText, registry);
}
function renderSikbPreviewHeader(context, profileTitle, fallbackText, registry) {
    return "<div class='sikb-preview-header'><span class='sikb-preview-header-summary'>" +
        renderSikbProjectSummaryContent(context, profileTitle, fallbackText, registry) + "</span></div>";
}
function setSikbPreviewFiltersVisible(component, visible) {
	const root = component.up("Tabs<Document>:root") || component.up(":root") || component;
	const popup = root.qs("#popup-sikb-preview-filters");
	const panel = root.qs("#sikb_preview_filter_panel");
	const toggle = root.qs("#toggle-sikb-preview-filters");
    visible = visible === true;
    if(root.vars(["sikb.preview.filterSidebarNode"])) {
        panel && panel.setVisible(visible);
    } else if(!visible && popup) {
        popup.close();
    }
    toggle && toggle.setState && toggle.setState(visible);
    return visible;
}
function toggleSikbPreviewFilterLocation(button) {
    const root = button.up("Tabs<Document>:root");
    const panel = root && root.qs("#sikb_preview_filter_panel");
    const popup = root && root.qs("#popup-sikb-preview-filters");
    const sidebarNode = root && root.vars(["sikb.preview.filterSidebarNode"]);
    if(!panel || !popup) return false;

    if(sidebarNode) {
        const visible = panel.isVisible();
        panel.setParent(popup);
        panel.removeClass("sikb-filter-sidebar");
        panel.setVisible(true);
        sidebarNode.destroy();
        root.vars("sikb.preview.filterSidebarNode", null);
        if(visible) {
            button.setPressed(true);
            popup.popup({ origin: button._origin || "bottom-left", dy: 4 }, button,
                () => button.setPressed(false));
        }
        setSikbPreviewFiltersVisible(button, visible);
        return true;
    }

    const importNode = button.app().qs("#node_import");
    const tree = importNode && importNode.getParent();
    if(!tree || !importNode.getTree || importNode.getTree() !== tree) return false;
    const visible = popup.isVisible();
    if(visible) popup.close();
    const node = new Node(root);
    node.set({
        name: "sikb_preview_filter_sidebar",
        classes: "root-invisible no-select sikb-filter-sidebar-node",
        expandable: true,
        expanded: true,
        parent: tree,
        index: importNode.getIndex() + 1
    });
    panel.setParent(node);
    panel.addClass("sikb-filter-sidebar");
    panel.setVisible(visible);
    root.vars("sikb.preview.filterSidebarNode", node);
    setSikbPreviewFiltersVisible(button, visible);
    if(visible) scheduleSikbLargeFilterSuggestions(button, root.qs("#preview"));
    return true;
}
function initializeSikbProfileLayout(preview, profiles) {
    if(!preview || !profiles.length || preview.vars("sikb.preview.layout-initialized")) return;
    preview.vars("sikb.preview.layout-initialized", true);
    const root = preview.up("Tabs<Document>:root");
    if(!root || root.vars(["sikb.profile.layoutChosen"])) return;
    const choice = root.vars(["sikb.profile.layout"]) || { direction: "horizontal", count: 3 };
    const count = Number(choice.count || choice.columns || 3);
    if(choice.direction !== "vertical" && Number.isFinite(count) && count > profiles.length) {
        root.vars("sikb.profile.layout", { direction: "horizontal", count: profiles.length });
        syncSikbProfileLayoutOptions(root);
    }
}
function sikbProfileLayoutOf(preview) {
    const root = preview && preview.up && preview.up("Tabs<Document>:root");
    const choice = root && root.vars(["sikb.profile.layout"]) || { direction: "horizontal", count: 3 };
    const direction = choice.direction === "vertical" ? "vertical" : "horizontal";
    const node = sikbPreviewContentNodeOf(preview);
    const viewport = node && node.querySelector(".sikb-profile-zoom-viewport");
    const state = preview && preview.vars("sikb.preview.render-state");
    const sample = state && state.matches && state.matches.slice(0, 8) || [];
    const averageHeight = sample.length ? sample.reduce((sum, entry) =>
        sum + sikbProfilePlaceholderHeight(entry.profile), 0) / sample.length : 580;
    const width = Math.max(1, (viewport && viewport.clientWidth || 1280) - 64);
    const height = Math.max(1, (viewport && viewport.clientHeight || 800) - 32);
    const count = choice.count === "auto" ? Math.max(1, Math.min(5, Math.floor(
        direction === "horizontal" ? width / 360 : height / 340))) :
        Math.max(1, Math.min(5, Number(choice.count || choice.columns || 3)));
    const aspect = averageHeight / 640;
    const automatic = direction === "horizontal" ?
        Math.round(height / (width / count * aspect)) :
        Math.round(width / (height / count / aspect));
    const other = Math.max(1, Math.min(5, automatic));
    return direction === "horizontal" ? { columns: count, rows: other, direction: direction } :
        { columns: other, rows: count, direction: direction };
}
function syncSikbShortUrnOption(root) {
    const enabled = root.vars(["sikb.botova.showShortUrnCodes"]) === true;
    root.syncClass("sikb-show-short-urn-codes", enabled);
    const button = root.qs("#sikb-short-urn-codes");
    if(button) button.setSelected(enabled);
}
function sikbTestingList(root) {
    const view = root.qs("#sikb-testing-view");
    const container = view && view.vars(["sikb.testing.container"]);
    return container && container.qs("#list");
}
function syncSikbOptionsMenu(root) {
    const popup = root.qs("#popup-document-options");
    if(!popup) return;
    const tab = root.qs("#tabs-sections").getSelectedControl(1);
    const profiles = tab === root.qs("#tab-preview");
    const testing = tab === root.qs("#tab-sikb-testing");
    const validation = String((root.vars(["parser-document-result"]) || {}).type || "")
        .startsWith("sikb/validatieresultaat/");
    const following = root.vars(["document.sourceIdentity.followEditor"]) === true;
    popup.getControls().forEach(control => {
        if(control.hasClass && control.hasClass("sikb-profile-only")) {
            control.setVisible(profiles && !validation &&
                (!control.hasClass("sikb-unrelated-only") || following));
        }
    });
    const follow = popup.ud("#toggle-document-follow-source-option");
    if(follow) follow.setVisible(profiles && !validation);
    const shortUrn = popup.ud("#sikb-short-urn-codes");
    if(shortUrn) shortUrn.setVisible(!validation &&
        (tab === root.qs("#tab-data") || testing));
    const list = testing && sikbTestingList(root);
    if(testing) {
        const rowHeight = popup.ud("#document-row-height-options");
        if(!rowHeight) return;
        rowHeight.setVisible(!!list);
        const height = list && (root.vars(["sikb.testing.rowHeight"]) || list.getRowHeight());
        [1, 2, 3].forEach(lines => {
            const choice = popup.ud("#document-row-height-" + lines);
            if(choice) choice.setSelected(!!height && Math.max(1, Math.min(3, Math.round(height / 23))) === lines);
        });
    }
}
function setSikbTestingRowHeight(root, lines) {
    const list = sikbTestingList(root);
    if(!list) return;
    const height = lines * 23;
    const view = root.qs("#sikb-testing-view");
    root.vars("sikb.testing.rowHeight", height);
    view.vars("sikb.testing.rowHeight", height);
    view.vars(["sikb.testing.container"]).vars("sikb.testing.rowHeight", height);
    list.vars("document.data.rowHeight", height);
    list.getNode().style.setProperty("--document-data-row-height", height + "px");
    list.getNode().style.setProperty("--document-data-lines", lines);
    list.syncClass("document-data-multiline", lines > 1);
    list.setRowHeight(height);
    syncSikbOptionsMenu(root);
}
function sikbTestingRowHeightShortcut(root, evt) {
    if(evt.defaultPrevented || evt.isComposing || evt.repeat) return;
    // The produced character changes with Option; the physical number key does not.
    const match = /^Digit([123])$/.exec(evt.code);
    if(!match) return;
    const target = evt.target;
    const node = root.getNode();
    if(target === node.ownerDocument.body) {
        const viewers = root.app().qsa("Tabs<Document>:root").filter(viewer => viewer.isShowing());
        if(viewers.length !== 1 || viewers[0] !== root) return;
    } else if(!node.contains(target)) {
        return;
    } else {
        const container = root.qs("#sikb-testing-view").vars(["sikb.testing.container"]);
        const filter = container && container.qs("#q");
        if((!filter || target !== filter.getNode()) &&
            target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false']), .ace_editor")) return;
    }
    evt.preventDefault();
    return Number(match[1]);
}
function syncSikbTechnicalOptions(popup, altKey) {
    const controls = ["#sikb-technical-options-separator", "#toggle-document-console-option",
        "#button-ace-settings"].map(selector => popup.ud(selector));
    controls.forEach(control => {
        if(!control) return;
        control.setIndex(popup.getControls().length - 1);
        control.setVisible(altKey === true);
    });
}
function sikbUnrelatedProfileMode(root) {
    const mode = root.vars(["sikb.profile.unrelatedMode"]);
    return mode === "none" || mode === "dim" || mode === "hide" ? mode :
        root.vars(["sikb.profile.dimUnrelated"]) === true ? "dim" : "none";
}
function applySikbUnrelatedProfileMode(root, grid, selected) {
    if(!grid) return;
    const mode = sikbUnrelatedProfileMode(root);
    grid.classList.toggle("dim-unrelated", selected && mode === "dim");
    grid.classList.toggle("hide-unrelated", selected && mode === "hide");
}
function syncSikbProfileLayoutOptions(root) {
    const layout = root.vars(["sikb.profile.layout"]) || { direction: "horizontal", count: 3 };
    const selectedCount = layout.count || layout.columns || 3;
    ["auto"].concat(SIKB_PROFILE_LAYOUT_COUNTS).forEach(count => {
        ["horizontal", "vertical"].forEach(direction => {
            const button = root.qs("#sikb-profile-layout-" + direction + "-" + count);
            button && button.setSelected((layout.direction || "horizontal") === direction &&
                (count === "auto" ? selectedCount === "auto" : Number(selectedCount) === count));
        });
    });
    const mode = sikbUnrelatedProfileMode(root);
    ["none", "dim", "hide"].forEach(value => {
        const button = root.qs("#sikb-unrelated-profiles-" + value);
        button && button.setSelected(value === mode);
    });
}
function setSikbUnrelatedProfileMode(root, mode) {
    const previous = sikbUnrelatedProfileMode(root);
    root.vars("sikb.profile.unrelatedMode", mode);
    syncSikbProfileLayoutOptions(root);
    const preview = root.qs("#preview");
    const grid = preview && sikbPreviewGridOf(preview);
    const selected = !!(root.vars(["sikb.profile.selectedIndices"]) || []).length ||
        !!root.vars(["sikb.profile.selectedGuid"]);
    applySikbUnrelatedProfileMode(root, grid, selected);
    if(grid && previous !== mode && (previous === "hide" || mode === "hide")) {
        updateSikbProfileGridColumns(preview);
        attachSikbProfileZoom(preview);
        restoreSikbCurrentProfile(preview);
    }
}
function setSikbProfileLayout(root, direction, count) {
    root.vars("sikb.profile.layoutChosen", true);
    root.vars("sikb.profile.layout", { direction: direction, count: count });
    syncSikbProfileLayoutOptions(root);
    const preview = root.qs("#preview");
    if (!preview) return;
    updateSikbProfileGridColumns(preview);
    attachSikbProfileZoom(preview);
    const node = sikbPreviewContentNodeOf(preview);
    const zoom = node && node._sikbProfileZoom;
    const state = preview.vars("sikb.preview.render-state");
    const layout = sikbProfileLayoutOf(preview);
    if (zoom && zoom.fitLayout(layout.columns, layout.rows, layout.direction) && state) state.layoutApplied = true;
}
function sikbProfileLayoutHotkeys() {
    return SIKB_PROFILE_LAYOUT_COUNTS.reduce((hotkeys, count) => {
        const keyCode = 48 + count;
        hotkeys.push("Alt+Cmd+" + keyCode, "Shift+Alt+Cmd+" + keyCode);
        return hotkeys;
    }, []);
}
function setSikbProfileLayoutFromHotkey(root, evt) {
    const tab = root && root.qs("#tab-preview");
    const count = evt && evt.keyCode - 48;
    if(!root || !root.isShowing() || !tab || !tab.isVisible() || !tab.isSelected() ||
        SIKB_PROFILE_LAYOUT_COUNTS.indexOf(count) === -1) return false;
    evt.preventDefault();
    setSikbProfileLayout(root, evt.shiftKey ? "vertical" : "horizontal", count);
    return true;
}
function updateSikbProfileGridColumns(preview) {
    const node = sikbPreviewContentNodeOf(preview);
    const grid = node && node.querySelector(".sikb-profile-grid");
    if (!grid) return;
    const renderState = preview.vars("sikb.preview.render-state");
    const visibleCount = renderState && renderState.matches.length || grid.children.length;
    const columns = visibleCount === 1 ? 1 : sikbProfileLayoutOf(preview).columns;
    grid.style.gridTemplateColumns = "repeat(" + columns + ",minmax(0,1fr))";
    grid.classList.toggle("single-profile", columns === 1);
    grid.classList.toggle("two-cols", columns > 1);
    refreshSikbProfileZoom(preview);
}
function watchSikbProfileGridColumns(preview) {
    const previous = preview.vars("sikb.preview.resize-observer");
    previous && previous.disconnect && previous.disconnect();
    updateSikbProfileGridColumns(preview);
    const node = preview.getNode && preview.getNode();
    if (node && typeof ResizeObserver !== "undefined") {
        const observer = new ResizeObserver(() => {
            updateSikbProfileGridColumns(preview);
            const state = preview.vars("sikb.preview.render-state");
            const content = sikbPreviewContentNodeOf(preview);
            const zoom = content && content._sikbProfileZoom;
            const layout = sikbProfileLayoutOf(preview);
            if (state && state.layoutApplied && zoom) zoom.refitLayout(layout.columns, layout.rows, layout.direction);
        });
        observer.observe(node);
        preview.vars("sikb.preview.resize-observer", observer);
    } else {
        preview.vars("sikb.preview.resize-observer", null);
    }
}
function renderSikbPreviewPending(action) {
    const preview = action.ud("#preview");
    const previewHtml = action.ud("#sikb_preview_html") || preview;
    const filterPanel = action.ud("#sikb_preview_filter_panel");
    const filterStats = action.ud("#sikb_filter_stats");
    const filterCount = action.ud("#sikb_filter_count");
    const filterHeader = action.ud("#sikb_filter_header");
    if (!preview || !previewHtml) return;
    const previewHtmlNode = previewHtml.getNode && previewHtml.getNode();
    previewHtmlNode && previewHtmlNode._sikbProfileZoom && previewHtmlNode._sikbProfileZoom.destroy && previewHtmlNode._sikbProfileZoom.destroy();
    preview.addClass("sikb-profiles");
    preview.addClass("shrink");
    preview.vars("sikb.preview.html", previewHtml);
    preview.vars("sikb.preview.instances", {});
    detachSikbPreviewLazyLoading(preview);
    preview.vars("sikb.preview.render-state", null);
    if (sikbPreviewUseVclFilters(preview)) {
        filterStats && filterStats.setContent("");
        filterCount && filterCount.setContent("Weergave voorbereiden...");
        filterHeader && filterHeader.setContent("Weergave voorbereiden...");
    } else {
        filterPanel && filterPanel.hide();
    }
    previewHtml.setContent(["<div class='sikb-profile-preview sikb-profile-preview-pending'>", "<div class='sikb-profile-loading'>", "<b>Weergave voorbereiden</b>", "<span>De eerste gegevens worden zo geladen.</span>", "</div>", "</div>"].join(""));
}
function updateSikbPreviewProgress(action, title, detail) {
    const preview = action.ud("#preview");
    const previewHtml = action.ud("#sikb_preview_html") || preview;
    if (!previewHtml) return;
    previewHtml.setContent("<div class='sikb-profile-preview sikb-profile-preview-pending'><div class='sikb-profile-loading'><b>" + title + "</b><span>" + detail + "</span></div></div>");
}
function yieldSikbPreviewPaint() {
    return new Promise(resolve => {
        if (typeof window !== "undefined" && window.requestAnimationFrame instanceof Function) {
            window.requestAnimationFrame(() => setTimeout(resolve, 0));
        } else {
            setTimeout(resolve, 0);
        }
    });
}
function scheduleSikbPreviewWork(component, key, callback) {
    const schedule = () => {
        const run = () => callback();
        if (typeof window !== "undefined" && window.requestIdleCallback instanceof Function) {
            window.requestIdleCallback(run, {
                timeout: 120
            });
        } else if (typeof window !== "undefined" && window.requestAnimationFrame instanceof Function) {
            window.requestAnimationFrame(() => setTimeout(run, 0));
        } else {
            setTimeout(run, 0);
        }
    };
    if (component && component.setTimeout instanceof Function) {
        component.setTimeout(key, () => {
            if (component.nextTick instanceof Function) {
                component.nextTick(schedule);
            } else {
                schedule();
            }
        },
        35);
    } else {
        schedule();
    }
}
async function renderSikbPreview(action, result, isCurrent) {
    const started = Date.now();
    const timeline = [];
    const addTimingStep = (name, stepStarted) => {
        const ended = Date.now();
        const step = {
            name: name,
            at: stepStarted - started,
            end: ended - started,
            duration: ended - stepStarted
        };
        timeline.push(step);
        logSikbTimingEvent("preview", step);
        return step.duration;
    };
    const collectStarted = Date.now();
    const xml = result && (result.view || result.xml || result);
    const version = SikbProfiles.sikbVersionOf(result, xml);
    const canShowSampleTesting = !legacySikbVersionOf(xml) &&
        (isNaN(version) || version > 10);
    const sharedContext = canShowSampleTesting ? createSikbObjectContext(result) : null;
    const progressive = largeSikbProfilePreview(result, sharedContext);
    if (sharedContext && !sharedContext.measurementPoints.length) {
        updateSikbPreviewProgress(action, "Toetsresultaten koppelen", "Monsters en analyses worden voorbereid.");
        await yieldSikbPreviewPaint();
        if (isCurrent && !isCurrent()) return false;
    }
    const sampleTestingReport = sharedContext &&
        !sharedContext.measurementPoints.length ?
        collectSikbSampleTestingReport(result, sharedContext, action) : null;
    if (sampleTestingReport) {
        updateSikbPreviewProgress(action, "Toetsresultaten weergeven", sampleTestingReport.rows.length + " monsters verwerkt.");
        await yieldSikbPreviewPaint();
        if (isCurrent && !isCurrent()) return false;
    }
    const collection = sampleTestingReport ? {
        profiles: [], context: sharedContext, timing: { sampleTestingFastPath: true }
    } : collectBoreholeProfiles(result, { deferIntervals: progressive });
    const collectDuration = addTimingStep("collectProfiles", collectStarted);
    const profiles = collection.profiles;
    const sourceGuidsStarted = Date.now();
    if(!sampleTestingReport) {
        if(progressive) collection.context.deferGuids = true;
        else assignSikbProfileSourceGuids(profiles, collection.context);
    }
    const sourceGuidsDuration = addTimingStep("sourceGuids", sourceGuidsStarted);
    const statsStarted = Date.now();
    const stats = sampleTestingReport ? [] : collectSikbPreviewStats(collection.context, profiles);
    const statsDuration = addTimingStep("stats", statsStarted);
    const preview = action.ud("#preview");
    const previewHtml = action.ud("#sikb_preview_html") || preview;
    const registry = {
        count: 0,
        items: {}
    };
    const patternScope = soilPatternScopeFor(preview);
    const legacy = collection.context && collection.context.legacy;
    const descriptionNorm = sampleTestingReport ? null : SikbProfiles.descriptionNormOf(result, collection.context);
    if (sampleTestingReport) {
        const panel = action.ud("#sikb_preview_filter_panel");
        panel && panel.hide();
        preview.addClass("sikb-profiles");
        preview.addClass("shrink");
        preview.vars("sikb.preview.html", previewHtml);
        preview.vars("sikb.preview.instances", registry.items);
        preview.vars("sikb.preview.render-state", null);
        detachSikbPreviewLazyLoading(preview);
        const resizeObserver = preview.vars("sikb.preview.resize-observer");
        resizeObserver && resizeObserver.disconnect && resizeObserver.disconnect();
        preview.vars("sikb.preview.resize-observer", null);
        const initialSampleTestingFilterState = sampleTestingFilterState(null);
        preview.vars("sikb.sample-testing.report", sampleTestingReport);
        preview.vars("sikb.sample-testing.context", collection.context);
        preview.vars("sikb.sample-testing.registry", registry);
        preview.vars("sikb.sample-testing.filter-state", initialSampleTestingFilterState);
        const resource = action.vars instanceof Function && action.vars(["resource"]);
        const isBotovaInput = isBotovaInputResource(resource, resource && documentNameFor(action));
        const inputNode = isBotovaInput && action.up instanceof Function &&
            action.up("vcl/ui/Node-closeable");
        previewHtml.setContent(renderSikbSampleTestingReport(sampleTestingReport, collection.context, registry,
            initialSampleTestingFilterState, inputNode ? renderBotovaTestingOverview(inputNode) : undefined));
        attachSikbSampleTestingFilters(preview);
        printSikbTiming(action, "preview:sample-testing", {
            total: Date.now() - started,
            timeline: timeline,
            collectProfiles: collectDuration,
            collectDetails: collection.timing,
            stats: statsDuration,
            samples: sampleTestingReport.rows.length,
            testedSamples: sampleTestingReport.testedRows.length,
            linkStats: sampleTestingReport.linkStats
        });
        return sampleTestingReport.rows.length;
    }
    initializeSikbProfileLayout(preview, profiles);
    const profileTitle = profiles.length === 1 ? "1 Meetpunt-profiel" : js.sf("%d Meetpunt-profielen", profiles.length);
    const emptyText = "Geen meetpunten gevonden.";
    const fallbackSummary = profiles.length ? "SVG-weergave op basis van profiel-, laag-, filter-, afwerking- en monsterintervallen." : emptyText;
    preview.addClass("sikb-profiles");
    preview.addClass("shrink");
    preview.vars("sikb.preview.instances", registry.items);
    if (sikbPreviewUseVclFilters(preview)) {
        setupSikbPreviewVclFilters(action, preview, profiles, stats, collection.context, progressive);
    } else {
        const panel = action.ud("#sikb_preview_filter_panel");
        panel && panel.hide();
    }
    const setContentStarted = Date.now();
    const placeholderStarted = sikbProfileNow();
    const placeholderHtml = profiles.length ? renderSikbProfileSourceBookmarks(profiles, collection.context) : "";
    const placeholderMarkupMs = sikbProfileNow() - placeholderStarted;
    const content = [renderSikbPreviewHeader(collection.context, profileTitle, fallbackSummary, registry), "<div class='sikb-profile-layout'><div class='sikb-profile-zoom-viewport'><div class='sikb-profile-zoom-content'><div class='sikb-profile-preview'>", "<svg class='sikb-profile-defs' width='0' height='0' aria-hidden='true'><defs>", renderSoilPatternDefs(patternScope), "</defs></svg>", sikbPreviewUseVclFilters(preview) ? "" : renderSikbPreviewFilterControls(profiles, stats), profiles.length ? js.sf("<div class='%s'>%s</div>", profiles.length === 1 ? "sikb-profile-grid single-profile" : "sikb-profile-grid", placeholderHtml) : "", profiles.length ? "<div class='sikb-profile-sentinel' data-sikb-profile-sentinel></div>" : "", "</div></div>", js.sf("<div class='sikb-profile-scroll-proxy' tabindex='0' aria-label='%H'><div class='sikb-profile-scroll-spacer'></div></div>", sikbLocale("-profile-scroll.label")), "</div>", renderSikbProfileLegend(descriptionNorm, profiles), "</div>"].join("");
    const contentMarkupMs = sikbProfileNow() - placeholderStarted - placeholderMarkupMs;
    const insertStarted = sikbProfileNow();
    previewHtml.setContent(content);
    logSikbProfileTiming("initial frames", {
        profiles: profiles.length,
        placeholderMarkupMs: placeholderMarkupMs,
        contentMarkupMs: contentMarkupMs,
        insertMs: sikbProfileNow() - insertStarted
    });
    const setContentDuration = addTimingStep("setContent", setContentStarted);
    const postRenderStarted = Date.now();
    preview.vars("sikb.preview.render-state", {
        profiles: profiles,
        context: collection.context,
        matches: [],
        rendered: 0,
        initialBatchSize: SIKB_PREVIEW_INITIAL_BATCH_SIZE,
        batchSize: SIKB_PREVIEW_BATCH_SIZE,
        registry: registry,
        patternScope: patternScope,
        descriptionNorm: descriptionNorm,
        scrollNode: previewHtml.getNode && previewHtml.getNode(),
        previewHtml: previewHtml,
        progressive: progressive,
        suggestionsDeferred: progressive,
        initialFrames: true,
        preparation: { phase: "intervals", index: 0, claims: Object.create(null) }
    });
    attachSikbPreviewLazyLoading(preview, previewHtml);
    watchSikbProfileGridColumns(preview);
    attachSikbPreviewFilters(preview);
    const cardsStarted = Date.now();
    const ready = scheduleSikbPreviewApplyFilters(preview);
    if(progressive) ready.then(() => scheduleSikbProfilePreparation(preview));
    const cardsDuration = addTimingStep("cards", cardsStarted);
    const postRenderDuration = addTimingStep("postRender", postRenderStarted);
    printSikbTiming(action, "preview", {
        total: Date.now() - started,
        timeline: timeline,
        collectProfiles: collectDuration,
        collectDetails: collection.timing,
        sourceGuids: sourceGuidsDuration,
        stats: statsDuration,
        cards: cardsDuration,
        setContent: setContentDuration,
        postRender: postRenderDuration,
        profiles: profiles.length
    });
    return ready.then(() => profiles.length);
}
function cancelSikbPreview(component) {
    const preview = component && component.ud && component.ud("#preview");
    if(!preview) return;
    const pending = preview.vars("sikb.preview.pending");
    pending && pending.resolve(false);
    preview.vars("sikb.preview.pending", null);
    preview.vars("sikb.preview.rendered", null);
    preview.vars("sikb.preview.render-token", null);
    detachSikbPreviewLazyLoading(preview);
    preview.vars("sikb.preview.render-state", null);
}
function invalidateSikbPreview(component) {
    const tab = component && component.ud && component.ud("#tab-preview");
    cancelSikbPreview(component);
    if (tab && tab.isSelected instanceof Function && tab.isSelected()) {
        renderSikbPreviewOnce(component);
    }
}
function renderSikbPreviewOnce(component) {
    const root = component.up("Tabs<Document>:root") || component;
    const result = root.vars(["parser-document-result"]) || {};
    if(String(result.type || "").startsWith("sikb/validatieresultaat/")) {
        cancelSikbPreview(component);
        return Promise.resolve(renderSikbValidationPreview(component, result));
    }
    const preview = component.ud("#preview");
    const currentContent = sikbPreviewContentNodeOf(preview);
    const pendingOrError = currentContent && currentContent.querySelector(".sikb-profile-preview-pending,.sikb-profile-preview-error");
    const currentProfileContent = currentContent && currentContent.querySelector(".sikb-profile-grid,.sikb-sample-testing-report");
    if (!preview || (preview.vars("sikb.preview.rendered") === result && !pendingOrError && currentProfileContent)) {
        const pending = preview && preview.vars("sikb.preview.pending");
        return pending ? pending.promise : Promise.resolve(0);
    }
    const existing = preview.vars("sikb.preview.pending");
    if(existing && existing.result === result) return existing.promise;
    cancelSikbPreview(component);
    preview.vars("sikb.preview.rendered", result);
    const token = {};
    const pending = { result: result };
    pending.promise = new Promise(resolve => { pending.resolve = resolve; });
    preview.vars("sikb.preview.pending", pending);
    preview.vars("sikb.preview.render-token", token);
    renderSikbPreviewPending(component);
    const complete = value => {
        if(preview.vars("sikb.preview.pending") === pending) preview.vars("sikb.preview.pending", null);
        pending.resolve(value);
    };
    const failed = e => {
        if(preview.vars("sikb.preview.render-token") === token) {
            preview.vars("sikb.preview.rendered", null);
            const previewHtml = component.ud("#sikb_preview_html") || preview;
            previewHtml.setContent("<div class='sikb-profile-preview-error'>Weergave kon niet worden opgebouwd</div>");
        }
        console.error("[Document.sikb] render preview failed", e);
        complete(false);
    };
    scheduleSikbPreviewWork(component, "render-sikb-preview", () => {
        if (preview.vars("sikb.preview.render-token") !== token || root.vars(["parser-document-result"]) !== result) {
            return complete(false);
        }
        try {
            Promise.resolve(renderSikbPreview(component, result, () => preview.vars("sikb.preview.render-token") === token && root.vars(["parser-document-result"]) === result)).then(complete, failed);
        } catch(e) { failed(e); }
    });
    return pending.promise;
}
function sikbValidationValue(object, names) {
    const wanted = names.map(name => String(name).toLowerCase());
    const key = Object.keys(object || {}).filter(name =>
        wanted.indexOf(sikbSummaryLocalName(name)) !== -1)[0];
    return key === undefined ? "" : textOf(object[key]);
}
const botovaDataRows = new WeakMap();
function botovaDataLabel(key) {
    return sikbLocale("-botova-data." + key);
}
function markBotovaShortUrnCodes(escapedText) {
    return escapedText.replace(/( \(urn:[\w.-]+\))(?=,|$)/gi, "<span class='sikb-botova-short-urn'>$1</span>");
}
function renderBotovaObservations(value, references) {
    const text = escapeBotovaToastText(value);
    const label = text.replace(/(\S+)([ \t]+\(urn:[\w.-]+\))(?=\s*(?:[:,;|]|$))/gi,
        (match, word, code) => /[:,;|]$|urn:/i.test(word) ?
            match : word + "<span class='sikb-botova-short-urn'>" + code + "</span>");
    const hint = [value, ...references].join("\n");
    return `<div title='${escapeBotovaToastText(hint)}'>${label}</div>`;
}
function botovaDataTestingCode(origin) {
    const code = origin.testingCode || BotovaTesting.toetsingCodeOfConclusion(origin.conclusion) || origin.code;
    return code ? String(code).replace(/^T\.?/i, "").toUpperCase() : "";
}
function botovaSampleJudgments(sampleRows, parameterLabel) {
    // The testing/Tabs table omits these three outcome categories.
    const hidden = new Set(["2", "5", "26"]);
    const columns = new Map();
    const bySample = new Map();
    sampleRows.forEach(row => {
        const values = new Map();
        bySample.set(row, values);
        (row.assessedAnalyses || []).forEach(({ calculatedAnalyses: [analysis], origins }) => {
            const parameter = parameterLabel(analysis);
            if(!parameter) return;
            origins.forEach(origin => {
                const testing = botovaDataTestingCode(origin);
                const judgment = BotovaTesting.toetsoordeelOfConclusion(origin.conclusion);
                if(!testing || !judgment || hidden.has(String(judgment.ID))) return;
                const label = (judgment.Omschrijving || judgment.Afkorting || String(judgment.ID)).trim();
                const name = `${label} [T${testing}:${judgment.ID}]`;
                if(!columns.has(name)) columns.set(name, { name, testing, judgmentId: judgment.ID });
                if(!values.has(name)) values.set(name, new Set());
                values.get(name).add(parameter);
            });
        });
    });
    // As in testing/Tabs, keep the encountered outcome order within each test.
    const ordered = Array.from(columns.values()).sort((left, right) =>
        left.testing.localeCompare(right.testing, undefined, { numeric: true }));
    return { columns: new Map(ordered.map(column => [column.name, column.judgmentId])), bySample };
}
function botovaDataView(report, context, sourceKey) {
    const field = SikbAnalysisReport.field;
    const label = botovaDataLabel;
    const unique = values => Array.from(new Set(values.filter(value => value !== "" && value != null))).join(", ");
    const date = value => value && !isNaN(Date.parse(value)) ? BotovaRendering.testingDate({
        "imsikb0101:testing": { "imsikb0101:dateTimeTesting": value }
    }) : value || "";
    const valuesOf = analysis => SikbAnalysisReport.analysisValues(analysis, value => {
        const code = String(SikbCommon.normalizedReference(value) || value).split(":").pop();
        return BotovaRendering.Eenheden[code] && /eenheid/i.test(String(value)) ?
            BotovaRendering.Eenheden[code].Code : displayLabelOfValue(value);
    });
    const common = row => {
        const judgments = row.conclusions.map(BotovaTesting.toetsoordeelOfConclusion).filter(Boolean);
        return {
            testing: unique(row.origins.map(botovaDataTestingCode).filter(Boolean).map(code => "T" + code)),
            judgment: judgments.map(item => item.Afkorting || "?").join(" "),
            description: unique(judgments.map(item => item.Omschrijving)),
            testedAt: unique(row.origins.map(origin => date(textOf(field(origin.executedTesting ||
                BotovaTesting.executedTestingOfConclusion(origin.conclusion), "dateTimeTesting"))))),
            message: unique(row.conclusions.map(BotovaTesting.toetsmeldingOfConclusion)
                .filter(Boolean).map(item => item.Omschrijving))
        };
    };
    const project = (entries, row, parameter = {}) => {
        const object = {};
        Object.keys(entries).forEach(key => object[label(key)] = entries[key]);
        botovaDataRows.set(object, {
            row: row, parameterId: parameter.parameterId,
            shortParameterUrn: parameter.parameterUrn ? shortUrnLabelOf(parameter.parameterUrn) : ""
        });
        return object;
    };
    const sourceSample = sample => {
        if(!sample) return null;
        const id = BotovaTesting.gmlIdOf(sample);
        return context && context.sampleIndex &&
            (context.sampleIndex[id] || context.sampleIndex[String(id).replace(/^_/, "")]) || sample;
    };
    const sampleDetails = new Map();
    const detailsOf = sample => {
        if(!sample) return { name: "", matrix: "" };
        if(!sampleDetails.has(sample)) {
            // Result XML can contain hundreds of observations under each sample.
            sampleDetails.set(sample, {
                name: SikbCommon.featureNameOf(sample, ""),
                matrix: sampleTestingMatrixLabelForRow({ sample: sample }, context)
            });
        }
        return sampleDetails.get(sample);
    };
    const fieldworkLinks = context && SikbProfiles.linkFieldworkTesting(report, context, sourceKey);
    const sampleJudgments = botovaSampleJudgments(report.sampleRows, analysis => valuesOf(analysis).parameter);
    const samples = report.sampleRows.map(row => {
        const sample = sourceSample(row.sourceSample);
        const linked = { sample: sample, fieldwork: fieldworkLinks && fieldworkLinks.bySample.get(row.sourceSample) };
        const data = common(row);
        const observationReferences = new Set();
        const object = project({
            testing: data.testing, sample: detailsOf(sample).name, judgment: data.judgment,
            location: sampleTestingMeetpuntenLabelForRow(linked, context),
            depth: sampleTestingTrajectoryLabelForRow(linked, context),
            observations: sampleTestingObservationLabelsForRow(linked, context, observationReferences),
            package: collectValuesForKeys(sample, ["imsikb0101:analysisPackage", "immetingen:analysisPackage", "analysisPackage"])
                .map(displayLabelOfValue).join(", "),
            description: data.description, message: data.message, sampleTestedAt: data.testedAt,
            sampleMatrix: sampleTestingMatrixLabelForRow(linked, context)
        }, row);
        const values = sampleJudgments.bySample.get(row);
        sampleJudgments.columns.forEach((_id, name) => {
            object[name] = values.has(name) ? Array.from(values.get(name)).join(", ") : "";
        });
        const meta = botovaDataRows.get(object);
        meta.observationReferences = observationReferences;
        meta.sampleJudgmentColumns = sampleJudgments.columns;
        return object;
    });
    const analyses = report.rows.map(row => {
        const measured = valuesOf(row.sourceAnalysis);
        const calculated = row.calculatedAnalyses.map(valuesOf);
        const parameter = row.sourceAnalysis ? measured : calculated[0];
        const data = common(row);
        const sample = sourceSample(row.sample);
        const details = detailsOf(sample);
        const thresholds = BotovaRendering.Toetswaarden[parameter.parameterId] || {};
        return project({
            testing: data.testing, analysisSample: details.name, judgment: data.judgment,
            parameter: parameter.parameter, group: parameter.group || unique(calculated.map(value => value.group)),
            comparator: measured.comparator, measured: measured.value,
            calculated: unique(calculated.map(value => value.value)),
            thresholds: Object.keys(thresholds).filter(key => key.includes(":"))
                .map(key => key.split("_").pop() + " " + thresholds[key]).join(", "),
            testedAt: data.testedAt, message: data.message,
            matrix: details.matrix, analysedAt: date(measured.date)
        }, row, parameter);
    });
    return { [label("samples")]: samples, [label("analyses")]: analyses };
}
function installBotovaDataFilters(container, mixed) {
    const source = container.qs("#array");
    const control = container.qs("#presets");
    if(!source || !control) return;
    const filters = { matrix: "", judgment: false, calculated: false };
    const query = container.qs("#q");
    const tabs = container.qs("#tabs");
    const selectedTab = () => tabs && tabs.getSelectedControl(1);
    const analysesSelected = (tab = selectedTab()) => !!tab && tab.vars("key") === botovaDataLabel("analyses");
    const testingField = sikbLocale("-botova-data.testing").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const testingQuery = new RegExp("(?:^|\\s)" + testingField + "=T([1-9]\\d{0,3}[a-z]?)(?=\\s|$)", "i");
    source.chain("onFilterObject", function(object) {
        if(this.inherited(arguments) === true) return true;
        const meta = object && botovaDataRows.get(object);
        if(!meta) return false;
        const row = meta.row;
        const code = testingQuery.exec(query && query.getValue() || "");
        if(code && !row.origins.some(origin => {
            const testing = botovaDataTestingCode(origin);
            return testing === code[1].toUpperCase();
        })) return true;
        const sample = row.sample || row.sourceSample;
        const water = BotovaTesting.isGroundwaterSample(sample);
        return filters.matrix === "water" && !water || filters.matrix === "soil" && water ||
            filters.judgment && !row.conclusions.length ||
            filters.calculated && analysesSelected() && (!row.calculatedAnalyses || !row.calculatedAnalyses.length);
    });
    control.setVisible(true);
    const node = control.getNode();
    node.textContent = "";
    const buttons = [];
    ["soil", "water", "judgment", "calculated"].forEach(key => {
        const button = new Button(container);
        button.set({ classes: "alphaview-preset sikb-botova-preset", tabIndex: 0,
            content: escapeBotovaToastText(sikbLocale("-botova-data.filter-" + key)) });
        button.setAttributes({ type: "button", "aria-pressed": "false" });
        const selected = () => key === "soil" || key === "water" ? filters.matrix === key : filters[key];
        button.set("onTap", () => {
            if(key === "soil" || key === "water") filters.matrix = selected() ? "" : key;
            else filters[key] = !filters[key];
            buttons.forEach(item => {
                item.button.setSelected(item.selected());
                item.button.getNode().setAttribute("aria-pressed", String(item.selected()));
            });
            const list = container.qs("#list");
            (list ? list.getSource() : source).updateFilter();
        });
        buttons.push({ key: key, button: button, selected: selected });
        // Alphaview's presets control is an Element, not a VCL Container.
        button.setParentNode(node);
    });
    const syncVisibility = tab => {
        const key = tab && tab.vars("key");
        const visible = !mixed || key === botovaDataLabel("samples") || key === botovaDataLabel("analyses");
        control.setVisible(visible);
        buttons.forEach(item => item.button.setVisible(visible && (item.key !== "calculated" || analysesSelected(tab))));
    };
    if(tabs) tabs.override("onchange", function(tab) {
        const result = this.inherited(arguments);
        syncVisibility(tab);
        return result;
    });
    syncVisibility(selectedTab());
}
function installBotovaDataRendering(container, mixed) {
    if(container.vars("sikb.botova.dataInstalled")) return;
    container.vars("sikb.botova.dataInstalled", true);
    container.vars("navigation.persistentTabKeys", ["samples", "analyses"].map(botovaDataLabel));
    if(!mixed) container.vars("presentation.singleton", "table");
    const tabs = container.qs("#tabs");
    if(tabs) {
        // Bar.checkOverflow rotates controls to put the selection on the first row.
        // These document tables keep their order and scroll horizontally instead.
        tabs.setCss({ "": "white-space:nowrap;overflow-x:auto;overflow-y:hidden;" });
        tabs.override("checkOverflow", function() { this.removeClass("overflowing"); });
        if(mixed) {
            const singleton = tabs.vars(["presentation.singleton"]);
            const syncTabs = selected => {
                const key = selected && selected.vars("key");
                const samples = botovaDataLabel("samples"), analyses = botovaDataLabel("analyses");
                tabs.vars("presentation.singleton", key === samples || key === analyses ? "table" : singleton);
                const controls = tabs.getControls();
                const hasXmlTabs = controls.some(tab => {
                    const key = tab.vars("key");
                    return key && key !== samples && key !== analyses;
                });
                controls.forEach(tab => tab.syncClass("sikb-botova-tab-divider",
                    hasXmlTabs && tab.vars("key") === analyses));
            };
            tabs.override("onchange", function(tab) {
                syncTabs(tab);
                return this.inherited(arguments);
            });
            syncTabs(tabs.getSelectedControl(1));
        }
    }
    installBotovaDataFilters(container, mixed);
    const enhance = list => {
        if(list.vars("sikb.botova.dataInstalled")) return;
        list.vars("sikb.botova.dataInstalled", true);
        list.addClass("sikb-botova-data");
        const testingHeight = container.vars(["sikb.testing.rowHeight"]);
        if(testingHeight) {
            list.vars("document.data.rowHeight", testingHeight);
            list.getNode().style.setProperty("--document-data-row-height", testingHeight + "px");
            list.getNode().style.setProperty("--document-data-lines", testingHeight / 23);
            list.syncClass("document-data-multiline", testingHeight > 23);
        }
        const rowHeight = list.getRowHeight();
        const orderColumns = () => {
            const source = list.getSource();
            const attributes = source && source.getAttributeNames() || [];
            const samples = attributes.includes(botovaDataLabel("sample")) &&
                !attributes.includes(botovaDataLabel("analysisSample"));
            const height = container.vars(["sikb.testing.rowHeight"]) || (samples ? 69 : rowHeight);
            if(list.getRowHeight() !== height) list.setRowHeight(height);
            if(!["sample", "analysisSample"].some(key => attributes.includes(sikbLocale("-botova-data." + key)))) return;
            const sampleMeta = samples && botovaDataRows.get((source.getArray() || [])[0]);
            const judgmentColumns = sampleMeta && sampleMeta.sampleJudgmentColumns;
            // VCL reuses shared columns between tables and appends new ones.
            // Restore the active projection's order after each column update.
            attributes.forEach((attribute, index) => {
                const column = list.getColumns().find(column => column.getAttribute() === attribute);
                if(!column) return;
                column.setIndex(index);
                if(samples) configureSampleColumn(column, judgmentColumns && judgmentColumns.has(attribute));
                if(attribute === botovaDataLabel("thresholds")) {
                    const classes = column.getClassNameCells() || "";
                    if(!classes.split(/\s+/).includes("details")) column.setClassNameCells(classes + " details");
                }
            });
        };
        list.override("updateColumns", function() {
            const result = this.inherited(arguments);
            orderColumns();
            return result;
        });
        const configureSampleColumn = (column, judgment) => {
            if(column.vars("sikb.botova.sampleColumnConfigured")) return;
            column.vars("sikb.botova.sampleColumnConfigured", true);
            const attribute = column.getAttribute();
            const location = attribute === botovaDataLabel("location");
            const smaller = judgment || ["observations", "description", "message", "package", "sampleTestedAt"]
                .some(key => attribute === botovaDataLabel(key));
            const multiline = smaller || attribute === botovaDataLabel("sampleMatrix");
            // Let the ListColumn width rule size both the header and the cell.
            const classes = new Set((column.getClassNameCells() || "").split(/\s+/).filter(Boolean));
            classes.add("details");
            if(location) classes.add("sikb-botova-location-cell");
            if(multiline) classes.add("sikb-botova-scroll-cell");
            if(smaller) classes.add("sikb-botova-small-cell");
            column.setClassNameCells(Array.from(classes).join(" "));
            if(judgment) {
                const split = attribute.lastIndexOf(" [");
                column.setContent(escapeBotovaToastText(attribute.slice(0, split)) + " <small>" +
                    escapeBotovaToastText(attribute.slice(split + 1)) + "</small>");
                column.setAttributes({ title: attribute });
            }
            if(!multiline) {
                column.override("applyAutoWidth", function(value, width) {
                    arguments[1] = Math.min(512, width);
                    return this.inherited(arguments);
                });
                return;
            }
            const maxWidth = judgment ? 250 : 450;
            column.override("setWidth", function(width) {
                arguments[0] = Math.min(maxWidth, width);
                return this.inherited(arguments);
            });
            if(column.getWidth() > maxWidth) column.setWidth(maxWidth);
        };
        orderColumns();
        list.chain("onColumnRenderCell", function(cell, value, column, index, source) {
            const object = source.getObject(index);
            const meta = object && botovaDataRows.get(object);
            if(!meta) return this.inherited(arguments);
            const attribute = column.getAttribute();
            let html;
            if(attribute === sikbLocale("-botova-data.judgment")) {
                html = meta.row.conclusions.map(conclusion => {
                    const judgment = BotovaTesting.toetsoordeelOfConclusion(conclusion);
                    const origin = (meta.row.origins || []).find(item => item.conclusion === conclusion);
                    const code = botovaDataTestingCode(origin || { conclusion: conclusion });
                    const label = code ? "T" + code : "";
                    const badge = BotovaRendering.toetsoordeelBadge({ "om:result": {
                        "imsikb0101:ClassifiedResult": { "imsikb0101:classifiedResult": {
                            _Data: judgment ? String(judgment.ID) : ""
                        } }
                    } });
                    if(!label) return badge;
                    const hint = label + (judgment && judgment.Omschrijving ? " · " + judgment.Omschrijving : "");
                    return badge.replace(/title='[^']*'/, "title='" + escapeBotovaToastText(hint) + "'");
                }).join(" ");
            } else if(attribute === sikbLocale("-botova-data.thresholds")) {
                html = BotovaRendering.toetswaardenBadges(meta.parameterId);
            } else if(attribute === botovaDataLabel("parameter")) {
                let label = object[attribute] || meta.shortParameterUrn;
                if(meta.shortParameterUrn && !/^urn:| \(urn:[\w.-]+\)$/i.test(label)) {
                    label += ` (${meta.shortParameterUrn})`;
                }
                const text = escapeBotovaToastText(label);
                html = `<b title='${text}'>${markBotovaShortUrnCodes(text)}</b>`;
            } else if(attribute === sikbLocale("-botova-data.sample")) {
                html = "<b>" + escapeBotovaToastText(object[attribute]) + "</b>";
            } else if(attribute === botovaDataLabel("observations") && object[attribute]) {
                html = renderBotovaObservations(object[attribute], meta.observationReferences);
            } else if(object[attribute] && meta.sampleJudgmentColumns && meta.sampleJudgmentColumns.has(attribute)) {
                const id = meta.sampleJudgmentColumns.get(attribute);
                const text = escapeBotovaToastText(object[attribute]);
                const label = markBotovaShortUrnCodes(text);
                html = `<div class='sikb-botova-judgment-value toetswaarde toetsoordeel-${id}' title='${text}'>${label}</div>`;
            }
            if(html === undefined) return this.inherited(arguments);
            cell.innerHTML = html;
            // The list measures text only; reserve room for each badge's border and padding.
            const badgeSpace = attribute === sikbLocale("-botova-data.judgment") ?
                " WW".repeat(meta.row.conclusions.length) : "";
            column.autoWidth(cell.textContent + badgeSpace, cell);
            return false;
        });
    };
    container.override("insertComponent", function(component) {
        const result = this.inherited(arguments);
        if(typeof component.getColumns === "function") Promise.resolve().then(() => {
            if(component._owner === container) enhance(component);
        });
        return result;
    });
    container.qsa("vcl/ui/List").forEach(enhance);
}
function botovaFieldworkResource(node) {
    const control = node && node.getVar instanceof Function && node.getVar("control");
    const params = control && control.getFormParamsValue instanceof Function && control.getFormParamsValue();
    const resource = node && node.vars instanceof Function && node.vars(["resource"]) ||
        node && node.getVar instanceof Function && node.getVar("resource") ||
        params && params.resource || null;
    if(resource) return resource;
    const instance = params && params.instance || node && node.vars instanceof Function && node.vars(["instance"]);
    const id = instance && (instance.getKey instanceof Function ? instance.getKey() : instance.id);
    if(id === undefined || id === null || id === "") return null;
    const name = instance.naam || instance.omschrijving || String(id);
    const uri = typeof id === "string" && (/^(?:\.|\/)/.test(id) || id.includes("://")) ? id :
        "veldoffice://onderzoek/document/" + id + "/" + name;
    return { uri: uri, name: name };
}
async function loadBotovaFieldworkSource(node, resource) {
    const form = documentRootForNode(node);
    const ready = form && form.vars instanceof Function && form.vars("parser-document-ready");
    if(ready) {
        await ready;
        const result = form.vars(["parser-document-result"]);
        if(result) return result;
    }
    resource = resource || botovaFieldworkResource(node);
    if(!resource) return null;
    const content = async value => {
        if(!value) return null;
        if(typeof value === "string") return value;
        if(typeof value.text === "string") return value.text;
        const nested = js.get("contents.0.0.content", value);
        if(typeof nested === "string") return nested;
        let bytes = value instanceof ArrayBuffer || ArrayBuffer.isView(value) ? value :
            nested || value.content || value.arrayBuffer;
        if(value.async instanceof Function) bytes = await value.async("arraybuffer");
        else if(value.arrayBuffer instanceof Function) bytes = await value.arrayBuffer();
        else if(value.getContent instanceof Function) bytes = await value.getContent();
        if(typeof bytes === "string") return bytes;
        if(bytes instanceof ArrayBuffer || ArrayBuffer.isView(bytes)) {
            try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
            catch(error) { return new TextDecoder("windows-1252").decode(bytes); }
        }
        return null;
    };
    let text = await content(resource);
    if(!text && resource.uri) text = await content(await req("devtools/Resources").get(resource.uri));
    if(!text) return null;
    return parseSikbDocument(text, { naam: resource.name || "document.xml" }, { resource: resource });
}
function botovaDataFiles(parent) {
    reconcileBotovaTestingRuns(parent);
    return (botovaTestingRuns.get(parent) || []).flatMap(run => run.files
        .filter(file => botovaFileKind(file) === "result").map(file => ({ file, code: run.toets })));
}
function loadBotovaDataFiles(files, cache) {
    return Promise.all(files.map(async ({ file, code }) => {
        if(cache.has(file)) return cache.get(file);
        // Fresh responses already contain XML; their child nodes may still be opening.
        const node = file.text ? null : await file.node;
        const resource = node && node.vars && node.vars(["resource"]) || node && node.resource || {};
        const text = file.text || resource.text || node && node.text;
        const result = text ? BotovaStreamResult.collect(text).xml : await loadBotovaFieldworkSource(node);
        if(!result) throw new Error(sikbLocale("-botova-data.unavailable"));
        const doc = { uri: file.uri, code: code, result: result };
        cache.set(file, doc);
        return doc;
    }));
}
function setSikbTestingView(root, tables) {
    const tab = root.qs("#tab-sikb-testing");
    if(!tab) return;
    const view = root.qs("#sikb-testing-view");
    const selectData = !tables && tab.getVisible() && tab.isSelected();
    tab.setVisible(!!tables);
    view.vars("sel", tables ? [tables] : []);
    const reflect = view.qs("#reflect");
    if(tables && reflect) reflect.execute(view.vars("sel"));
    if(selectData) root.qs("#tab-data").setSelected(true);
}
function initializeSikbTestingView(view, container) {
    view.vars("sikb.testing.container", container);
    container.vars("sikb.testing.rowHeight", view.vars(["sikb.testing.rowHeight"]));
    const tabs = container.qs("#tabs");
    tabs.set({ classes: "white-blue", index: 0 });
    container.qs("#bar").set("parent", container.qs("#list"));
    container.qs("#q").setPlaceholder("Filteren (⌘/)");
    installBotovaDataRendering(container);

    // Alphaview keeps an aggregate tab internally for subsequent refreshes.
    const hideTotal = tab => {
        if(tab.vars("totalTab") !== true) return;
        tab.setGroupIndex(-1);
        tab.override("setVisible", function(visible) {
            arguments[0] = false;
            return this.inherited(arguments);
        });
        tab.hide();
    };
    tabs.getControls().forEach(hideTotal);
    tabs.override("insertControl", function(tab) {
        hideTotal(tab);
        return this.inherited(arguments);
    });
    container.qs("#refresh").override("on", function(evt) {
        if(!evt || !evt.altKey) arguments[0] = view.vars("sel");
        return this.inherited(arguments);
    });
    if(view.vars("sel").length) container.qs("#reflect").execute(view.vars("sel"));
}
function enhanceBotovaInputData(root, available) {
    const resource = root.vars(["resource"]) || {};
    if(!isBotovaInputResource(resource, documentNameFor(root))) return;
    const alphaview = root.qs("#alphaview");
    if(!alphaview) return;
    const existing = root.vars("sikb.botova.refreshData");
    if(existing) return existing(available);
    const cache = new WeakMap();
    let revision = 0;
    let previousFiles = [];
    let previousResult;
    let previousView;
    let previousSourceResult;
    let previousFieldworkContext;
    let parentHint;
    let detachedSource;
    const refresh = async available => {
        if(available && available.parent) {
            parentHint = available.parent;
            // Source and input facets can have separate module instances. Retain the
            // incoming runs before a Data/show/refresh event consults this instance.
            if(available.runs) botovaTestingRuns.set(parentHint, available.runs);
        }
        const parent = nodeForComponent(root) || parentHint;
        const result = root.vars(["parser-document-result"]);
        const setDataView = root.vars("document.setDataView");
        if(!parent || !result || typeof setDataView !== "function") return;
        const sourceNode = parent.getParent && parent.getParent();
        const original = documentRootForNode(sourceNode);
        const sourceResource = botovaFieldworkResource(sourceNode);
        const sourceSnapshot = sourceResource && { uri: sourceResource.uri, name: sourceResource.name,
            text: sourceResource.text, contents: sourceResource.contents, content: sourceResource.content,
            arrayBuffer: sourceResource.arrayBuffer, getContent: sourceResource.getContent, async: sourceResource.async };
        const sameSource = detachedSource && detachedSource.node === sourceNode &&
            sourceSnapshot &&
            Object.keys(sourceSnapshot).every(key => detachedSource.snapshot[key] === sourceSnapshot[key]);
        let sourceResult = original && original.vars(["parser-document-result"]) ||
            sameSource && detachedSource.result;
        const files = botovaDataFiles(parent);
        if(!files.length) {
            revision++;
            if(previousFieldworkContext) SikbProfiles.unlinkFieldworkTesting(previousFieldworkContext, previousResult);
            previousFieldworkContext = null;
            previousFiles = [];
            setSikbTestingView(root, null);
            return;
        }
        if(!(available && available.force) &&
            result === previousResult && result.view === previousView && sourceResult === previousSourceResult &&
            files.length === previousFiles.length &&
            files.every((entry, index) => entry.file === previousFiles[index])) return;
        const token = ++revision;
        const docs = await loadBotovaDataFiles(files, cache);
        if(token !== revision || root._destroyed || root.vars(["parser-document-result"]) !== result) return;
        if(!sourceResult && sourceNode) {
            try {
                sourceResult = await loadBotovaFieldworkSource(sourceNode, sourceResource);
            } catch(error) {
                if(error.name === "AbortError") throw error;
                if(token !== revision || root._destroyed || root.vars(["parser-document-result"]) !== result) return;
                root.print(sikbLocale("-botova-data.fieldwork-unavailable"), error);
            }
            if(token !== revision || root._destroyed || root.vars(["parser-document-result"]) !== result) return;
            const currentSource = botovaFieldworkResource(sourceNode);
            if(!!sourceResource !== !!currentSource || sourceResource &&
                Object.keys(sourceSnapshot).some(key => currentSource[key] !== sourceSnapshot[key])) {
                return refresh(available);
            }
            const loadedSource = documentRootForNode(sourceNode);
            sourceResult = loadedSource && loadedSource.vars(["parser-document-result"]) || sourceResult;
            if(sourceResult && sourceResource) detachedSource = { node: sourceNode, resource: sourceResource,
                snapshot: sourceSnapshot, result: sourceResult };
        }
        if(token !== revision || root._destroyed || root.vars(["parser-document-result"]) !== result) return;
        const context = createSikbPreviewContext(sourceResult || result);
        requestSampleTestingVersionedLookup(context, () => {
            if(!root._destroyed) update({ force: true });
        });
        if(previousFieldworkContext && (!context || previousFieldworkContext.xml !== context.xml || previousResult !== result)) {
            SikbProfiles.unlinkFieldworkTesting(previousFieldworkContext, previousResult);
        }
        const view = botovaDataView(SikbAnalysisReport.buildTableReport(result, docs), context, result);
        const list = alphaview.qs("#list");
        if(list) installBotovaDataRendering(list.getOwner());
        setSikbTestingView(root, view);
        await setDataView(view);
        if(token !== revision || root._destroyed || root.vars(["parser-document-result"]) !== result) return;
        previousFiles = files.map(entry => entry.file);
        previousResult = result;
        previousView = view;
        previousSourceResult = sourceResult;
        previousFieldworkContext = context;
    };
    const update = available => {
        const pending = refresh(available).catch(error => root.print(sikbLocale("-botova-data.error"), error));
        root.vars("sikb.botova.dataRefreshPending", pending);
        return pending;
    };
    root.vars("sikb.botova.refreshData", update);
    const connect = container => {
        const action = container.qs("#refresh");
        if(action && !action.vars("sikb.botova.refreshInstalled")) {
            action.vars("sikb.botova.refreshInstalled", true);
            action.override("on", function() {
                const result = this.inherited(arguments);
                return Promise.resolve(result).then(() => update({ force: true }));
            });
        }
    };
    const list = alphaview.qs("#list");
    if(list) connect(list.getOwner());
    else alphaview.once("container-ready", container => {
        connect(container);
        // Pending raw reflection and late container creation must also get the
        // latest result view, even if the document projection was already cached.
        update({ force: true });
    });
    return update(available);
}
function enhanceSikbBotovaData(root, available) {
    const resource = root.vars(["resource"]) || {};
    const name = documentNameFor(root);
    if(isBotovaInputResource(resource, name)) return enhanceBotovaInputData(root, available);
    const alphaview = root.qs("#alphaview");
    if(!alphaview) return;
    const existing = root.vars("sikb.botova.refreshAdditionalData");
    if(existing) return existing(available);

    const cache = new WeakMap();
    let revision = 0, previousResult, nativeView, appliedView, previousInput, previousFiles = [];
    const connect = container => {
        installBotovaDataRendering(container, true);
        const action = container.qs("#refresh");
        if(action && !action.vars("sikb.botova.refreshInstalled")) {
            action.vars("sikb.botova.refreshInstalled", true);
            action.override("on", function() {
                const result = this.inherited(arguments);
                return Promise.resolve(result).then(() => update({ reflect: true }));
            });
        }
    };
    const refresh = async available => {
        if(available && available.runs) botovaTestingRuns.set(available.parent, available.runs);
        const result = root.vars(["parser-document-result"]);
        const setDataView = root.vars("document.setDataView");
        const token = ++revision;
        if(!isSikbResult(result) || String(result.type || "").startsWith("sikb/validatieresultaat/") ||
            typeof setDataView !== "function") {
            setSikbTestingView(root, null);
            return;
        }
        const standalone = isSikbTestingResult(result);
        const inputs = standalone ? [] : sikbTestingInputNodes(nodeForComponent(root)).reverse();
        let input, files = [];
        for(const candidate of inputs) {
            files = botovaDataFiles(candidate);
            if(files.length) {
                input = candidate;
                break;
            }
        }
        const sameView = result === previousResult && result.view === appliedView;
        if(!(available && available.force) && sameView && input === previousInput && files.length === previousFiles.length &&
            files.every((entry, index) => entry.file === previousFiles[index])) {
            if(available && available.reflect) await setDataView(appliedView);
            return;
        }
        if(!standalone && !input) {
            let reflection;
            if(sameView) {
                appliedView = nativeView;
                previousInput = undefined;
                previousFiles = [];
                reflection = setDataView(nativeView);
            }
            setSikbTestingView(root, null);
            return reflection;
        }
        const match = /(?:^|\b)T\.?([1-9]\d{0,3}[a-z]?)(?=[\s.\-_]|$)/i.exec(resource.name || name);
        const [prepared, docs] = standalone ?
            [result, [{ result: result, code: match && match[1] }]] :
            await Promise.all([loadBotovaFieldworkSource(input), loadBotovaDataFiles(files, cache)]);
        if(token !== revision || root._destroyed || root.vars(["parser-document-result"]) !== result) return;
        if(!prepared) throw new Error(sikbLocale("-botova-data.unavailable"));

        if(!sameView) nativeView = result.view !== undefined ? result.view : result.root;
        const report = SikbAnalysisReport.buildTableReport(prepared, docs);
        if(standalone) {
            const analysisSamples = report.sampleRows.filter(row => SikbSampleReport.isAnalysisSample(row.sourceSample));
            if(analysisSamples.length) report.sampleRows = analysisSamples;
        }
        const context = createSikbPreviewContext(result);
        requestSampleTestingVersionedLookup(context, () => {
            if(!root._destroyed) update({ force: true });
        });
        const view = botovaDataView(report, context);
        const nativeTables = Array.isArray(nativeView) ? { data: nativeView } : nativeView;
        appliedView = Object.assign({}, view, nativeTables);
        previousResult = result;
        previousInput = input;
        previousFiles = files.map(entry => entry.file);

        const list = alphaview.qs("#list");
        if(list) connect(list.getOwner());
        else if(!alphaview.vars("sikb.botova.dataPending")) {
            alphaview.vars("sikb.botova.dataPending", true);
            alphaview.once("container-ready", connect);
        }
        setSikbTestingView(root, view);
        await setDataView(appliedView);
    };
    const update = available => {
        const pending = refresh(available).catch(error => root.print(sikbLocale("-botova-data.error"), error));
        root.vars("sikb.botova.dataRefreshPending", pending);
        return pending;
    };
    root.vars("sikb.botova.refreshAdditionalData", update);
    return update(available);
}
function enhanceSikbValidationData(root) {
    const result = root.vars(["parser-document-result"]) || {};
    if(!String(result.type || "").startsWith("sikb/validatieresultaat/")) return;
    const alphaview = root.qs("#alphaview");
    if(!alphaview) return;
    const isMessageType = column => sikbSummaryLocalName(column.getAttribute()) === "messagetype";
    const enhanceList = list => {
        if(!list || list.vars(["sikb.validation.enhanced"])) return;
        list.vars("sikb.validation.enhanced", true);
        list.addClass("sikb-validation-data");
        const configureColumn = column => {
            if(isMessageType(column)) column.setIndex(0);
            if(sikbSummaryLocalName(column.getAttribute()) === "message" &&
                !column.vars(["sikb.validation.messageEnhanced"])) {
                column.vars("sikb.validation.messageEnhanced", true);
                MessageColumn.apply(column, column, null, [], []);
                // Explicitly sized messages must bypass Alphaview's generic cell width cap.
                const cellClasses = column.getClassNameCells().split(/\s+/).filter(Boolean);
                if(cellClasses.indexOf("details") === -1) cellClasses.push("details");
                column.setClassNameCells(cellClasses.join(" "));
                column.chain("onRenderCell", function(cell) {
                    const rendered = this.inherited(arguments);
                    const content = cell.querySelector(".Column-message-content");
                    if(content) content.innerHTML = sikbValidationMessageHtml(content.textContent);
                    return rendered;
                });
            }
        };
        const onColumnInit = list.vars(["autoColumns.onColumnInit"]);
        list.vars("autoColumns.onColumnInit", function(column) {
            if(typeof onColumnInit === "function") onColumnInit.call(this, column);
            configureColumn(column);
        });
        list.getColumns().slice().forEach(configureColumn);
        list.chain("onColumnRenderCell", function(cell, value, column, row, source, original) {
            if(!isMessageType(column)) return this.inherited(arguments);
            const label = textOf(original !== undefined ? original : value);
            const severity = label.trim().toLowerCase();
            if(severity !== "error" && severity !== "warning") return this.inherited(arguments);
            const pill = document.createElement("span");
            pill.className = "sikb-validation-severity " + severity;
            pill.textContent = label;
            cell.textContent = "";
            cell.appendChild(pill);
            cell.title = label;
            column.autoWidth(label + "  ", cell);
            return false;
        });
        if(list.render_ instanceof Function) list.render_(true);
    };
    const attach = container => {
        if(container.vars(["sikb.validation.containerEnhanced"])) return;
        container.vars("sikb.validation.containerEnhanced", true);
        installSikbValidationSourceLinks(root, container);
        // Alphaview creates fresh lists when navigating into Messages.
        container.override("insertComponent", function(component) {
            const inserted = this.inherited(arguments);
            if(typeof component.getColumns === "function") {
                Promise.resolve().then(() => {
                    if(component._owner === container) enhanceList(component);
                });
            }
            return inserted;
        });
        container.qsa("vcl/ui/List").forEach(enhanceList);
    };
    const list = alphaview.qs("#list");
    if(list) attach(list.getOwner());
    else alphaview.once("container-ready", attach);
}
function sikbValidationMessageText(message) {
    const type = sikbValidationValue(message, ["messagetype", "type"]);
    const group = sikbValidationValue(message, ["groupname", "group"]);
    const text = sikbValidationValue(message, ["message", "text", "description"]);
    const context = [type, group].filter(Boolean).join(" · ");
    return (context ? context + ": " : "") + (text || textOf(message) || "Onbekende validatiemelding");
}
function sikbValidationMessageHtml(message) {
    const text = typeof message === "string" ? message : sikbValidationMessageText(message);
    const escape = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
    const links = [];
    const position = /((?:regel|line)\s*:?[ \t]*)(\d+)(\s*,\s*(?:positie|position|kolom|column)\s*:?[ \t]*)(\d+)/i.exec(text);
    const guidPattern = /_?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/ig;
    let guid;

    if(position) {
        links.push({
            index: position.index,
            length: position[0].length,
            html: "<a class='sikb-validation-source-link' href='#' data-line='" + Number(position[2]) +
                "' data-column='" + Number(position[4]) + "' data-message='" + escape(text) + "'>" +
                escape(position[0]) + "</a>"
        });
    }
    while((guid = guidPattern.exec(text))) {
        links.push({
            index: guid.index,
            length: guid[0].length,
            html: "<a class='sikb-validation-source-link' href='#' data-search='" + guid[1] +
                "' data-message='" + escape(text) + "'>" +
                escape(guid[0]) + "</a>"
        });
    }
    links.sort((a, b) => a.index - b.index);
    const html = links.reduce((result, link) => {
        if(link.index < result.offset) return result;
        result.value += escape(text.slice(result.offset, link.index)) + link.html;
        result.offset = link.index + link.length;
        return result;
    }, { value: "", offset: 0 });
    return (html.value + escape(text.slice(html.offset))).replace(/^(Error|Warning)\s*·\s*/,
        (match, level) => "<span class='sikb-validation-severity " + level.toLowerCase() +
            "'>" + level + "</span> · ");
}
function materializeSikbProfileBookmark(preview, bookmark) {
    const state = preview && preview.vars("sikb.preview.render-state");
    const value = bookmark && bookmark.getAttribute && bookmark.getAttribute("data-sikb-profile-placeholder");
    const index = value === null || value === undefined ? -1 : Number(value);
    const profile = state && state.profiles[index];
    if(!profile || !bookmark.parentNode) return false;
    state.observer && state.observer.unobserve(bookmark);
    state.pendingVisible && state.pendingVisible.delete(index);
    if(profile.intervalsPrepared === false) SikbProfiles.hydrateBoreholeProfile(profile, state.context);
    bookmark.insertAdjacentHTML("beforebegin", renderBoreholeProfileCard(profile, index,
        state.registry, state.patternScope, state.context));
    if(state.bookmarksByIndex) state.bookmarksByIndex[index] = bookmark.previousElementSibling;
    bookmark.remove();
    if((state.matches || []).some(entry => entry.index === index)) {
        state.rendered++;
        updateSikbPreviewCount(preview);
        updateSikbPreviewSentinel(preview);
    }
    enhanceSikbProfileZoom(preview, sikbPreviewGridOf(preview));
    updateSikbProfileGridColumns(preview);
    return true;
}
function clearSikbProfileSelection(sourceForm) {
    const preview = sourceForm && sourceForm.qs && sourceForm.qs("#preview");
    const content = preview && sikbPreviewContentNodeOf(preview);
    if(content) Array.prototype.slice.call(content.querySelectorAll(
        ".sikb-profile-card.selected,.sikb-profile-placeholder.selected,.document-source-focus-selected"))
        .forEach(card => {
            card.classList.remove("selected");
            card.classList.remove("document-source-focus-selected");
        });
    if(content) Array.prototype.forEach.call(content.querySelectorAll(
        ".sikb-source-fragment-selected"), node =>
        node.classList.remove("sikb-source-fragment-selected"));
    const grid = preview && sikbPreviewGridOf(preview);
    applySikbUnrelatedProfileMode(sourceForm, grid, false);
    const state = preview && preview.vars && preview.vars("sikb.preview.render-state");
    if(state) state.selectedIndices = [];
    sourceForm && sourceForm.vars("sikb.profile.selectedGuid", null);
    sourceForm && sourceForm.vars("sikb.profile.selectedIndices", []);
}
function sikbProfileIndicesForGuid(state, guid) {
    const context = state && state.context;
    if(!context || !guid) return [];
    const cache = state.profileRelationCache || (state.profileRelationCache = new Map());
    const cached = cache.get(guid);
    if(cached) {
        state.selectedTargetGuids = cached.targetGuids;
        return cached.indices;
    }
    const objects = context.objects || {};
    const measurementPoints = context.boreholes || (objects.boreholes || []).concat(
        objects.trenches || [], objects.plots || [], objects.measurementObjects || []);
    const names = ["boreholes", "trenches", "plots", "measurementObjects", "layers", "filters", "finishings", "samples",
        "characteristics", "analyses"];
    const byGmlId = context.profileObjectsByGmlId || (context.profileObjectsByGmlId = (() => {
        const index = Object.create(null);
        names.forEach(name => (objects[name] || []).forEach(object => {
            const id = sikbGuidOf(object && (object["@_gml:id"] || object["@gml:id"] || object["gml:id"]));
            if(id && !index[id]) index[id] = object;
        }));
        measurementPoints.forEach(object => {
            const id = sikbGuidOf(object && (object["@_gml:id"] || object["@gml:id"] || object["gml:id"]));
            if(id && !index[id]) index[id] = object;
        });
        return index;
    })());
    const direct = byGmlId[guid];
    const entry = !direct && context.model && context.model.indexByGmlId()[guid];
    const source = direct ? { element: direct, ancestors: entry && entry.ancestors || [] } : entry;
    if(!source) {
        cache.set(guid, { indices: [], targetGuids: [] });
        return [];
    }
    const candidates = [source.element].concat(source.ancestors || []);
    let targets = [];
    for(let index = 0; index < candidates.length; index++) {
        const candidate = candidates[index];
        const candidateGuid = sikbGuidOf(candidate && (candidate["@_gml:id"] ||
            candidate["@gml:id"] || candidate["gml:id"]));
        const object = byGmlId[candidateGuid] || candidate;
        if((objects.analyses || []).indexOf(object) !== -1) {
            targets = sikbAnalysisSourceTargets(context, object);
        } else if((objects.characteristics || []).indexOf(object) !== -1) {
            targets = uniqueObjects(resolveCharacteristicTargets(object, context.objectIndex, context)
                .concat(featureOfInterestTargetsOf(object, context.objectIndex)));
            targets.slice().forEach(target => {
                SikbProfiles.sampleProfileTargets(target, context).forEach(value => targets.push(value));
                resolveSampleBoreholes(target, context.sampleIndex || context.objectIndex,
                    context.boreholeIndex || context.objectIndex).forEach(pair => {
                    targets.push(pair.sample, pair.borehole);
                });
            });
        } else if((objects.samples || []).indexOf(object) !== -1) {
            targets = SikbProfiles.sampleProfileTargets(object, context).slice();
            resolveSampleBoreholes(object, context.sampleIndex || context.objectIndex,
                context.boreholeIndex || context.objectIndex).forEach(pair => {
                targets.push(pair.sample, pair.borehole);
            });
        } else if(measurementPoints.indexOf(object) !== -1 || ["layers", "filters", "finishings"]
            .some(name => (objects[name] || []).indexOf(object) !== -1)) {
            targets = [object];
            if((objects.layers || []).indexOf(object) !== -1 ||
                (objects.filters || []).indexOf(object) !== -1 ||
                (objects.finishings || []).indexOf(object) !== -1) {
                targets = targets.concat(SikbProfiles.resolveRelationTargets(object,
                    context.boreholeIndex || context.objectIndex).filter(target =>
                    measurementPoints.some(borehole => borehole === target ||
                        sikbGuidOf(borehole && (borehole["@_gml:id"] || borehole["@gml:id"] ||
                            borehole["gml:id"])) === sikbGuidOf(target && (target["@_gml:id"] ||
                            target["@gml:id"] || target["gml:id"])))));
            }
        }
        if(targets.length) break;
    }
    if(!targets.length) {
        cache.set(guid, { indices: [], targetGuids: [] });
        return [];
    }
    const targetSet = new Set(targets.map(target => {
        const id = sikbGuidOf(target && (target["@_gml:id"] || target["@gml:id"] || target["gml:id"]));
        return byGmlId[id] || target;
    }));
    const canonicalTargets = Array.from(targetSet);
    state.selectedTargetGuids = Array.from(targetSet).map(target =>
        cachedIdKeysOf(context, target).map(sikbGuidOf).filter(Boolean)[0]).filter(Boolean);
    const onlyBoreholes = canonicalTargets.every(target =>
        measurementPoints.indexOf(target) !== -1);
    const targetGuids = new Set(state.selectedTargetGuids);
    const matches = target => targetSet.has(target) || cachedIdKeysOf(context, target)
        .some(id => targetGuids.has(sikbGuidOf(id)));
    const indices = state.profiles.reduce((indices, profile, index) => {
        if(matches(profile.borehole)) {
            indices.push(index);
        } else if(!onlyBoreholes) {
            const related = SikbProfiles.relatedProfileTargets(profile, context);
            if(canonicalTargets.some(target => related.has(target)) ||
                Array.from(related).some(matches)) indices.push(index);
        }
        return indices;
    }, []);
    cache.set(guid, { indices: indices, targetGuids: state.selectedTargetGuids });
    return indices;
}
function highlightSikbProfileFragments(card, guids) {
    if(!card || !card.querySelectorAll) return;
    (guids || []).forEach(value => {
        const guid = sikbGuidOf(value);
        if(!guid) return;
        Array.prototype.forEach.call(card.querySelectorAll("[data-sikb-gml-id='" + guid + "']"), node =>
            node.classList.add("sikb-source-fragment-selected"));
    });
}
function focusSikbRelatedProfiles(sourceForm, guid) {
    const preview = sourceForm && sourceForm.qs && sourceForm.qs("#preview");
    const state = preview && preview.vars("sikb.preview.render-state");
    const grid = preview && sikbPreviewGridOf(preview);
    const normalizedGuid = sikbGuidOf(guid);
    if(!state || !grid || !normalizedGuid) return false;
    if(!state.context.model || state.context.legacy) return focusSikbProfileCard(sourceForm, normalizedGuid);
    const indices = sikbProfileIndicesForGuid(state, normalizedGuid);
    const selected = new Set(indices);
    indices.slice(0, SIKB_NAVIGATION_MATERIALIZE_LIMIT).forEach(index => {
        const placeholder = grid.querySelector("[data-sikb-profile-placeholder='" + index + "']");
        if(placeholder) materializeSikbProfileBookmark(preview, placeholder);
    });
    const cards = Array.prototype.slice.call(grid.querySelectorAll(
        ".sikb-profile-card,.sikb-profile-placeholder"));
    cards.forEach(card => {
        const index = card.getAttribute("data-index") || card.getAttribute("data-sikb-profile-placeholder");
        card.classList.toggle("selected", selected.has(Number(index)));
        card.classList.toggle("document-source-focus-selected", selected.has(Number(index)));
        if(!card.querySelectorAll) return;
        Array.prototype.forEach.call(card.querySelectorAll(".sikb-source-fragment-selected"), node =>
            node.classList.remove("sikb-source-fragment-selected"));
        if(!card.classList.contains || !card.classList.contains("selected")) return;
        highlightSikbProfileFragments(card, [normalizedGuid].concat(state.selectedTargetGuids || []));
    });
    applySikbUnrelatedProfileMode(sourceForm, grid, !!indices.length);
    sourceForm.vars("sikb.profile.selectedGuid", indices.length ? normalizedGuid : null);
    sourceForm.vars("sikb.profile.selectedIndices", indices);
    state.selectedIndices = indices;
    if(!indices.length) return false;
    const primaryGuid = cachedIdKeysOf(state.context, state.profiles[indices[0]].borehole)
        .map(sikbGuidOf).filter(Boolean)[0];
    if(primaryGuid) {
        const aliases = sourceForm.vars(["document.sourceIdentity.aliases"]) || {};
        aliases[normalizedGuid] = primaryGuid;
        sourceForm.vars("document.sourceIdentity.aliases", aliases);
    }
    attachSikbProfileZoom(preview);
    const content = sikbPreviewContentNodeOf(preview);
    const zoom = content && content._sikbProfileZoom;
    const first = cards.filter(card => Number(card.getAttribute("data-index")) === indices[0])[0];
    zoom && first && zoom.focusProfile(first, true);
    return true;
}
function focusSikbProfileCard(sourceForm, guid) {
    const preview = sourceForm && sourceForm.qs && sourceForm.qs("#preview");
    const normalizedGuid = sikbGuidOf(guid);
    const findBookmark = sourceForm && sourceForm.vars(["document.sourceIdentity.findBookmark"]);
    const focusBookmark = sourceForm && sourceForm.vars(["document.sourceIdentity.focusBookmark"]);
    if(!preview || !normalizedGuid || !(findBookmark instanceof Function) || !(focusBookmark instanceof Function)) return false;
    let bookmark = findBookmark(sourceForm, normalizedGuid);
    if(bookmark && bookmark.hasAttribute && bookmark.hasAttribute("data-sikb-profile-placeholder")) {
        if(!materializeSikbProfileBookmark(preview, bookmark)) {
            focusBookmark(sourceForm, normalizedGuid);
            clearSikbProfileSelection(sourceForm);
            return false;
        }
        bookmark = findBookmark(sourceForm, normalizedGuid);
    }
    const card = bookmark && focusBookmark(sourceForm, normalizedGuid);
    if(!card) {
        if(!bookmark) focusBookmark(sourceForm, normalizedGuid);
        clearSikbProfileSelection(sourceForm);
        return false;
    }
    const content = sikbPreviewContentNodeOf(preview);
    const cards = content && Array.prototype.slice.call(content.querySelectorAll(".sikb-profile-card"));
    cards.forEach(candidate => candidate.classList.toggle("selected", candidate === card));
    const grid = sikbPreviewGridOf(preview);
    applySikbUnrelatedProfileMode(sourceForm, grid, true);
    sourceForm.vars("sikb.profile.selectedGuid", normalizedGuid);
    attachSikbProfileZoom(preview);
    const zoom = content && content._sikbProfileZoom;
    zoom && zoom.focusProfile(card, true);
    return true;
}
function restoreSikbCurrentProfile(preview) {
    const root = preview && preview.up && preview.up("Tabs<Document>:root");
    const selectedGuid = root && root.vars(["sikb.profile.selectedGuid"]);
    const guid = root && root.vars(["document.sourceIdentity.followEditor"]) === true ?
        root.vars(["document.sourceIdentity.current"]) : selectedGuid;
    return root && guid ?
        focusSikbRelatedProfiles(root, guid) : false;
}
function focusSikbProfileSource(sourceForm, guid) {
    const normalizedGuid = sikbGuidOf(guid);
    if(!sourceForm || !normalizedGuid) return Promise.resolve(false);
    sourceForm.vars("document.sourceIdentity.current", normalizedGuid);
    const preview = sourceForm.qs("#preview");
    const content = preview && sikbPreviewContentNodeOf(preview);
    const selected = content && content.querySelector(".sikb-profile-card.selected");
    if(sourceForm.vars(["sikb.profile.selectedGuid"]) === normalizedGuid && selected &&
        sikbSourceProfileVisibility(sourceForm, selected).visible) {
        return Promise.resolve(true);
    }
    const tab = sourceForm.qs("#tab-preview");
    tab && tab.setSelected && tab.setSelected(true);
    const render = sourceForm.vars(["document.sikb.renderPreview"]) ||
        sourceForm.vars(["document.previewOnSelect"]) || renderSikbPreviewOnce;
    return Promise.resolve(render(sourceForm)).then(() => focusSikbRelatedProfiles(sourceForm, normalizedGuid));
}
function compareSikbAcePositions(left, right) {
    return left.row - right.row || left.column - right.column;
}
function sikbAcePositionInRange(position, range) {
    return !!(range && compareSikbAcePositions(position, range.start) >= 0 &&
        compareSikbAcePositions(position, range.end) <= 0);
}
function sikbAceLocalWindow(session, cursor, maxCharsPerDirection, maxLinesPerDirection, lineCharsPerDirection) {
    maxCharsPerDirection = maxCharsPerDirection || SIKB_GUID_CURSOR_SCAN_MAX_CHARS_PER_DIRECTION;
    maxLinesPerDirection = maxLinesPerDirection || SIKB_GUID_CURSOR_SCAN_MAX_LINES_PER_DIRECTION;
    lineCharsPerDirection = lineCharsPerDirection || SIKB_GUID_CURSOR_LINE_MAX_CHARS_PER_DIRECTION;
    const beforeBudget = maxCharsPerDirection;
    const afterBudget = maxCharsPerDirection;
    const line = String(session.getLine(cursor.row) || "");
    const beforeParts = [line.slice(Math.max(0, cursor.column - lineCharsPerDirection), cursor.column)];
    const afterParts = [line.slice(cursor.column, cursor.column + lineCharsPerDirection)];
    let beforeLength = beforeParts[0].length;
    let afterLength = afterParts[0].length;
    let start = { row: cursor.row, column: Math.max(0, cursor.column - beforeParts[0].length) };
    let end = { row: cursor.row, column: cursor.column + afterParts[0].length };
    let beforeLines = 0;
    let afterLines = 0;
    for(let row = cursor.row - 1; start.column === 0 && row >= 0 && beforeLength < beforeBudget && beforeLines < maxLinesPerDirection; row--) {
        const value = String(session.getLine(row) || "");
        const capacity = beforeBudget - beforeLength;
        const take = Math.min(value.length, Math.max(0, capacity - 1));
        beforeParts.unshift(value.slice(value.length - take) + "\n");
        beforeLength += take + 1;
        start = { row: row, column: value.length - take };
        beforeLines++;
    }
    const length = session.getLength instanceof Function ? session.getLength() : cursor.row + 1;
    let afterContiguous = end.column === line.length;
    for(let row = cursor.row + 1; afterContiguous && row < length && afterLength < afterBudget && afterLines < maxLinesPerDirection; row++) {
        const value = String(session.getLine(row) || "");
        const capacity = afterBudget - afterLength;
        const take = Math.min(value.length, Math.max(0, capacity - 1));
        afterParts.push("\n" + value.slice(0, take));
        afterLength += take + 1;
        end = { row: row, column: take };
        afterContiguous = take === value.length;
        afterLines++;
    }
    const before = beforeParts.join("");
    return {
        text: before + afterParts.join(""),
        cursorOffset: before.length,
        start: start,
        end: end,
        bytes: beforeLength + afterLength,
        lines: beforeLines + afterLines + 1
    };
}
function sikbAceFoldRangeAtCursor(session, cursor) {
    const foldLine = session.getFoldLine instanceof Function && session.getFoldLine(cursor.row);
    const folds = foldLine && foldLine.folds || [];
    const fold = folds.filter(item => item && item.range && item.range.start.row === cursor.row &&
        cursor.column <= item.range.start.column + String(item.placeholder || "").length + 1)[0];
    if(fold) return fold.range;
    if(session.getFoldAt instanceof Function) {
        const at = session.getFoldAt(cursor.row, cursor.column, 1) ||
            session.getFoldAt(cursor.row, cursor.column, -1);
        if(at && at.range) return at.range;
    }
    return null;
}
function sikbNearestGuidInLocalWindow(window) {
    const pattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/ig;
    let nearest = null;
    let match;
    while((match = pattern.exec(window.text))) {
        const before = window.text.charAt(match.index - 1);
        const after = window.text.charAt(pattern.lastIndex);
        if(/[0-9a-f]/i.test(before) || /[0-9a-f]/i.test(after)) continue;
        const distance = window.cursorOffset < match.index ? match.index - window.cursorOffset :
            window.cursorOffset > pattern.lastIndex ? window.cursorOffset - pattern.lastIndex : 0;
        const preceding = pattern.lastIndex <= window.cursorOffset;
        if(!nearest || distance < nearest.distance ||
            distance === nearest.distance && preceding && !nearest.preceding) {
            nearest = { guid: match[0].toLowerCase(), distance: distance, preceding: preceding };
        }
    }
    return nearest;
}
function sikbFirstGuidInFold(session, range) {
    if(!range) return "";
    const pattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/ig;
    for(let row = range.start.row; row <= range.end.row; row++) {
        const line = String(session.getLine(row) || "");
        const start = row === range.start.row ? range.start.column : 0;
        const end = row === range.end.row ? range.end.column : line.length;
        const fragment = line.slice(start, end);
        const match = pattern.exec(fragment);
        pattern.lastIndex = 0;
        if(match) return match[0].toLowerCase();
    }
    return "";
}
function sikbFeatureMemberAtAceCursor(ace, session, cursor) {
    const cached = ace.vars("sikb.feature-member-range");
    if(cached && sikbAcePositionInRange(cursor, cached)) return cached;
    const tagPattern = /<\s*(\/?)\s*(?:[\w.-]+:)?featureMember\b[^>]*>/ig;
    let depth = 0;
    let start = null;
    for(let row = cursor.row; row >= 0 && !start; row--) {
        const line = String(session.getLine(row) || "");
        if(line.length > 65536) return null;
        const tags = [];
        let match;
        tagPattern.lastIndex = 0;
        while((match = tagPattern.exec(line))) {
            if(row < cursor.row || match.index <= cursor.column) tags.push(match);
        }
        for(let index = tags.length - 1; index >= 0; index--) {
            const tag = tags[index];
            if(tag[1]) depth++;
            else if(depth) depth--;
            else {
                start = { row: row, column: tag.index };
                break;
            }
        }
    }
    if(!start) return null;
    const guidPattern = /[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/ig;
    const ids = new Set();
    let firstGuid = "";
    let end = null;
    depth = 0;
    for(let row = start.row, length = session.getLength(); row < length && !end; row++) {
        const line = String(session.getLine(row) || "");
        if(line.length > 65536) return null;
        guidPattern.lastIndex = 0;
        let guidMatch;
        while((guidMatch = guidPattern.exec(line))) {
            const guid = guidMatch[0].toLowerCase();
            ids.add(guid);
            if(!firstGuid && /(?:^|\s)(?:[\w.-]+:)?id\s*=/.test(line.slice(Math.max(0,
                guidMatch.index - 24), guidMatch.index))) firstGuid = guid;
        }
        tagPattern.lastIndex = 0;
        let tag;
        while((tag = tagPattern.exec(line))) {
            if(row === start.row && tag.index < start.column) continue;
            if(tag[1]) {
                if(--depth === 0) {
                    end = { row: row, column: tagPattern.lastIndex };
                    break;
                }
            } else depth++;
        }
    }
    const member = { start: start, end: end || { row: session.getLength() - 1,
        column: String(session.getLine(session.getLength() - 1) || "").length },
        ids: ids, firstGuid: firstGuid };
    ace.vars("sikb.feature-member-range", member);
    return member;
}
function sikbGuidAtAceSelection(ace) {
    const editor = ace && ace.getEditor && ace.getEditor();
    const session = editor && editor.session;
    const range = editor && editor.getSelectionRange && editor.getSelectionRange();
    if(!session || !session.doc || !range) return "";
    const cursor = editor.getCursorPosition instanceof Function ? editor.getCursorPosition() : range.start;
    const cached = ace.vars("sikb.guid-local-range");
    if(cached && sikbAcePositionInRange(cursor, cached)) return cached.guid;
    const started = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    const length = session.getLength();
    const foldGuid = sikbFirstGuidInFold(session, sikbAceFoldRangeAtCursor(session, cursor));
    const member = sikbFeatureMemberAtAceCursor(ace, session, cursor);
    let chars = SIKB_GUID_CURSOR_SCAN_MAX_CHARS_PER_DIRECTION;
    let lines = SIKB_GUID_CURSOR_SCAN_MAX_LINES_PER_DIRECTION;
    let lineChars = SIKB_GUID_CURSOR_LINE_MAX_CHARS_PER_DIRECTION;
    let window;
    let resolved = foldGuid ? { guid: foldGuid, distance: 0 } : null;
    while(true) {
        window = sikbAceLocalWindow(session, cursor, chars, lines, lineChars);
        if(foldGuid) break;
        if(member) {
            const line = String(session.getLine(cursor.row) || "");
            const local = sikbNearestGuidInLocalWindow({ text: line,
                cursorOffset: cursor.column });
            resolved = local && member.ids.has(local.guid) ? local :
                member.firstGuid ? { guid: member.firstGuid, distance: 0 } : null;
            break;
        }
        resolved = sikbNearestGuidInLocalWindow(window);
        const beforeComplete = window.start.row === 0 && window.start.column === 0;
        const afterComplete = window.end.row === length - 1 &&
            window.end.column === String(session.getLine(length - 1) || "").length;
        if(beforeComplete && afterComplete || resolved &&
            (beforeComplete || resolved.distance <= window.cursorOffset) &&
            (afterComplete || resolved.distance <= window.text.length - window.cursorOffset)) break;
        chars *= 2;
        lines *= 2;
        lineChars *= 2;
    }
    const ended = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    const metrics = ace.vars("sikb.guid-local-metrics") || {
        scans: 0, hits: 0, misses: 0, bytes: 0, lines: 0, maxBytes: 0, maxLines: 0, duration: 0
    };
    metrics.scans++;
    metrics.bytes += window.bytes;
    metrics.lines += window.lines;
    metrics.maxBytes = Math.max(metrics.maxBytes, window.bytes);
    metrics.maxLines = Math.max(metrics.maxLines, window.lines);
    metrics.duration += ended - started;
    metrics[resolved ? "hits" : "misses"]++;
    ace.vars("sikb.guid-local-metrics", metrics);
    ace.vars("sikb.guid-local-range", {
        guid: resolved ? resolved.guid : "",
        start: { row: cursor.row, column: cursor.column },
        end: { row: cursor.row, column: cursor.column }
    });
    return resolved ? resolved.guid : "";
}
function resolveSikbSourceIdentity(context) {
    return sikbGuidAtAceSelection(context && context.ace);
}
function focusSikbPreviewIdentity(identity, context) {
    const guid = sikbGuidOf(identity && (identity.key || identity.id || identity.value) || identity);
    if(!guid) return Promise.resolve(false);
    const current = () => context.generation === undefined ||
        context.root.vars(["document.sourceIdentity.scheduleGeneration"]) === context.generation;
    if(!current()) return Promise.resolve(false);
    const preview = context.root.qs("#preview");
    if(!preview) return Promise.resolve(false);
    const focusLatest = () => {
        if(!current() || !focusSikbRelatedProfiles(context.root, guid)) return Promise.resolve(false);
        const content = sikbPreviewContentNodeOf(preview);
        const selected = content && content.querySelector(".sikb-profile-card.selected");
        if(sikbSourceProfileVisibility(context.root, selected).visible) return Promise.resolve(true);
        return new Promise(resolve => {
            const retry = () => resolve(current() && focusSikbRelatedProfiles(context.root, guid));
            if(typeof window !== "undefined" && window.requestAnimationFrame instanceof Function) {
                window.requestAnimationFrame(retry);
            } else {
                setTimeout(retry, 0);
            }
        });
    };
    const pending = preview.vars("sikb.preview.pending");
    if(pending) {
        clearSikbProfileSelection(context.root);
        return Promise.resolve(pending.promise).then(focusLatest);
    }
    if(focusSikbRelatedProfiles(context.root, guid)) {
        const content = sikbPreviewContentNodeOf(preview);
        const selected = content && content.querySelector(".sikb-profile-card.selected");
        if(sikbSourceProfileVisibility(context.root, selected).visible) return Promise.resolve(true);
        return focusLatest();
    }
    if(sikbPreviewGridOf(preview)) return Promise.resolve(false);
    return Promise.resolve(renderSikbPreviewOnce(context.root)).then(focusLatest);
}
function invalidateSikbSourceIdentity(context) {
    const ace = context && context.ace;
    ace && ace.vars("sikb.guid-local-range", null);
    ace && ace.vars("sikb.feature-member-range", null);
}
async function nestedSikbValidationSource(root) {
    const resultNode = nodeForComponent(root);
    let node = root.vars(["sikb.validation.sourceNode"]) ||
        resultNode && resultNode.getParent && resultNode.getParent();
    while(node) {
        const parsed = await parsedSikbDocumentForNodeReady(node);
        const type = String(parsed && parsed.result.type || "");
        if(parsed && type.indexOf("/validatieresultaat/") === -1 &&
            type !== "sikb/log-toetsingsresultaat" && !isSikbTestingResult(parsed.result)) {
            return { node: node, form: parsed.root };
        }
        node = node.getParent && node.getParent();
    }
    return null;
}
function openSikbValidationSource(root, line, column, search) {
    const embedded = root.vars(["document.validationSource"]);
    if(embedded && embedded.form) return navigateSikbValidationSource(embedded.node, embedded.form, line, column, search);
    const sourceNode = root.vars(["sikb.validation.sourceNode"]);
    const sourceForm = root.vars(["sikb.validation.sourceForm"]) ||
        sourceNode && sourceNode.getForm && sourceNode.getForm();
    if(sourceForm) return navigateSikbValidationSource(sourceNode, sourceForm, line, column, search);
    return nestedSikbValidationSource(root).then(source => source ?
        navigateSikbValidationSource(source.node, source.form, line, column, search) : false
    ).catch(error => {
        root.print("SIKB-validatiebron openen mislukt", error);
        root.app().toast({ content: "Het bovenliggende SIKB-document kon niet worden geopend." });
        return false;
    });
}
function navigateSikbValidationSource(sourceNode, sourceForm, line, column, search) {
    let parent = sourceNode && sourceNode._parent;
    while(parent) {
        if(parent.setExpanded instanceof Function) parent.setExpanded(true);
        parent = parent._parent;
    }
    if(sourceNode) {
        sourceNode.makeVisible && sourceNode.makeVisible();
        const tree = sourceNode.getTree && sourceNode.getTree();
        if(tree && tree.setSelection) tree.setSelection([sourceNode]);
    }

    const goToSource = () => {
        const ace = sourceForm.qs("#ace");
        if(!ace) return;
        ace.show();
        const editor = ace.getEditor && ace.getEditor();
        if(!editor) return;
        if(search) {
            const guid = String(search).replace(/^_/, "");
            const definition = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(guid) ?
                editor.find("(?:^|\\s)(?:[\\w.-]+:)?id\\s*=\\s*[\"']_?" + guid + "[\"']", {
                    wrap: true, caseSensitive: false, wholeWord: false, regExp: true, preventScroll: true
                }) : null;
            sourceForm.vars("document.sourceIdentity.skipNextFindSync", true);
            editor.find(search, { wrap: true, caseSensitive: false, wholeWord: false, regExp: false });
            editor.execCommand("find");
            if(definition) {
                editor.selection.setRange(definition);
                editor.revealRange(definition);
            }
            sourceForm.vars("document.sourceIdentity.skipNextFindSync", false);
            sourceForm.clearTimeout && sourceForm.clearTimeout("document-source-identity-follow");
            focusSikbProfileSource(sourceForm, search);
            return;
        }
        editor.gotoLine(line, Math.max(0, column - 1), true);
        editor.focus();
    };
    const toggle = sourceForm.qs("#toggle-source");
    if(toggle && toggle.getState && toggle.getState() !== true) toggle.execute();
    window.setTimeout(goToSource, 0);
    return true;
}
function installSikbValidationSourceLinks(root, preview) {
    const node = preview && preview.getNode && preview.getNode();
    if(!node || node._sikbValidationSourceLinksInstalled) return;
    node._sikbValidationSourceLinksInstalled = true;
    node.addEventListener("click", evt => {
        let target = evt.target;
        while(target && target !== node && !(target.classList &&
            target.classList.contains("sikb-validation-source-link"))) {
            target = target.parentNode;
        }
        if(!target || target === node) return;
        evt.preventDefault();
        evt.stopPropagation();
        const message = target.getAttribute("data-message");
        if(message) {
            const toast = root.app().toast({
                content: "<button type='button' aria-label='Sluiten' class='sikb-validation-toast-close' " +
                    "style='float:right;margin:0 0 4px 12px;cursor:pointer'>×</button>" +
                    "<div style='overflow-wrap:anywhere;white-space:normal'>" +
                    sikbValidationMessageHtml(message) + "</div>",
                timeout: false,
                classes: "fade glassy"
            });
            const toastNode = toast.element.getNode();
            toastNode.style.maxWidth = "350px";
            toastNode.style.boxSizing = "border-box";
            toast.element.on("click", event => {
                let link = event.target;
                while(link && link !== toastNode && !(link.classList &&
                    (link.classList.contains("sikb-validation-toast-close") ||
                        link.classList.contains("sikb-validation-source-link")))) {
                    link = link.parentNode;
                }
                if(!link || link === toastNode) return;
                if(link.classList.contains("sikb-validation-toast-close")) return toast.close();
                event.preventDefault();
                openSikbValidationSource(root, Number(link.getAttribute("data-line")),
                    Number(link.getAttribute("data-column")), link.getAttribute("data-search"));
            });
        }
        openSikbValidationSource(root, Number(target.getAttribute("data-line")),
            Number(target.getAttribute("data-column")), target.getAttribute("data-search"));
    });
}
function renderSikbValidationPreview(component, result) {
    const root = component.up("Tabs<Document>:root") || component;
    const preview = component.ud("#preview");
    const previewHtml = component.ud("#sikb_preview_html") || preview;
    const filterPanel = component.ud("#sikb_preview_filter_panel");
    const tab = component.ud("#tab-preview");
    const view = result && result.view || {};
    const messages = Array.as(view.Messages || []);
    const lines = messages.length ? messages.map(sikbValidationMessageHtml).join("\n\n") :
        "Geen validatiefouten gevonden.";
    const status = messages.length === 1 ? "1 melding" :
        messages.length ? messages.length + " meldingen" : "Geen meldingen";

    if(!preview || !previewHtml || !tab) return false;
    filterPanel && filterPanel.hide();
    preview.addClass("sikb-validation-preview-container");
    preview.vars("sikb.preview.rendered", result);
    previewHtml.setContent(js.sf([
        "<section class='sikb-validation-preview'>",
            "<header><strong>SIKB-validatieresultaat</strong><span>%H</span></header>",
            "<pre tabindex='0'>%s</pre>",
        "</section>"
    ].join(""), status, lines));
    installSikbValidationSourceLinks(root, previewHtml);
    tab.set({ text: "Weergave", visible: true, selected: true });
    preview.show();
    root.vars("document.defaultTab", "tab-preview");
    return messages.length;
}
function refreshSikbPreview(component) {
    cancelSikbPreview(component);
    return renderSikbPreviewOnce(component);
}
function sikbPreviewRefNode(target) {
    let node = target;
    while (node && node.nodeType === 1) {
        if (node.getAttribute && node.getAttribute("data-sikb-ref")) return node;
        node = node.parentNode;
    }
    return null;
}
function sikbObjectOfType(value, type) {
    if (!value || typeof value !== "object" || objectTypeOf(value, "") !== type) return null;
    const key = Object.keys(value).filter(name => name.split(":").pop() === type)[0];
    return key ? Array.as(value[key])[0] : value;
}
function sikbCharacteristicInspectionValueOf(characteristic) {
    const result = characteristicResultValueOf(characteristic);
    return xlinkResolvedTargetsOf(result)[0] || result || textOf(js.get("immetingen:remarks", characteristic) || js.get("remarks", characteristic)) || characteristic;
}
function sikbInspectionNameOf(value) {
    const name = value && js.nameOf(value);
    return name && name !== "[object Object]" ? String(name).replace(/\s*\(urn:[^)]+\)\s*$/, "") : labelFromValue(value);
}
function sikbLayerRelatedObservationInspectObjectOf(layer) {
    const object = {};
    relatedObservationEntriesOf(layer).forEach(relatedObservation => {
        const targets = xlinkResolvedTargetsOf(relatedObservation).concat(Array.as(relatedObservation)).map(target => sikbObjectOfType(target, "Characteristic")).filter(Boolean);
        targets.forEach(characteristic => {
            const key = sikbInspectionNameOf(characteristicIndicatorValueOf(characteristic)) || relatedObservationLabelOf(relatedObservation).split(":")[0] || "Observation";
            const values = object[key] || (object[key] = []);
            pushUnique(values, sikbCharacteristicInspectionValueOf(characteristic));
        });
    });
    return object;
}
function sikbRelatedSamplingFeatureEntriesOf(instance) {
    return Array.as(instance["sam:relatedSamplingFeature"] || instance.relatedSamplingFeature || js.get("sam:relatedSamplingFeature", instance)) || [];
}
function sikbRelatedSamplingFeatureTargetOf(relation) {
    const complex = js.get("sam:SamplingFeatureComplex", relation) || js.get("SamplingFeatureComplex", relation);
    const related = js.get("sam:relatedSamplingFeature", complex) || js.get("relatedSamplingFeature", complex) || relation;
    return xlinkResolvedTargetsOf(related)[0] || js.get("@_xlink:href-resolved", relation) || js.get("@xlink:href-resolved", relation) || related;
}
function sikbRelatedSamplingFeatureInspectObjectOf(relation) {
    const target = sikbRelatedSamplingFeatureTargetOf(relation);
    const object = {
        Name: js.n(relation),
        Role: js.n(relationRoleOf(relation)),
        Related: js.n(target || relation),
        Relation: relation
    };
    if (target && target !== relation) {
        object.Target = target;
    }
    return object;
}
function sikbPreviewInspectObjectFor(instance, meta) {
    const type = meta && meta.type || objectTypeOf(instance, "Object") || "Object";
    const object = {};
    object[js.sf("%s: %n", type, instance)] = [instance];

    if (type === "Borehole") {
        object.Related = sikbRelatedSamplingFeatureEntriesOf(instance).map(sikbRelatedSamplingFeatureInspectObjectOf);
    } else if (type === "Layer") {
        const related = sikbLayerRelatedObservationInspectObjectOf(instance);
        Object.keys(related).forEach(key => object[key] = related[key]);
    }

    Object.keys(instance).forEach(k => {
        const value = instance[k];
        if ((value instanceof Array)) {
            object[k.split(":").pop()] = value;
        }
    });

    return object;
}
function openSikbPreviewInstance(preview, evt) {
    const content = sikbPreviewContentNodeOf(preview);
    const zoom = content && content._sikbProfileZoom;
    const focusButton = evt && evt.target && evt.target.closest && evt.target.closest("[data-sikb-profile-focus]");
    if(focusButton && zoom) {
        const card = focusButton.closest(".sikb-profile-card");
        setSikbProfileLayout(preview.up("Tabs<Document>:root"), "horizontal", 1);
        evt.preventDefault();
        evt.stopPropagation();
        return zoom.focusProfile(card);
    }
    if (zoom && zoom.focusProfileFromEvent instanceof Function && zoom.focusProfileFromEvent(evt)) {
        return true;
    }
    const node = sikbPreviewRefNode(evt && evt.target);
    const ref = node && node.getAttribute("data-sikb-ref");
    const item = ref && (preview.vars("sikb.preview.instances") || {})[ref];
    const instance = item && item.instance || item;
    const meta = item && item.meta || {};
    if (instance) {
        evt.preventDefault && evt.preventDefault();
        evt.stopPropagation && evt.stopPropagation();
        return H("Alphaview.csv", {
            sel: [sikbPreviewInspectObjectFor(instance, meta)],
            presentation: { compact: true }
        }).then(h => h.addClass("no-shrinking"));
    }
}
function isSikbPreviewFilterEvent(evt) {
    const target = evt && evt.target;
    return !! (target && target.closest && target.closest("[data-sikb-preview-filters], .sikb-vcl-filter-panel"));
}
/* Document metadata helpers */
function documentIdentityFor(action) {
    const doc = action.vars(["instance"]);
    const resource = action.vars(["resource"]);
    return js.get("uri", resource) || js.get("resource_.uri", doc) || js.get("_values.resource_.uri", doc) || js.get("id", doc) || js.get("_values.id", doc) || js.get("ID", doc) || js.get("uuid", doc) || js.get("naam", doc) || js.get("_values.naam", doc) || (doc && doc.getKey instanceof Function && doc.getKey()) || (action.up(":root").hashCode && action.up(":root").hashCode()) || "current";
}
function documentNameFor(action) {
    const doc = action.vars(["instance"]);
    const naam = js.get("_values.naam", doc);
    return naam || (doc && js.nameOf(doc)) || "SIKB document";
}
function documentUriFor(action) {
    const doc = action.vars(["instance"]);
    const resource = action.vars(["resource"]);
    return js.get("uri", resource) || js.get("resource_.uri", doc) || js.get("_values.resource_.uri", doc) || js.get("naam", doc) || js.get("_values.naam", doc) || documentNameFor(action);
}
function documentMapInfoFor(action) {
    return {
        id: documentIdentityFor(action),
        uri: documentUriFor(action),
        name: documentNameFor(action),
        root: action.up("Tabs<Document>:root")
    };
}
/* Action #validate-document */
function setSikbValidationStatus(component, status) {
    if (!component) return;
    component.syncClass("status-VALIDE status-WARNING status-NIET_VALIDE", [
        status === "VALIDE",
        status === "WARNING",
        status === "NIET_VALIDE"
    ]);
}
function clearValidationStatus(component) {
    setSikbValidationStatus(component);
}
function sikbValidationResultNodeFor(parent, id) {
    return parent && parent.getControls && parent.getControls()
        .filter(control => control.vars && control.vars(["resource.uri"]) === id)
        .pop();
}
function sikbValidationStatusOf(text) {
    const hasMessages = /<[^>]*ValidationMessage\b/i.test(text);
    const hasErrors = /<[^>]*(?:MessageType|Severity)\b[^>]*>\s*(?:Error|Fout|Fatal)/i.test(text);

    if (hasErrors) {
        return {
            code: "NIET_VALIDE",
            label: "NIET_VALIDE"
        };
    }
    if (hasMessages) {
        return {
            code: "WARNING",
            label: "WAARSCHUWING"
        };
    }
    return {
        code: "VALIDE",
        label: "VALIDE"
    };
}
function sikbValidationResultPrefixFor(type) {
    return (type || "Onderzoek").replace(new RegExp("[\\\\/:*?\"<>|]+", "g"), "-");
}
function openSikbValidationResult(action, text, status, validationType) {
    const sourceName = documentNameFor(action).replace(/\.[^.]+$/, "");
    const name = sikbValidationResultPrefixFor(validationType) + " - " + sourceName + " - validatie.xml";
    const id = "pouchdb://veldoffice/" + name;
    const parent = action.up("vcl/ui/Node-closeable");
    const sourceForm = action.up("Tabs<Document>:root") || action.up(":root");

    action.bubble("openform", {
        uri: "Tabs<Document>",
        title: name,
        parent: parent,
        params: {
            instance: {
                id: id,
                naam: name,
                omschrijving: "SIKB validatieresultaat"
            },
            resource: {
                uri: id,
                text: text,
                generated: Date.now()
            }
        },
        callback_node(node) {
			node.addClass("validation-result sikb-validation-result");
            node.vars("sikb.validation.sourceNode", parent);
            setSikbValidationStatus(node, status.code);
        },
        callback(form) {
            const node = form.up("vcl/ui/Node-closeable");
			form.vars("sikb.validation.sourceNode", parent);
			form.vars("sikb.validation.sourceForm", sourceForm);
			node.addClass("validation-result sikb-validation-result");
            setSikbValidationStatus(form, status.code);
            setSikbValidationStatus(node, status.code);
        }
    });
    setSikbValidationStatus(sikbValidationResultNodeFor(parent, id), status.code);
}
function validateSikbXml(action, evt, validationType) {
    const root = action.up("Tabs<Document>:root") || action.up();
    const ace = action.ud("#ace");
    const console = action.ud("#console");
    const loading = action.ud("#loading");
    const node = action.up("vcl/ui/Node-closeable");
    const text = ace.getValue();
    const endpoint = "/sikb-validatie?name=0101&type=" + encodeURIComponent(validationType || "Onderzoek");
    const validateAction = root.qs("#validate-document") || action;
    const baseContent = validateAction.revertPropertyValue("content");
    const base = (baseContent.match(/.*>/) || [baseContent])[0];

    loading.show();
    clearValidationStatus(root);
    clearValidationStatus(node);

	const request = root.vars(["document.validation.track"])(action, signal => fetch(endpoint, {
        method: "POST",
        cache: "no-cache",
		signal: signal,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            content: text
        })
    }).then(res => res.text().then(text => {
        if (!res.ok) {
            throw text;
        }

        const status = sikbValidationStatusOf(text);
        setSikbValidationStatus(root, status.code);
        setSikbValidationStatus(node, status.code);
        validateAction.set("content", js.sf("%s %s", base, status.label));

        openSikbValidationResult(action, text, status, validationType);
        return text;
    })).
    finally(() => loading.setTimeout("hide", 250)));
	return console.print("SIKB validatieresultaat", request);
}
/* Map layer helpers for show-sikb-... actions */
function textLabelOfNode(node) {
    const text = node && node.getNode && node.getNode("text");
    const label = text && text.qs && text.qs(".label");
    return (label && (label.textContent || label.innerText) || "").trim();
}
function findDocumentLayerNode(OL, info) {
    if (info && info.node) return info.node;
    const root = OL && OL.udown && (OL.udown("#root-features") || OL.udown("#root-layers"));
    const infoKey = layerKeyForInfo(info);
    const identities = [info && info.id, info && info.uri].filter(Boolean);
    const names = identities.length ? [] : [info && info.name, info && info.uri].filter(Boolean);
    let found = null;
    let foundScore = -1;
    const visit = node => {
        if (!node || !node.getControls) return;
        const layer = node.vars && node.vars("layer");
        const document = layer && layer.document;
        const olLayer = node.vars && node.vars("ol");
        const label = textLabelOfNode(node).replace(/\s+\(\d+\)$/, "");
        const documentIdentities = [document && document.id, document && document.uri, document && document.key].filter(Boolean);
        const hasDocumentIdentity = identities.some(identity => documentIdentities.indexOf(identity) !== -1);
        let score = -1;
        if (olLayer) {
            node.getControls().forEach(visit);
            return;
        }
        if (layer && (layer.key === infoKey || layer.pathKey === infoKey)) score = 60;
        if (hasDocumentIdentity) score = Math.max(score, 40);
        if (names.indexOf(label) !== -1) score = Math.max(score, 80);
        if (score > foundScore) {
            found = node;
            foundScore = score;
        }
        node.getControls().forEach(visit);
    };
    visit(root);
    return found;
}
function layerKeyForInfo(info) {
    return "extra-layers/document-sikb/" + (info.id || info.uri || info.name || "current");
}
function sikbMapLayerKeysForMode(info, mode) {
    const rootKey = layerKeyForInfo(info);
    const layerKeyByMode = {
        project: "project",
        borehole: "borehole",
        soillocation: "soillocation",
        trench: "trench",
        location: "locatie",
        onderzoek: "onderzoek",
        meetpunt: "meetpunt"
    };
    return layerKeyByMode[mode] ? [rootKey + "/" + layerKeyByMode[mode], rootKey] : [rootKey];
}
function activateSikbMapSection(action, OL) {
    const home = action.up("Home<>:root") || OL && OL.up && OL.up("Home<>:root") ||
        action.app().qs("Home<Onderzoek>:root") || action.app().qs("Home<>:root");
    const node = (action.vars(["mapWorkspace"]) || {}).home || home && home.qs && home.qs("#node_geoview");
    const tree = home && home.qs && home.qs("#tree");
    if(node) {
        node.makeVisible && node.makeVisible();
        tree && tree.setSelection && tree.setSelection([node]);
        node.scrollIntoView && node.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    }
}

function testingLayerKeyForDocs(layerInfo, testDocs, signature) {
    const suffix = signature ? "/" + String(signature).replace(/[^A-Za-z0-9_.+-]/g, "-") : "";
    return layerKeyForInfo(layerInfo) + "/toetsing" + suffix;
}
function testingLayerKeyForInput(root, baseKey, inputUri, signature) {
    if(!inputUri || !root) return baseKey;
    let ownKey = null, occupied = false;
    const visit = node => {
        if(!node) return;
        const config = node.vars instanceof Function && node.vars("layer");
        const key = config && (config.persistKey || config.key);
        const workspace = config && config.workspace;
        if(key === baseKey) occupied = true;
        if(key && workspace && workspace.botovaInputUri === inputUri &&
            workspace.botovaSignature === signature) ownKey = key;
        (node.getControls instanceof Function && node.getControls() || []).forEach(visit);
    };
    visit(root);
    if(ownKey) return ownKey;
    if(!occupied) return baseKey;
    const marker = baseKey.lastIndexOf("/toetsing/");
    return marker === -1 ? baseKey : baseKey.slice(0, marker) + "/toetsing-input/" +
        encodeURIComponent(inputUri) + baseKey.slice(marker + "/toetsing".length);
}
function addFeatureLayerToMap(OL, info, name, key, features, style, legend) {
    return addFeatureLayersToMap(OL, info, [{
        name: name,
        key: key,
        features: features,
        style: style,
        legend: legend
    }]);
}
function sikbLegendGeometryTypes(features) {
    const types = {};
    (features || []).forEach(feature => {
        const geometry = feature && feature.getGeometry && feature.getGeometry();
        const type = geometry && geometry.getType && geometry.getType();
        if (type) types[type] = true;
    });
    return types;
}
function sikbLegendForEntry(entry) {
    const legend = entry.legend || [];
    const types = sikbLegendGeometryTypes(entry.features);
    const hasSurface = types.Polygon || types.MultiPolygon || types.Circle;
    const hasLine = types.LineString || types.MultiLineString || types.Curve || types.MultiCurve;
    const hasPoint = types.Point || types.MultiPoint;
    const radius = hasSurface || hasLine ? "0" : hasPoint ? undefined : undefined;
    return legend.map(item => Object.assign({}, item, { radius: radius }));
}
function mapFeatureLayerEvent(OL, info, parent, entry) {
    const layer = createVectorLayer(entry.name, entry.features, entry.style).layer;
    layer.set("document", info);
    return {
        parent: parent,
        layer: {
            key: js.sf("%s/%s", layerKeyForInfo(info), entry.key),
            name: entry.name,
            layer: layer,
            features: entry.features,
            style: entry.style,
            legend: sikbLegendForEntry(entry),
            runtime: true,
            closeable: false,
            checked: true,
            root: parent ? undefined : {
                key: "Documenten",
                name: "Documenten",
                expanded: true
            },
            path: parent ? undefined : [{
                key: layerKeyForInfo(info),
                name: info.name || info.uri || "SIKB document",
                index: info.mapDocumentIndex,
                expanded: true,
                runtime: true,
                closeable: true,
                document: info
            }],
            document: info
        }
    };
}
function addFeatureLayersToMap(OL, info, entries) {
    const layerNeeded = OL && OL.qs && OL.qs("#ol-layer-needed");
    entries = (entries || []).filter(entry => entry && entry.features && entry.features.length);
    if (!layerNeeded || !entries.length) return 0;
    const parent = findDocumentLayerNode(OL, info);
    const events = entries.map(entry => mapFeatureLayerEvent(OL, info, parent, entry));

    if (events.length === 1) {
        layerNeeded.execute(events[0]);
    } else {
        layerNeeded.execute({
            layers: events
        });
    }
    return entries.reduce((count, entry) => count + entry.features.length, 0);
}
function addImsikbEntityLayerToMap(OL, info, result, layerModule) {
    return SikbDocumentLayers.addEntityLayerToMap(OL, info, result, layerModule, {
        onTiming: (label, timing) => printSikbTiming(OL || {},
        label, timing)
    });
}
function addKnownImsikbEntityLayersToMap(OL, info, result) {
    return SikbDocumentLayers.addEntityLayersToMap(OL, info, result, {
        layerModules: SIKB_IMSIKB_ENTITY_LAYERS,
        onTiming: (label, timing) => printSikbTiming(OL || {},
        label, timing)
    });
}
function legacySikbLayerSpecs() {
    return [{
        name: "Locatie",
        key: "sikb:Locatie",
        layerKey: "locatie",
        style: SikbStyles.Project,
        legend: [{
            color: "rgba(255, 204, 51, 0.25)",
            borderColor: "#ff9900",
            title: "Locatie",
            radius: "0"
        }]
    },
    {
        name: "Onderzoek",
        key: "sikb:Onderzoek",
        layerKey: "onderzoek",
        style: SikbStyles.Project,
        legend: [{
            color: "rgba(255, 204, 51, 0.25)",
            borderColor: "#ff9900",
            title: "Onderzoek",
            radius: "0"
        }]
    },
    {
        name: "Meetpunt",
        key: "sikb:Meetpunt",
        layerKey: "meetpunt",
        style: SikbStyles.Borehole,
        legend: [{
            color: "rgba(56, 121, 217, 0.85)",
            title: "Meetpunt"
        }]
    }];
}
function legacyFeatureLayerEntry(legacy, spec) {
    const features = (legacy[spec.name] || []).map((obj, index) => {
        const feature = createFeature(obj, spec.name, index, legacyObjectGeometry(spec.name, obj));
        feature && feature.set(spec.key, obj);
        return feature;
    }).filter(Boolean);
    return {
        name: spec.name,
        key: spec.layerKey,
        features: features,
        style: spec.style,
        legend: spec.legend
    };
}
function addLegacyObjectLayerToMap(OL, info, result, spec) {
    const xml = sikbXmlOfResult(result);
    if (!xml) return 0;
    const entry = legacyFeatureLayerEntry(collectLegacySikbObjects(xml), spec);
    return addFeatureLayerToMap(OL, info, entry.name, entry.key, entry.features, entry.style, entry.legend);
}
function addExtraSikbLayersToMap(OL, action, result, info, opts) {
    return SikbSampleLayers.addToMap(OL, info || documentMapInfoFor(action), result, opts);
}
function xmlLocalNameOf(key) {
    return String(key || "").split(":").pop();
}
function wrappedSikbFeatureCollectionOf(xml, seen) {
    if (!xml || typeof xml !== "object") return null;
    seen = seen || [];
    if (seen.indexOf(xml) !== -1) return null;
    seen.push(xml);

    const keys = Object.keys(xml);
    const collectionKey = keys.filter(key => xmlLocalNameOf(key) === "FeatureCollectionIMSIKB0101")[0];
    if (collectionKey) {
        const wrapper = {};
        wrapper[collectionKey] = xml[collectionKey];
        return wrapper;
    }
    const featureMemberKey = keys.filter(key => xmlLocalNameOf(key) === "featureMember")[0];
    if (featureMemberKey) {
        return {
            "imsikb0101:FeatureCollectionIMSIKB0101": xml
        };
    }
    for (let i = 0; i < keys.length; ++i) {
        const wrapped = wrappedSikbFeatureCollectionOf(xml[keys[i]], seen);
        if (wrapped) return wrapped;
    }
    return null;
}
function resolveSikbXlinks(xml) {
    const wrapped = wrappedSikbFeatureCollectionOf(xml);
    if (!wrapped) return null;
    try {
        return Xml.gml(wrapped);
    } catch(e) {
        if (typeof console !== "undefined" && console.warn) {
            console.warn("[Document.sikb] Xml.gml xlink resolve failed", e);
        }
        return null;
    }
}
function registerSikbGmlLookupKey(index, key, obj) {
    if (key === undefined || key === null || key === "") return;

    String(key).split(/\s+/).filter(Boolean).forEach(part => {
        const value = part.replace(/^#/, "");
        const bare = value.replace(/^_/, "");

        index[part] = obj;
        index[value] = obj;
        index["#" + value] = obj;
        index[bare] = obj;
        index["#" + bare] = obj;
        index["_" + bare] = obj;
        index["#_" + bare] = obj;
    });
}
function lookupSikbGmlId(index, ref) {
    if (ref === undefined || ref === null || ref === "") return null;

    const value = String(ref).replace(/^#/, "");
    const bare = value.replace(/^_/, "");
    return index[ref] || index[value] || index["#" + value] || index[bare] || index["#" + bare] || index["_" + bare] || index["#_" + bare] || null;
}
function sikbGmlIndexForRoot(root) {
    const result = root && root.vars && root.vars("parser-document-result");
    const xml = sikbXmlOfResult(result);
    if (!xml) return null;

    const cache = root.vars("sikb.resolveGmlId.cache");
    if (cache && cache.result === result && cache.xml === xml) return cache.index;

    const index = Object.create(null);
    collectIdentifiedObjects(xml).forEach(obj => {
        idKeysOf(obj).forEach(key => registerSikbGmlLookupKey(index, key, obj));
    });
    root.vars("sikb.resolveGmlId.cache", {
        result: result,
        xml: xml,
        index: index
    });
    return index;
}
function sikbLocalGmlIdResolverForRoot(root) {
    if (!root || !root.vars) return null;
    return ref => {
        const index = sikbGmlIndexForRoot(root);
        return index && lookupSikbGmlId(index, ref);
    };
}
function ensureSikbResolveGmlIdInterface(root) {
    if (!root || !root.vars) return null;

    let resolver = root.vars("resolveGmlId");
    if (resolver instanceof Function) return resolver;

    resolver = sikbLocalGmlIdResolverForRoot(root);
    root.vars("resolveGmlId", resolver);
    return resolver;
}
function childDocumentRootsForNode(node, docs) {
    return node ? (docs || []).filter(doc => doc.node && nodeContains(node, doc.node)).map(doc => doc.root).filter(Boolean) : [];
}
function extendSikbResolveGmlIdInterface(root, extraRoots) {
    if (!root || !root.vars) return null;

    const localResolver = sikbLocalGmlIdResolverForRoot(root);
    const roots = [root].concat(extraRoots || []).filter(Boolean).filter((value, index, all) => all.indexOf(value) === index);
    const resolvers = roots.map(sikbLocalGmlIdResolverForRoot).filter(Boolean);
    const resolver = ref => {
        let target = null;
        resolvers.some(resolveGmlId => {
            target = resolveGmlId(ref);
            return !! target;
        });
        return target;
    };

    root.vars("sikb.resolveGmlId.local", localResolver);
    root.vars("sikb.resolveGmlId.roots", roots);
    root.vars("resolveGmlId", resolver);
    return resolver;
}
function sikbLinkGmlIdResolverForAction(action) {
    const currentRoot = action.up("Tabs<Document>:root") || action.up(":root");
    const currentNode = nodeForComponent(action);
    const parentNode = currentNode && currentNode.getParent && currentNode.getParent();
    const grandparentNode = parentNode && parentNode.getParent && parentNode.getParent();
    const docs = parsedSikbDocumentsFor(action);
    const nodes = [currentNode, parentNode, grandparentNode].filter(Boolean);
    const roots = nodes.map(documentRootForNode)
        .concat(childDocumentRootsForNode(grandparentNode || parentNode || currentNode, docs))
        .concat(currentRoot).filter(Boolean).filter((root, index, all) => all.indexOf(root) === index);
    nodes.forEach(node => {
        const root = documentRootForNode(node);
        if (root) extendSikbResolveGmlIdInterface(root, roots);
    });

    const resolvers = roots.map(ensureSikbResolveGmlIdInterface).filter(Boolean);

    return ref => {
        let target = null;
        resolvers.some(resolveGmlId => {
            target = resolveGmlId(ref);
            return !! target;
        });
        return target;
    };
}
function summarizeSikbGmlView(view) {
    return view && Object.keys(view).reduce((acc, key) => {
        acc[key] = Array.as(view[key]).length;
        return acc;
    },
    {});
}
/* Action #link */
function linkSikbDocument(action) {
    const result = action.vars(["parser-document-result"]) || {};
    const xml = sikbXmlOfResult(result);
    if (!xml) {
        action.app().toast({
            content: "<b>Let op</b><br>Geen SIKB XML gevonden.",
            classes: "fade glassy"
        });
        return null;
    }

    const xlinks = resolveSikbXlinks(xml);
    const observations = BotovaTesting.linkTestingObservations(xml, {
        resolveGmlId: sikbLinkGmlIdResolverForAction(action)
    });
    action.print("SIKB links", {
        xlinks: summarizeSikbGmlView(xlinks),
        observations: observations
    });
    action.print("SIKB relatedObservations", observations.relatedObservations);
    action.app().toast({
        content: js.sf("<b>Gelinkt</b><br>%d toetsing-koppelingen", observations.links),
        classes: "fade glassy"
    });
    invalidateSikbPreview(action);
    return {
        observations: observations
    };
}
function sikbXmlOfResult(result) {
    return result && (result.sikbXml || result.sikbRoot || result.xml || result.root);
}
function sikbModelOfResult(result) {
    return result && SikbDocumentModel && SikbDocumentModel.from(result);
}
function isSikbResult(result) {
    const type = result && result.type || "";
    return !! (result && (
    type.startsWith("sikb/") || js.get("capabilities.sikb", result) || result.sikbXml || result.sikbRoot));
}
function isSikbTestingResult(result) {
    return BotovaTesting.isTestingResult(result);
}
function addSikbTestingDepthGroupsForTrajectory(groups, top, bottom) {
    if (top === null) return;
    bottom = bottom === null ? top : bottom;
    if (top < 100) {
        groups.bovengrond = {
            key: "bovengrond",
            name: "Grond - bovengrond (<100 cm-mv)",
            sort: 1
        };
    }
    if (bottom > 100 || top >= 100) {
        groups.ondergrond = {
            key: "ondergrond",
            name: "Grond - ondergrond (>=100 cm-mv)",
            sort: 2
        };
    }
}
function sikbTestingMaterialTextOf(obj) {
    return [
    materialLabelOf(obj), textOf(js.get("spec:materialClass", obj)), textOf(js.get("immetingen:materialClass", obj)), textOf(js.get("imsikb0101:materialClass", obj)), normalizedReference(js.get("spec:materialClass", obj) || js.get("immetingen:materialClass", obj) || js.get("imsikb0101:materialClass", obj) || js.get("materialClass", obj))].filter(Boolean).join(" ");
}
function isSikbTestingGroundwaterObject(obj) {
    return /grondwater|urn:2|id:2(?:\b|$)/i.test(sikbTestingMaterialTextOf(obj));
}
function sikbTestingCollectRelatedSamples(sample, context, samples, seen, depth) {
    const key = cachedObjectKeyOf(context, sample, featureNameOf(sample, ""));
    seen = seen || {};
    depth = depth || 0;
    if (!sample || seen[key] || depth > 8) return samples;
    seen[key] = true;
    pushUnique(samples, sample);

    resolveRelationTargets(sample, context.sampleIndex || {},
    relation => !isBoreholeRelation(relation) && !isReverseSampleRelation(relation)).forEach(target => sikbTestingCollectRelatedSamples(target, context, samples, seen, depth + 1));
    return samples;
}
function sikbTestingDirectRelatedSamples(sample, context) {
    const samples = [];
    if (!sample || !context || !context.sampleIndex) return samples;

    relationEntriesOf(sample).forEach(relation => {
        if (isBoreholeRelation(relation) || isReverseSampleRelation(relation)) return;
        resolveRelationTargets(sample, context.sampleIndex, rel => rel === relation).forEach(target => pushUnique(samples, target));
    });
    return samples;
}
function sikbTestingDepthObjectsForItem(item, contexts) {
    const objects = [];
    const add = value => value && pushUnique(objects, value);

    add(item && item.sourceEntry && item.sourceEntry.sample);
    contexts.forEach(context => {
        sikbTestingDirectRelatedSamples(item && item.sourceEntry && item.sourceEntry.sample, context).forEach(add);
    });
    if (!objects.length) {
        add(item && item.testingEntry && item.testingEntry.sample);
    }
    return objects;
}
function sikbTestingDepthGroupsForObjects(objects) {
    const groups = {};

    if (objects.some(isSikbTestingGroundwaterObject)) {
        return [{
            key: "grondwater",
            name: "Grondwater",
            sort: 3
        }];
    }

    objects.forEach(obj => {
        const top = upperDepthOf(obj);
        if (top === null) return;
        const bottom = lowerDepthOf(obj);
        addSikbTestingDepthGroupsForTrajectory(groups, top, bottom === null ? depthOf(obj) : bottom);
    });

    return Object.keys(groups).map(key => groups[key]).sort((left, right) => left.sort - right.sort);
}
function enrichSikbTestingItemsWithParentDepthGroups(items, sourceDocs) {
    const contexts = (sourceDocs || []).map(doc => createSikbPreviewContext(doc && doc.result)).filter(Boolean);
    const stats = {
        items: items.length,
        enriched: 0
    };

    if (!contexts.length) return stats;
    items.forEach(item => {
        const depthGroups = sikbTestingDepthGroupsForObjects(sikbTestingDepthObjectsForItem(item, contexts));

        if (depthGroups.length) {
            item.depthGroups = depthGroups;
            stats.enriched++;
        }
    });
    return stats;
}
function linkSikbTestingDocsForMap(action, docs) {
    const stats = {
        docs: 0,
        links: 0,
        externalXlinks: 0,
        relatedObservations: 0
    };

    (docs || []).forEach(doc => {
        const result = doc && doc.result;
        if (!result || !isSikbTestingResult(result)) return;
        const linked = BotovaTesting.linkTestingObservations(result);
        stats.docs++;
        stats.links += linked && linked.links || 0;
        stats.externalXlinks += linked && linked.externalXlinks || 0;
        stats.relatedObservations += linked && linked.relatedObservations && linked.relatedObservations.length || 0;
    });
    return stats;
}
function sikbTestingAnalysisLabelNeedsName(analysis, current) {
    const keys = idKeysOf(analysis);
    return !current || keys.indexOf(current) !== -1 || /^_?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(current));
}
function sikbTestingReadableAnalysisName(analysis) {
    return [
    analysisParameterLabel(analysis), analysisValueLabel(analysis)].filter(Boolean).join(": ");
}
function prepareSikbTestingAnalysisLabels(items) {
    const stats = {
        analyses: 0,
        named: 0
    };
    (items || []).forEach(item => (item.calculatedAnalyses || []).forEach(analysis => {
        if (!analysis || typeof analysis !== "object") return;
        stats.analyses++;
        const name = sikbTestingReadableAnalysisName(analysis);
        const current = featureNameOf(analysis, "");
        if (!name || !sikbTestingAnalysisLabelNeedsName(analysis, current)) return;
        analysis.name = name;
        analysis["immetingen:name"] = name;
        stats.named++;
    }));
    return stats;
}
function compareSikbTestingCode(left, right) {
    const leftNumber = parseInt(String(left).replace(/\D/g, ""), 10);
    const rightNumber = parseInt(String(right).replace(/\D/g, ""), 10);
    if (isFinite(leftNumber) && isFinite(rightNumber) && leftNumber !== rightNumber) {
        return leftNumber - rightNumber;
    }
    return String(left).localeCompare(String(right));
}
function sikbTestingCodesForItem(item) {
    const codes = [];
    const addCode = code => {
        if (!code) return;
        code = String(code).toUpperCase();
        if (!/^T/.test(code)) code = "T" + code;
        pushUnique(codes, code);
    };

    (item && item.conclusions || []).concat(item && item.allConclusions || []).forEach(conclusion => addCode(BotovaTesting.toetsingCodeOfConclusion(conclusion)));
    (item && item.toetsingen || []).forEach(label => {
        (String(label).match(/\bT\d+[A-Z]?\b/ig) || []).forEach(addCode);
    });
    return codes.sort(compareSikbTestingCode);
}
function sikbTestingSignatureForItem(item) {
    const codes = sikbTestingCodesForItem(item);
    return codes.length ? codes.join("+") : "unknown";
}
function sikbTestingUnique(values) {
    return (values || []).filter((value, index, arr) => value && arr.indexOf(value) === index);
}
function sikbTestingConclusionOfAnalysis(analysis) {
    return analysis && (analysis["imsikb0101:testingConclusion"] || analysis.testingConclusion);
}
function sikbTestingAnalysisMatchesParamGroup(analysis, paramGroup) {
    const group = BotovaTesting.paramGroupOfCalculatedAnalysis(analysis);
    return group && (group === paramGroup.key || group === paramGroup.name);
}
function sikbTestingConclusionsForParamGroup(item, paramGroup, analyses) {
    const conclusions = sikbTestingUnique((analyses || []).map(sikbTestingConclusionOfAnalysis).filter(Boolean));
    if (!conclusions.length || !(item.conclusions || []).length) return conclusions;
    const mapped = conclusions.filter(conclusion => item.conclusions.indexOf(conclusion) !== -1);
    return mapped.length ? mapped : conclusions;
}
function sikbTestingItemForParamGroup(item, paramGroup) {
    const analyses = (item.calculatedAnalyses || []).filter(analysis => sikbTestingAnalysisMatchesParamGroup(analysis, paramGroup));
    if (!analyses.length) {
        return item.paramGroups.length === 1 ? item : null;
    }

    const conclusions = sikbTestingConclusionsForParamGroup(item, paramGroup, analyses);
    const allConclusions = (item.allConclusions || []).filter(conclusion => conclusions.indexOf(conclusion) !== -1);
    const toetsoordelen = sikbTestingUnique(conclusions.map(BotovaTesting.toetsoordeelOfConclusion).filter(Boolean));
    if (!toetsoordelen.length) return null;

    return Object.assign({},
    item, {
        calculatedAnalyses: analyses,
        conclusions: conclusions,
        allConclusions: allConclusions.length ? allConclusions : conclusions,
        toetsoordelen: toetsoordelen,
        informativeToetsoordelen: (item.informativeToetsoordelen || []).filter(toetsoordeel => toetsoordelen.indexOf(toetsoordeel) !== -1),
        allToetsoordelen: (item.allToetsoordelen || []).filter(toetsoordeel => toetsoordelen.indexOf(toetsoordeel) !== -1),
        toetsmeldingen: sikbTestingUnique(conclusions.map(BotovaTesting.toetsmeldingOfConclusion).filter(Boolean)),
        toetsingen: sikbTestingUnique(conclusions.map(conclusion => BotovaTesting.toetsingLabelOfConclusion(conclusion, "Toetsing")).filter(Boolean)),
        paramGroups: [paramGroup]
    });
}
function splitSikbTestingItemsByParamGroup(items) {
    return (items || []).reduce((all, item) => {
        const groups = item.paramGroups || [];
        const split = groups.length > 1 ? groups.map(paramGroup => sikbTestingItemForParamGroup(item, paramGroup)).filter(Boolean) : [item];

        return all.concat(split.length ? split : [item]);
    }, []);
}
function sikbTestingToetsoordeelCode(toetsoordeel) {
    if (!toetsoordeel) return "";
    if (typeof toetsoordeel === "string" || typeof toetsoordeel === "number") {
        return String(toetsoordeel).split(":").pop();
    }
    return [
    toetsoordeel.ID, toetsoordeel.id, toetsoordeel.ServiceID, toetsoordeel.serviceId, toetsoordeel.Value, toetsoordeel.value, toetsoordeel.Waarde, toetsoordeel.waarde, toetsoordeel._Data, toetsoordeel.data, toetsoordeel["#text"]].filter(value => value !== undefined && value !== null && value !== "").map(value => String(value).split(":").pop())[0] || "";
}
function sikbTestingToetsoordeelIndex(toetsoordeel) {
    const code = sikbTestingToetsoordeelCode(toetsoordeel);
    return SIKB_TOETSOORDEEL_INDEX_BY_CODE[code] !== undefined ? SIKB_TOETSOORDEEL_INDEX_BY_CODE[code] : -1;
}
function sikbTestingToetsoordeelRecord(toetsoordeel) {
    const code = sikbTestingToetsoordeelCode(toetsoordeel);
    return (toetsoordeel && toetsoordeel.Volgorde !== undefined ? toetsoordeel : null) || (code && SIKB_TOETSOORDEEL_BY_CODE[code]);
}
function sikbTestingToetsoordeelSeverity(toetsoordeel) {
    const record = sikbTestingToetsoordeelRecord(toetsoordeel);
    const volgorde = record && parseFloat(record.Volgorde);
    return isFinite(volgorde) ? volgorde : 0;
}
function compareSikbTestingToetsoordeelIndex(left, right) {
    return (sikbTestingToetsoordeelSeverity(right) - sikbTestingToetsoordeelSeverity(left)) || (sikbTestingToetsoordeelIndex(left) - sikbTestingToetsoordeelIndex(right));
}
function sortSikbTestingToetsoordelenByCodeList(values) {
    return (values || []).slice().sort(compareSikbTestingToetsoordeelIndex);
}
function sikbTestingWorstToetsoordeelSeverityForItem(item) {
    return (item && item.toetsoordelen || []).map(sikbTestingToetsoordeelSeverity).reduce((highest, index) => Math.max(highest, index), -1);
}
function orderSikbTestingItemToetsoordelenByCodeList(item) {
    if (!item) return item;
    return Object.assign({},
    item, {
        toetsoordelen: sortSikbTestingToetsoordelenByCodeList(item.toetsoordelen),
        informativeToetsoordelen: sortSikbTestingToetsoordelenByCodeList(item.informativeToetsoordelen),
        allToetsoordelen: sortSikbTestingToetsoordelenByCodeList(item.allToetsoordelen)
    });
}
function orderSikbTestingItemsByCodeList(items) {
    return (items || []).map(orderSikbTestingItemToetsoordelenByCodeList).sort((left, right) => sikbTestingWorstToetsoordeelSeverityForItem(right) - sikbTestingWorstToetsoordeelSeverityForItem(left));
}
function sikbTestingItemGroupsBySignature(items) {
    const groups = {};

    (items || []).forEach(item => {
        const signature = sikbTestingSignatureForItem(item);
        const group = groups[signature] || (groups[signature] = {
            signature: signature,
            name: signature === "unknown" ? "Toetsing" : js.sf("Toetsing [%s]", signature),
            items: []
        });
        group.items.push(item);
    });

    return Object.keys(groups).sort(compareSikbTestingCode).map(key => groups[key]);
}
function findSikbLayerNodeByKey(parent, key) {
    let found = null;
    const visit = node => {
        if (found || !node || !node.getControls) return;
        const layer = node.vars && node.vars("layer");
        const layerKey = layer && (layer.persistKey || layer.key);
        if (layerKey === key) {
            found = node;
            return;
        }
        node.getControls().forEach(visit);
    };
    visit(parent);
    return found;
}
function sikbLayerCountHtml(count) {
    return count > 0 ? js.sf(" <a href='#' class='legend-count' style='font-size:0.8em'>(%d)</a>", count) : js.sf(" <span class='disabled count legend-count'>(%d)</span>", count || 0);
}
function renameSikbTestingLayerNode(parent, key, name, count) {
    const node = findSikbLayerNodeByKey(parent, key);
    const layer = node && node.vars && node.vars("layer");
    const olLayer = node && node.vars && node.vars("ol");
    if (!node || !layer) return;

    layer.name = name;
    layer.count = count;
    if (olLayer && olLayer.set instanceof Function) {
        olLayer.set("name", name);
    }
    if (node.setText instanceof Function) {
        node.setText(js.sf("<input type='checkbox'%s><span class='label'>%H</span>%s", layer.checked === false ? "" : " checked", name, sikbLayerCountHtml(count)));
    }
}
function nodeForComponent(component) {
    return component && component.up && component.up(req("vcl/ui/Node"));
}
function documentRootForNode(node) {
    const control = node && node.vars && node.vars("control");
    return control && control._form;
}
function nodeContains(parent, node) {
    while (node) {
        if (node === parent) return true;
        node = node.getParent && node.getParent();
    }
    return false;
}
function parsedSikbDocumentForRoot(root) {
    const result = root && root.vars && root.vars("parser-document-result");
    if (!isSikbResult(result)) {
        return null;
    }
    return {
        root: root,
        node: nodeForComponent(root),
        result: result,
        info: documentMapInfoFor(root)
    };
}
function parsedSikbDocumentForNode(node) {
    return parsedSikbDocumentForRoot(documentRootForNode(node));
}
async function parsedSikbDocumentForNodeReady(node, options = {}) {
    const parsed = parsedSikbDocumentForNode(node);
    if(parsed || !node) return parsed;
    if(options.loadingScope === "local" && node.vars instanceof Function) {
        node.vars("document.loading.scope", "local");
        const resource = node.vars("resource");
        if(resource) resource.loadingScope = "local";
    }
    const control = node.vars instanceof Function && node.vars("control") ||
        node.getVar instanceof Function && node.getVar("control") ||
        node.apply instanceof Function && node.apply("vcl/ui/Node.getControl", [node.scope()]);
    if(!control) return null;
    if(options.loadingScope === "local" && control.vars instanceof Function) {
        control.vars("document.loading.scope", "local");
    }
    if(control.forceLoad instanceof Function) await Promise.resolve(control.forceLoad());
    for(let attempt = 0; attempt < 400; attempt++) {
        const form = control.getForm instanceof Function && control.getForm() || control._form;
        const ready = form && form.vars instanceof Function && form.vars("parser-document-ready");
        if(ready) {
            await ready;
            return parsedSikbDocumentForNode(node);
        }
        const result = parsedSikbDocumentForNode(node);
        if(result) return result;
        await new Promise(resolve => setTimeout(resolve, 25));
    }
    return parsedSikbDocumentForNode(node);
}
function parsedSikbDocumentsFor(action) {
    const currentRoot = action.up("Tabs<Document>:root") || action.up(":root");
    const roots = (action.app().qsa("Tabs<Document>:root") || []).concat(currentRoot ? [currentRoot] : []).filter(Boolean).filter((root, index, arr) => arr.indexOf(root) === index);
    return roots.map(parsedSikbDocumentForRoot).filter(Boolean);
}
async function addSikbTestingLayersToMap(OL, action, currentResult, info, options = {}) {
    const started = Date.now();
    const timing = {};
    const layerNeeded = OL && OL.qs && OL.qs("#ol-layer-needed");
    const map = OL && OL.vars && OL.vars("map");
    if (!layerNeeded || !map) return { count: 0, info: info };

    const currentRoot = action.up("Tabs<Document>:root") || action.up(":root");
    const currentNode = nodeForComponent(action);
    const parentNode = currentNode && currentNode.getParent && currentNode.getParent();
    const grandparentNode = parentNode && parentNode.getParent && parentNode.getParent();
    const docs = parsedSikbDocumentsFor(action).slice();
    (options.testingDocuments || []).filter(Boolean).forEach(doc => {
        if(!docs.some(existing => existing.node === doc.node)) docs.push(doc);
    });
    timing.documents = Date.now() - started;
    const currentDoc = docs.filter(doc => doc.root === currentRoot)[0] || {
        root: currentRoot,
        node: currentNode,
        result: currentResult,
        info: info
    };
    const currentIsTesting = isSikbTestingResult(currentDoc.result);
    const parentDoc = currentIsTesting ? parsedSikbDocumentForNode(parentNode) : null;
    const sourceAncestorDoc = options.sourceDocument || await parsedSikbDocumentForNodeReady(
        currentIsTesting ? grandparentNode : parentNode, { loadingScope: "local" });
    const childDocs = currentNode ? docs.filter(doc => doc.node && doc.node !== currentNode && nodeContains(currentNode, doc.node)) : [];
    const siblingTestDocs = currentIsTesting && parentNode ? docs.filter(doc => doc.node && nodeContains(parentNode, doc.node) && isSikbTestingResult(doc.result)) : [];
    let testDocs = options.exactTestingDocuments ? options.testingDocuments :
        currentIsTesting ? (siblingTestDocs.length ? siblingTestDocs : [currentDoc]) : childDocs.filter(doc => isSikbTestingResult(doc.result));
    let sourceDocs = currentIsTesting ? [sourceAncestorDoc].filter(Boolean) :
        [sourceAncestorDoc || currentDoc].filter(doc => doc && !isSikbTestingResult(doc.result));
    let layerInfo = sourceDocs[0] && sourceDocs[0].info || info;
    let linkStats = linkSikbTestingDocsForMap(action, testDocs);
    timing.links = Date.now() - started - timing.documents;
    let items = SikbTestingLayers.matchTestingItems(testDocs, sourceDocs);
    timing.matches = Date.now() - started - timing.documents - timing.links;
    if (!items.length && !options.exactTestingDocuments && !sourceAncestorDoc && !parentDoc && (!currentIsTesting || !grandparentNode)) {
        testDocs = currentIsTesting ? [currentDoc] : docs.filter(doc => isSikbTestingResult(doc.result));
        sourceDocs = currentIsTesting ? docs.filter(doc => !isSikbTestingResult(doc.result)) : [currentDoc].filter(doc => !isSikbTestingResult(doc.result));
        if (currentIsTesting && sourceDocs[0]) {
            layerInfo = sourceDocs[0].info;
        }
        linkStats = linkSikbTestingDocsForMap(action, testDocs);
        items = SikbTestingLayers.matchTestingItems(testDocs, sourceDocs);
    }
    const unmatchedDocuments = options.exactTestingDocuments ? testDocs.filter(doc =>
        !items.some(item => item.testingEntry && item.testingEntry.document === doc)) : [];
    if (!items.length) return options.exactTestingDocuments ?
        { count: 0, info: layerInfo, unmatchedDocuments } : { count: 0, info: layerInfo };
    await yieldSikbPreviewPaint();
    const depthStats = enrichSikbTestingItemsWithParentDepthGroups(items, sourceDocs);
    const labelStats = prepareSikbTestingAnalysisLabels(items);
    timing.enrichment = Date.now() - started - timing.documents - timing.links - timing.matches;
    if ((depthStats.enriched || linkStats.links || linkStats.externalXlinks || labelStats.named) && action.print instanceof Function) {
        action.print("SIKB toetsing kaartvoorbereiding", {
            depth: depthStats,
            links: linkStats,
            labels: labelStats
        });
    }
    items = splitSikbTestingItemsByParamGroup(items);
    items = orderSikbTestingItemsByCodeList(items);
    await yieldSikbPreviewPaint();
    timing.grouping = Date.now() - started - timing.documents - timing.links - timing.matches - timing.enrichment;

    const inputDoc = currentIsTesting ? parentDoc : currentDoc;
    const inputNode = options.inputNode || (currentIsTesting ? parentNode : currentNode);
    const inputResource = inputNode && inputNode.vars instanceof Function && inputNode.vars(["resource"]) ||
        inputNode && inputNode.getVar instanceof Function && inputNode.getVar("resource");
    const inputUri = inputResource && inputResource.uri || inputDoc && inputDoc.info && inputDoc.info.uri;
    const added = sikbTestingItemGroupsBySignature(items).reduce((added, group) => {
        const parent = findDocumentLayerNode(OL, layerInfo);
        const root = parent || (OL.udown && (OL.udown("#root-features") || OL.udown("#root-layers")));
        if(options.botovaMapSignatures && options.botovaMapSignatures.indexOf(group.signature) === -1) return added;
        if(options.botovaMapToets && group.signature.toUpperCase().split("+").indexOf(
            "T" + String(options.botovaMapToets).replace(/^T/i, "").toUpperCase()) === -1) return added;
        const key = testingLayerKeyForInput(root,
            testingLayerKeyForDocs(layerInfo, testDocs, group.signature), inputUri, group.signature);
        const previous = findSikbLayerNodeByKey(root, key);
        const previousConfig = previous && previous.vars && previous.vars("layer");
        const previousUris = previousConfig && previousConfig.workspace && previousConfig.workspace.documentUris || [];
        const resultUris = previous ? Array.from(new Set(group.items.map(item => {
            const document = item && item.testingEntry && item.testingEntry.document || {};
            return document.info && (document.info.uri || document.info.id) || botovaChildUri(document.node);
        }).filter(Boolean))).sort() : [];
        if(previous && resultUris.length && resultUris.join("\n") === previousUris.slice().sort().join("\n")) {
            return added + (previousConfig.count || 0);
        }
        const wasChecked = previousConfig && previousConfig.checked !== false;
        const wasExpanded = previous && (previous.isExpanded instanceof Function ? previous.isExpanded() : previous._expanded);
        if(previous) {
            const previousLayer = previous.vars("ol");
            if(previousLayer && map.getLayers && map.getLayers().getArray().indexOf(previousLayer) !== -1)
                map.getLayers().remove(previousLayer);
            previous.destroy();
        }
        const count = SikbTestingLayers.addToMap(OL, layerInfo, group.items, {
            checked: previous ? wasChecked : undefined,
            expanded: previous ? wasExpanded : undefined,
            parent: parent,
            key: key,
            restored: options.restored === true,
            botovaInputUri: inputUri,
            botovaSignature: group.signature
        });
        renameSikbTestingLayerNode(root, key, group.name, count);
        return added + count;
    },
    0);
    timing.layers = Date.now() - started - timing.documents - timing.links - timing.matches - timing.enrichment - timing.grouping;
    timing.total = Date.now() - started;
    if(action.print instanceof Function) action.print("SIKB toetsing kaarttijd", timing);
    const outcome = { count: added, info: layerInfo };
    if(options.exactTestingDocuments) outcome.unmatchedDocuments = unmatchedDocuments;
    return outcome;
}
/* Facet activation and action dispatch */
function sikbVersionNumberOf(value) {
    return SikbProfiles.sikbVersionNumberOf(value);
}
function sikbVersionOf(result, xml) {
    return SikbProfiles.sikbVersionOf(result, xml);
}
function sikbValidationSupportedForVersion(value) {
    const major = parseInt(value, 10);
    return isNaN(major) || (major > 9 && major !== 12);
}
function createSikbActivationContext(result) {
    result = result || {};
    const type = result.type || "";
    const xml = sikbXmlOfResult(result);
    const version = sikbVersionOf(result, xml);
    const isValidationResult = type.startsWith("sikb/validatieresultaat/");
    const isSikb9 = !!legacySikbVersionOf(xml);
    return {
        xml: xml,
        type: type,
        version: version,
        isValidationResult: isValidationResult,
        isSikb9: isSikb9,
        isLegacySikb: isSikb9 || (!isNaN(version) && version <= 10)
    };
}
function sikbMapMenuVisibility(result, context) {
    const visible = {
        document: !context.isValidationResult,
        project: false,
        borehole: false,
        soillocation: false,
        trench: false,
        sample: false,
        testing: false,
        location: false,
        onderzoek: false,
        meetpunt: false
    };
    if(context.isValidationResult) return visible;

    if(context.isLegacySikb) {
        const legacy = collectLegacySikbObjects(context.xml);
        visible.location = legacy.Locatie.length > 0;
        visible.onderzoek = legacy.Onderzoek.length > 0;
        visible.meetpunt = legacy.Meetpunt.length > 0;
    } else {
        const model = sikbModelOfResult(result);
        visible.project = SikbProjectLayer.collectObjects(result).length > 0;
        visible.borehole = SikbBoreholeLayer.collectObjects(result).length > 0;
        visible.soillocation = SikbSoilLocationLayer.collectObjects(result).length > 0;
        visible.trench = SikbTrenchLayer.collectObjects(result).length > 0;
        visible.sample = model.collectType("samples").length > 0;
    }
    visible.testing = isSikbTestingResult(result);
    return visible;
}
function syncSikbMapMenu(action, result, context) {
    const visible = sikbMapMenuVisibility(result, context);
    const node = nodeForComponent(action);
    rememberSikbTestingNode(node, visible.testing);
    Object.keys(visible).forEach(name => {
        action.ud("#show-sikb-" + name + "-on-map").setVisible(visible[name]);
    });
    action.ud("#show-sikb-document-on-map-seperator").setVisible(visible.document &&
        Object.keys(visible).some(name => name !== "document" && name !== "testing" && visible[name]));
    action.ud("#show-sikb-testing-on-map-seperator").setVisible(visible.testing);
    return visible;
}
function enableSikbFollowEditorByDefault(root, ordinarySikb, isValidationResult, opts) {
	if(!ordinarySikb || isValidationResult || opts.facet === false ||
		root.vars(["document.sourceIdentity.userSelected"]) === true ||
		root.vars(["document.sourceIdentity.followEditor"]) === true ||
		!(root.vars(["document.resolveSourceIdentity"]) instanceof Function) ||
		!(root.vars(["document.focusPreviewIdentity"]) instanceof Function)) return false;
	return root.vars(["document.sourceIdentity.setFollow"])(root, true, false);
}
function sikbSummaryLocalName(value) {
    return stripSikbXmlNamespacePrefix(value).split(":").pop().toLowerCase();
}
function activateSikbFacetUi(action, opts) {
    opts = opts || {};
    const root = action.up("Tabs<Document>:root") || action.up(":root") || action;
    const result = action.vars(["parser-document-result"]) || {};
    const context = createSikbActivationContext(result);
    const isValidationResult = context.isValidationResult;
	const sikbType = String(result.type || "");
	const ordinarySikb = sikbType === "sikb" || sikbType.startsWith("sikb/");
    const isModernSikb = !isValidationResult && !context.isLegacySikb;
    const onderzoekImportVisible = result.type === "sikb/bodeminformatie/9.1.0";
    const sikbValidationSupported = sikbValidationSupportedForVersion(context.version);
    const validateDocumentVisible = opts.validateDocumentVisible !== undefined ? opts.validateDocumentVisible : false;
    const validateSikbRequested = opts.validateSikbVisible !== undefined ? opts.validateSikbVisible : true;
    const validateSikbVisible = ordinarySikb && validateSikbRequested && !isValidationResult && sikbValidationSupported;
    const validateDocument = root.qs("#validate-document");
	const runPrintAction = root.qs("#execute-run-print");
	runPrintAction && runPrintAction.setVisible(false);
	const documentActionsMenu = root.qs("#document-actions-menu");
	documentActionsMenu && documentActionsMenu.setVisible(onderzoekImportVisible);

    if(opts.facet !== false) {
        root.vars("document.facet", opts.facet || "sikb");
        root.vars("document.getSpecificFacet", null);
        root.vars("document.applySpecificFacet", null);
    }
    action.vars("sikb.activation-context", context);
    if(ordinarySikb) {
        const setSummary = root.vars(["document.setSummary"]);
        if(setSummary instanceof Function) setSummary(null);
    }
	action.ud("#show-on-map").setVisible(!isValidationResult);
	validateDocument.setEnabled(!isValidationResult && sikbValidationSupported);
	validateDocument.setVisible(validateDocumentVisible);
	const filterToggle = action.ud("#toggle-sikb-preview-filters");
	filterToggle && filterToggle.setVisible(!isValidationResult);
	root.vars("document.resolveSourceIdentity", isValidationResult ? null : resolveSikbSourceIdentity);
	root.vars("document.focusPreviewIdentity", isValidationResult ? null : focusSikbPreviewIdentity);
	root.vars("document.clearPreviewIdentity", isValidationResult ? null : clearSikbProfileSelection);
	root.vars("document.sourceIdentity.svgDiagnostics", !isValidationResult);
	root.vars("document.sourceIdentity.managedViewport", !isValidationResult);
	root.vars("document.sourceIdentity.visibility", isValidationResult ? null : sikbSourceProfileVisibility);
	root.vars("document.invalidateSourceIdentity", isValidationResult ? null : invalidateSikbSourceIdentity);
	root.vars("sikb.validation.openSource", isValidationResult ? null : openSikbValidationSource);
	const syncSourceIdentityOption = root.vars(["document.sourceIdentity.syncOption"]);
	syncSourceIdentityOption instanceof Function && syncSourceIdentityOption(root);
	root.vars("document.validation.actions", ordinarySikb && sikbValidationSupported && !isValidationResult ?
		SIKB_VALIDATION_TYPES.map(type => ({ action: sikbValidationActionNameFor(type),
			menu: "validate-sikb-xml", default: type === "Onderzoek" })) : []);
	root.vars(["document.validation.sync"])(root);
	enableSikbFollowEditorByDefault(root, ordinarySikb, isValidationResult, opts);
	setSikbPreviewFiltersVisible(action, false);
    action.ud("#validate-sikb-xml").setVisible(validateSikbVisible);
    action.ud("#import-sikb-onderzoek-menu-item").setVisible(onderzoekImportVisible);
    action.ud("#import-sikb-onderzoek").setEnabled(onderzoekImportVisible);
    SIKB_VALIDATION_TYPES.forEach(type => {
        const validationAction = action.ud("#" + sikbValidationActionNameFor(type));
        validationAction && validationAction.setEnabled(validateSikbVisible);
    });
    action.ud("#import-gisdb-sikb").setVisible(!isValidationResult && context.version >= parseFloat("12.0.0"));
    action.ud("#import-veldoffice-sikb9").setVisible(context.isSikb9);
	if(isValidationResult) {
		renderSikbValidationPreview(action, result);
	} else {
		action.ud("#tab-preview").setVisible(true);
		const installSourceIdentity = root.vars(["document.sourceIdentity.install"]);
		installSourceIdentity instanceof Function && installSourceIdentity(root);
	}
    action.ud("#toetsen-sikb").setVisible(isModernSikb);
    const mapVisibility = syncSikbMapMenu(action, result, context);
    const profileOptionsVisible = !isValidationResult && !mapVisibility.testing;
    root.vars("document.options.forceVisible", profileOptionsVisible);
    const optionsMenu = action.ud("#document-options-menu");
    optionsMenu && optionsMenu.setVisible(true);
    action.ud("#export-bkn-template-excel").setVisible(!isValidationResult);
    action.ud("#export-bkn-template-excel-button").setVisible(!isValidationResult);
    action.ud("#export-bkn-boskalis-excel").setVisible(!isValidationResult);
    action.ud("#export-bkn-boskalis-excel-button").setVisible(!isValidationResult);
    action.ud("#export-bkn-v202612-excel").setVisible(!isValidationResult);
    action.ud("#export-bkn-v202612-excel-button").setVisible(!isValidationResult);
    action.ud("#export-bkn-template-seperator").setVisible(!isValidationResult);
    syncSikbPreviewSvgExportAction(action);
    return context;
}
function activateSikbFacet(action) {
    const started = Date.now();
    const root = action.up("Tabs<Document>:root") || action.up(":root") || action;
    root.vars("document.parse", parseSikbDocument);
    const contextStarted = Date.now();
    const context = activateSikbFacetUi(action);
    const contextDuration = Date.now() - contextStarted;
    printSikbTiming(action, "activate", {
        total: Date.now() - started,
        context: contextDuration,
        ui: Date.now() - started - contextDuration,
        type: context.type,
        version: context.version,
        legacy: context.isLegacySikb,
        validation: context.isValidationResult
    });
}
function activateParsedSikbFacet(root) {
    enhanceSikbValidationData(root);
    enhanceSikbBotovaData(root);
    const action = root && root.down("#activate-document-facet");
    if(action) {
        activateSikbFacetUi(action);
    }
}
// Traverse the actual resource nodes, loading candidate XML forms locally without selecting or expanding them.
async function nestedSikbTestingDocuments(sourceNode) {
    const nodes = [];
    const visit = node => {
        (node && node.getControls instanceof Function ? node.getControls() : []).slice().forEach(child => {
            nodes.push(child);
            visit(child);
        });
    };
    visit(sourceNode);
    const failures = [];
    const parsed = await Promise.all(nodes.map(async node => {
        const uri = botovaChildUri(node);
        if(!/\.xml(?:[?#].*)?$/i.test(uri) || /(?:-log-|BoToVa-fout)/i.test(uri)) return null;
        try {
            const doc = await parsedSikbDocumentForNodeReady(node, { loadingScope: "local" });
            const type = doc && doc.result && doc.result.type || "";
            if(!doc && /Toetsingsresultaat/i.test(uri)) failures.push({ node, error: new Error("Toetsresultaat kon niet worden gelezen") });
            return doc && !/log-toetsingsresultaat|validatieresultaat/i.test(type) &&
                isSikbTestingResult(doc.result) ? doc : null;
        } catch(error) {
            failures.push({ node, error });
            return null;
        }
    }));
    return { documents: parsed.filter(Boolean), failures };
}
function groupNestedSikbTestingDocuments(documents) {
    const groups = new Map();
    const seen = new Set();
    documents.forEach(doc => {
        const identity = botovaChildUri(doc.node) || doc.node;
        if(seen.has(identity)) return;
        seen.add(identity);
        const parent = doc.node && doc.node.getParent && doc.node.getParent();
        if(!parent) return;
        if(!groups.has(parent)) groups.set(parent, []);
        if(!groups.get(parent).some(existing => existing.node === doc.node)) groups.get(parent).push(doc);
    });
    return groups;
}
async function addNestedSikbTestingLayers(OL, action, result, info, nested, evt) {
    const sourceNode = nodeForComponent(action);
    const sourceDocument = evt && evt.sourceDocument ||
        { node: sourceNode, root: action.up("Tabs<Document>:root") || action.up(":root"), result, info };
    let count = 0;
    for(const [inputNode, testingDocuments] of groupNestedSikbTestingDocuments(nested.documents)) {
        try {
            const added = await addSikbTestingLayersToMap(OL, action, result, info,
                Object.assign({}, evt || {}, { sourceDocument, inputNode, testingDocuments, exactTestingDocuments: true }));
            count += added.count;
            (added.unmatchedDocuments || []).forEach(doc => nested.failures.push({
                node: doc.node, error: new Error("Geen toetsresultaten met brongeometrie")
            }));
            if(!added.count && !(added.unmatchedDocuments || []).length)
                nested.failures.push({ node: inputNode, error: new Error("Geen toetsresultaten met brongeometrie") });
        } catch(error) { nested.failures.push({ node: inputNode, error }); }
    }
    return count;
}
function rememberSikbTestingNode(node, testing) {
    if(!node || !(node.vars instanceof Function)) return;
    const resource = node.vars("resource");
    const byResource = new WeakMap();
    if(resource && typeof resource === "object") byResource.set(resource, !!testing);
    node.vars("sikb.map.testingResult", { byResource: byResource,
        withoutResource: !resource, testing: !!testing });
}
function knownSikbTestingNode(node) {
    if(!node || node._destroyed || !(node.vars instanceof Function)) return null;
    const known = node.vars("sikb.map.testingResult");
    const resource = node.vars("resource");
    if(!known) return null;
    if(resource && typeof resource === "object") return known.byResource.get(resource) === true;
    return known.withoutResource && known.testing;
}
function registeredSikbTestingNode(parent, node) {
    const runs = botovaTestingRuns.get(parent) || [];
    // Reconciled filenames alone are not proof; fresh service runs retain their response text.
    return runs.some(run => (run.files || []).some(file =>
        file.kind === "result" && typeof file.text === "string" && file.node === node));
}
function knownNestedSikbTesting(sourceNode) {
    const children = sourceNode && sourceNode.getControls instanceof Function ? sourceNode.getControls() : [];
    return (children || []).some(child => {
        const known = knownSikbTestingNode(child);
        return (known === null ? registeredSikbTestingNode(sourceNode, child) : known) ||
            knownNestedSikbTesting(child);
    });
}
function syncNestedSikbTestingMenu(popup) {
    const action = popup.ud("#activate-document-facet");
    if(!action) return;
    const node = nodeForComponent(action);
    const ownTesting = knownSikbTestingNode(node);
    const nested = !ownTesting && knownNestedSikbTesting(node);
    const visible = ownTesting || nested;
    popup.ud("#show-sikb-testing-on-map").setVisible(visible);
    popup.ud("#show-sikb-testing-on-map-seperator").setVisible(visible);
    popup.ud("#show-sikb-document-on-map").setContent(sikbLocale(nested ?
        "-map-document-with-testing" : "-map-document-all"));
}
function watchNestedSikbTestingMenu(popup) {
    stopWatchingNestedSikbTestingMenu(popup);
    let subscriptions = [], disposed = false, rebindPending = false;
    const unbind = () => {
        subscriptions.forEach(({ node, token, listeners, method }) => {
            const active = listeners && listeners._listeners && listeners._listeners[method];
            if(node._listeners === listeners && active && active.includes(token[method])) node.un(token);
        });
        subscriptions = [];
    };
    const changed = structural => {
        if(disposed || popup._destroyed) return;
        syncNestedSikbTestingMenu(popup);
        if(structural && !rebindPending) {
            rebindPending = true;
            Promise.resolve().then(() => {
                rebindPending = false;
                if(disposed || popup._destroyed) return;
                unbind();
                bind(nodeForComponent(popup.ud("#activate-document-facet")));
                syncNestedSikbTestingMenu(popup);
            });
        }
    };
    const bind = node => {
        if(!node || node._destroyed) return;
        if(node.on instanceof Function && node.un instanceof Function) {
            ["insertControl", "removeControl", "setVar", "setVars"].forEach(method => {
                const token = node.on(method, () => changed(method === "insertControl" || method === "removeControl"), true);
                subscriptions.push({ node: node, token: token, listeners: node._listeners, method: method });
            });
        }
        const children = node.getControls instanceof Function ? node.getControls() : [];
        (children || []).slice().forEach(bind);
    };
    popup._sikbMapMenuStop = () => { disposed = true; unbind(); };
    bind(nodeForComponent(popup.ud("#activate-document-facet")));
    syncNestedSikbTestingMenu(popup);
}
function stopWatchingNestedSikbTestingMenu(popup) {
    if(popup._sikbMapMenuStop) popup._sikbMapMenuStop();
    popup._sikbMapMenuStop = null;
}
async function showSikbOnMap(action, mode, evt) {
    const result = action.vars(["parser-document-result"]);
    if(mode === "testing" && !(evt && evt.restored)) {
        action.app().toast({
            content: "<b>Kaartlaag voorbereiden...</b><br>Toetsingsresultaten worden gekoppeld aan monsters.",
            classes: "fade glassy"
        });
        await yieldSikbPreviewPaint();
    }
    sikbModelOfResult(result);
    const menubar = action.ud("#menubar");
    let OL = (action.vars(["mapWorkspace"]) || {}).map || menubar.udr("OpenLayers<Onderzoek>:root");
    if (!OL || !(OL.vars && OL.vars("map"))) {
        if(!(evt && evt.restored) && !isAltEvent(evt)) {
            activateSikbMapSection(action, OL);
            for(let attempt = 0; attempt < 400; attempt++) {
                OL = (action.vars(["mapWorkspace"]) || {}).map || menubar.udr("OpenLayers<Onderzoek>:root");
                if(OL && OL.vars && OL.vars("map")) break;
                await new Promise(resolve => setTimeout(resolve, 25));
            }
        }
    }
    if (!OL || !(OL.vars && OL.vars("map"))) {
        action.app().toast({
            content: "<b>Actie vereist</b><br>De Kaart-sectie is nog niet beschikbaar.",
            classes: "fade glassy"
        });
        return;
    }

    const info = documentMapInfoFor(action);
    let focusInfo = info;
    let added = 0;
    let nested = null;
    const sourceTesting = mode === "testing" && !isSikbTestingResult(result);
    if(mode === "document" || sourceTesting) {
        nested = await nestedSikbTestingDocuments(nodeForComponent(action));
    }
    if (mode === "project") {
        added = addImsikbEntityLayerToMap(OL, info, result, SikbProjectLayer);
    } else if (mode === "borehole") {
        added = addImsikbEntityLayerToMap(OL, info, result, SikbBoreholeLayer);
    } else if (mode === "soillocation") {
        added = addImsikbEntityLayerToMap(OL, info, result, SikbSoilLocationLayer);
    } else if (mode === "trench") {
        added = addImsikbEntityLayerToMap(OL, info, result, SikbTrenchLayer);
    } else if (mode === "sample") {
        added = addExtraSikbLayersToMap(OL, action, result, info, {
            trenches: false,
            lazy: false
        });
        if (!added) {
            action.app().toast({
                content: "<b>Let op</b><br>Geen sample-geometrieën gevonden.",
                classes: "fade glassy"
            });
            return;
        }
        action.app().toast({
            content: "<b>Klaar</b><br>Sample-laag klaargezet.",
            classes: "fade glassy"
        });
        await OL.ud("#ol-document-added").execute({
            keys: sikbMapLayerKeysForMode(info, mode), restored: evt && evt.restored === true
        });
        return;
    } else if (sourceTesting) {
        added = await addNestedSikbTestingLayers(OL, action, result, info, nested, evt);
    } else if (mode === "testing") {
        const testingLayer = await addSikbTestingLayersToMap(OL, action, result, info, evt);
        added = testingLayer.count;
        focusInfo = testingLayer.info;
    } else if (mode === "location") {
        added = addLegacyObjectLayerToMap(OL, info, result, legacySikbLayerSpecs()[0]);
    } else if (mode === "onderzoek") {
        added = addLegacyObjectLayerToMap(OL, info, result, legacySikbLayerSpecs()[1]);
    } else if (mode === "meetpunt") {
        added = addLegacyObjectLayerToMap(OL, info, result, legacySikbLayerSpecs()[2]);
    } else if (mode === "document") {
        added = SikbDocumentLayers.addToMap(OL, info, result, {
            skipExisting: true,
            onTiming: (label, timing) => printSikbTiming(OL || {},
            label, timing)
        });
        added += await addNestedSikbTestingLayers(OL, action, result, info, nested, evt);
    } else {
        added = addKnownImsikbEntityLayersToMap(OL, info, result);
    }
    if(nested && nested.failures.length && !(evt && evt.restored)) {
        console.error("SIKB toetslagen konden niet allemaal worden toegevoegd", nested.failures);
        action.app().toast({ content: "<b>Let op</b><br>Niet alle toetsresultaten konden aan de kaart worden toegevoegd.", classes: "fade glassy" });
    }
    if (!added) {
        if(evt && evt.restored) return 0;
        if (mode === "testing") {
            action.app().toast({
                content: "<b>Let op</b><br>Geen toetsingsresultaten met brongeometrie gevonden.",
                classes: "fade glassy"
            });
            return;
        }
        action.app().toast({
            content: "<b>Let op</b><br>Geen SIKB geometrieën gevonden.",
            classes: "fade glassy"
        });
        return;
    }
    await OL.ud("#ol-document-added").execute({
        keys: sikbMapLayerKeysForMode(focusInfo, mode), restored: evt && evt.restored === true
    });
    if(evt && evt.restored) return added;
    if(mode === "testing") MapState.scheduleCapture(action);
    if(nested && nested.failures.length) return added;
    action.app().toast({
        content: js.sf("<b>Klaar</b><br>%H geladen",
            String(info.name || documentUriFor(action)).split("/").pop()),
        classes: "fade glassy"
    });
}
let botovaResultSequence = 0;
const botovaLoadingNodeCounts = new WeakMap();
const botovaTestingUiStates = new WeakMap();
const botovaInputNodes = new WeakMap();
const botovaPreparedSources = new WeakMap();
const botovaTestingRuns = new WeakMap();
const botovaOverviewLinks = new WeakMap();
const botovaOverviewExpanded = new WeakMap();
const botovaRetrying = new WeakMap();
const botovaSummaryQueues = new WeakMap();
const botovaActiveRequests = new WeakMap();
const botovaMapWatches = new WeakMap();
function botovaMapSelectionFor(parent, toets) {
    const ctx = BotovaMapSelection.context(parent);
    return { context: ctx, entries: BotovaMapSelection.entries(ctx, toets) };
}
function watchBotovaMapSelection(parent, ctx) {
    const previous = botovaMapWatches.get(parent);
    if(previous && previous.context.ol === (ctx && ctx.ol) && previous.context.map === (ctx && ctx.map) &&
        previous.context.uri === (ctx && ctx.uri)) return;
    if(previous) previous.dispose();
    if(!ctx || !ctx.uri) { botovaMapWatches.delete(parent); return; }
    const dispose = BotovaMapSelection.watch(ctx, () => {
        if(!parent._destroyed) refreshBotovaTestingOverview(parent);
    });
    botovaMapWatches.set(parent, { context: ctx, dispose: dispose });
    if(!previous && parent.once instanceof Function) parent.once("destroy", () => {
        const current = botovaMapWatches.get(parent);
        if(current) current.dispose();
        botovaMapWatches.delete(parent);
    });
}
function botovaRun(parent, toets, id) {
    let runs = botovaTestingRuns.get(parent);
    if(!runs) {
        runs = [];
        botovaTestingRuns.set(parent, runs);
    }
    const run = { toets: String(toets).replace(/^T/i, ""), id: id, status: "pending", files: [] };
    runs.push(run);
    refreshBotovaTestingOverview(parent);
    return run;
}
function botovaRunFinished(parent, run, files, error) {
    const seen = new Set();
    run.files = files.filter(file => {
        const key = file.uri || botovaChildUri(file.node) || file.node || file;
        if(seen.has(key)) return false;
        seen.add(key);
        return true;
    });
    run.status = error || !run.files.some(file => file.kind === "result") ? "error" : "result";
    refreshBotovaTestingOverview(parent);
}
function botovaChildUri(child) {
    if(!child) return "";
    const resource = child.vars instanceof Function && child.vars(["resource"]) ||
        child.getVar instanceof Function && child.getVar("resource") ||
        child.resource || {};
    return resource.uri || child.uri || "";
}
function isBotovaInputResource(resource, name) {
    const uri = resource && resource.uri || "";
    return !!resource && (resource.botovaPrepared === true ||
        [name, resource.name, uri.split("/").pop()].some(value => /^BoToVa-heen\.xml$/i.test(value || "")) ||
        /-botova-heen-[a-z0-9]+-[a-z0-9]+\.xml$/i.test(uri) ||
        /^veldoffice:\/\/onderzoek\/document\/[1-9]\d*\/BoToVa-heen-[0-9a-f]{64}\.zip\/BoToVa-heen\.xml$/i.test(uri));
}
function sikbTestingInputNodes(sourceNode) {
    return sourceNode && sourceNode.getControls instanceof Function ?
        sourceNode.getControls().filter(node => {
            const resource = node && node.vars instanceof Function && node.vars(["resource"]) ||
                node && node.getVar instanceof Function && node.getVar("resource");
            return isBotovaInputResource(resource, resource && resource.name);
        }) : [];
}
function reconcileBotovaTestingRuns(parent) {
    const children = parent && parent.getControls instanceof Function && parent.getControls() || [];
    if(!children.length) return;
    let runs = botovaTestingRuns.get(parent);
    if(!runs) {
        runs = [];
        botovaTestingRuns.set(parent, runs);
    }
    const known = new Set(runs.flatMap(run =>
        run.files.map(file => file.uri || botovaChildUri(file.node)).filter(Boolean)));
    children.forEach(child => {
        const uri = botovaChildUri(child);
        if(!uri || known.has(uri)) return;
        const name = uri.split("/").pop();
        const match = /^(Toetsingsresultaat|BoToVa-fout)-T?([a-z0-9]+)(-log)?-(.+)\.(?:xml|txt)$/i.exec(name);
        if(!match) return;
        const toets = match[2];
        const kind = match[1].toLowerCase() === "botova-fout" ? "error" :
            match[3] ? "log" : "result";
        const id = toets + ":" + match[4];
        let run = runs.find(item => item.id === id ||
            item.toets.toLowerCase() === toets.toLowerCase() &&
            (match[4] === item.id || match[4].endsWith("-" + item.id)));
        if(!run) {
            run = { toets: toets, id: id, status: "pending", files: [] };
            runs.push(run);
        }
        run.files.push({ kind: kind, node: child, uri: uri });
        run.status = run.files.some(file => file.kind === "result") ? "result" : "error";
        known.add(uri);
    });
}
function botovaFileKind(file) {
    const uri = file.uri || botovaChildUri(file.node);
    return /-log-/i.test(uri.split("/").pop()) ? "log" : file.kind;
}
function botovaOverviewResultStatus(run) {
    if(run.status !== "result") return run.status;
    const results = run.files.filter(file => botovaFileKind(file) === "result");
    let unchecked = false;
    const nulIds = BotovaTesting.nulToetsoordeelIdsOfToetsing(run.toets);
    for(const file of results) {
        if(file.informative === true) return "result";
        if(file.informative === false) continue;
        const node = file.node;
        const resource = node && node.vars instanceof Function && node.vars(["resource"]) ||
            node && node.getVar instanceof Function && node.getVar("resource") ||
            node && node.resource || {};
        const text = file.text || resource.text || node && node.text;
        if(!text) {
            unchecked = true;
            continue;
        }
        try {
            file.informative = BotovaStreamResult.hasInformativeClassification(text, code => {
                const match = String(code).match(/(?:^|[:#])(\d+)\s*$/);
                return !!match && nulIds.indexOf(match[1]) === -1;
            });
            if(file.informative) return "result";
        } catch(error) {
            unchecked = true;
        }
    }
    return unchecked ? "unchecked" : "no-results";
}
function botovaRetryableFailure(run) {
    if(run.status !== "error") return false;
    const errors = run.files.filter(file => botovaFileKind(file) === "error");
    if(!errors.length) return true;
    return errors.every(file => {
        const node = file.node;
        const resource = node && node.vars instanceof Function && node.vars(["resource"]) ||
            node && node.getVar instanceof Function && node.getVar("resource") ||
            node && node.resource || {};
        const message = String(file.text || resource.text || node && node.text || "").trim();
        return !message || /^(?:no|BoToVa gaf geen toetsingsresultaat terug\.)$/i.test(message);
    });
}
async function loadBotovaOverviewSummary(file) {
    let text = file.text;
    let resource = {};
    if(!text) {
        const node = await Promise.resolve(file.node);
        resource = node && node.vars instanceof Function && node.vars(["resource"]) ||
            node && node.getVar instanceof Function && node.getVar("resource") || node && node.resource || {};
        text = resource.text || node && node.text || js.get("contents.0.0.content", resource);
        if(!text && (resource.uri || file.uri)) {
            const loaded = await req("devtools/Resources").get(resource.uri || file.uri);
            text = loaded && (loaded.text || js.get("contents.0.0.content", loaded));
        }
    }
    if(typeof text !== "string" || !text) throw new Error("Resultaat-XML is niet beschikbaar in deze sessie.");
    const name = (file.uri || resource.name || "Toetsingsresultaat.xml").split("/").pop();
    const result = await parseSikbDocument(text, { naam: name }, { resource: resource });
    if(!result) throw new Error("Het resultaatdocument kon niet worden geparseerd.");
    const context = createSikbObjectContext(result);
    const report = collectSikbSampleTestingReport(result, context);
    if(!report) return { status: "empty" };
    const filtered = filterSikbSampleTestingReport(report, { showZero: false });
    const worst = new Map();
    (report.allRows || report.rows || []).forEach(row => {
        (row.conclusions || []).filter(BotovaTesting.isInformativeTestingConclusion)
            .map(BotovaTesting.toetsoordeelOfConclusion).filter(Boolean).forEach(oordeel => {
                const key = oordeel.ID || oordeel.Omschrijving || oordeel.Afkorting;
                if(key !== undefined) worst.set(key, oordeel);
            });
    });
    const maxSeverity = Math.max(0, ...Array.from(worst.values(), oordeel =>
        Number(oordeel.Volgorde) || 0));
    const worstOordelen = Array.from(worst.values()).filter(oordeel =>
        (Number(oordeel.Volgorde) || 0) === maxSeverity);
    return {
        status: "ready",
        byOordeel: filtered.byOordeel,
        testedSamples: filtered.testedRows.length,
        totalSamples: report.samples.length,
        analyses: filtered.rows.reduce((count, row) =>
            count + (row.analyses || []).length, 0),
        worst: worstOordelen
    };
}
function ensureBotovaOverviewSummary(parent, file) {
    if(file.summary) return;
    file.summary = { status: "loading" };
    const previous = botovaSummaryQueues.get(parent) || Promise.resolve();
    const next = previous.catch(() => {}).then(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
        let timeout;
        try {
            return await Promise.race([
                loadBotovaOverviewSummary(file),
                new Promise((resolve, reject) => {
                    timeout = setTimeout(() => reject(new Error(
                        "Het resultaatdocument is niet op tijd geladen.")), 120000);
                })
            ]);
        } finally {
            clearTimeout(timeout);
        }
    });
    botovaSummaryQueues.set(parent, next);
    next.then(summary => { file.summary = summary; }, error => {
        file.summary = { status: "error", message: error && error.message || String(error) };
    }).then(() => refreshBotovaTestingOverview(parent));
}
function renderBotovaWorstBadges(file) {
    const summary = file && file.summary;
    if(!summary || summary.status !== "ready" || !summary.worst.length) return "";
    return SikbSampleTestingRendering.renderBadgeItems(summary.worst.map(oordeel => ({
        label: oordeel.Omschrijving || oordeel.Afkorting || "Toetsoordeel",
        abbreviation: oordeel.Afkorting || oordeel.Omschrijving || "Oordeel",
        color: oordeel.Kleur || "#64748b"
    })));
}
function formatBotovaDuration(milliseconds) {
    if(!Number.isFinite(milliseconds) || milliseconds < 0) return "";
    if(milliseconds < 1000) return sikbLocale("-botova-duration.less-than-second");
    let seconds = Math.round(milliseconds / 1000);
    return [[86400, "day"], [3600, "hour"], [60, "minute"], [1, "second"]].map(([unit, key]) => {
        const count = Math.floor(seconds / unit);
        seconds %= unit;
        return count ? count + " " + sikbLocale("-botova-duration." + key) : "";
    }).filter(Boolean).join(" ");
}
function renderBotovaOverviewSummary(file, run) {
    const summary = file.summary;
    if(!summary) return "";
    if(summary.status === "loading") {
        return "<div class='botova-overview-summary'><p>Toetsoordelen laden…</p></div>";
    }
    if(summary.status === "error") {
        return "<div class='botova-overview-summary'><p>Samenvatting niet beschikbaar: " +
            escapeBotovaToastText(summary.message) + "</p></div>";
    }
    if(summary.status !== "ready" || !summary.byOordeel.length) return "";
    const badges = renderBotovaWorstBadges(file);
    const duration = run && Number.isFinite(run.startedAt) && Number.isFinite(run.finishedAt) ?
        formatBotovaDuration(run.finishedAt - run.startedAt) : "";
    return "<div class='botova-overview-summary'><p>Ergste toetsoordeel: " +
        (badges || "—") + "</p><p>Analysemonsters " + summary.testedSamples +
        " / " + summary.totalSamples + " · Analyses " + summary.analyses +
        (duration ? " · " + escapeBotovaToastText(sikbLocale("-botova-overview.duration")) + ": " +
            escapeBotovaToastText(duration) : "") + "</p>" +
        SikbSampleTestingRendering.renderReportSvg({ byOordeel: summary.byOordeel }) + "</div>";
}
async function openBotovaAnalysisData(action, parent, file) {
    const parsed = await parsedSikbDocumentForNodeReady(parent, { loadingScope: "local" });
    const form = parsed && parsed.root;
    if(!form) throw new Error(sikbLocale("-botova-data.unavailable"));
    const navigation = {};
    form.vars("sikb.botova.analysisNavigation", navigation);
    const tree = parent.getTree();
    tree.setSelection([parent]);
    form.qs("#tab-data").setSelected(true);
    const alphaview = form.qs("#alphaview");
    const list = alphaview.qs("#list");
    const container = list ? list.getOwner() : await new Promise(resolve => alphaview.once("container-ready", resolve));
    await enhanceBotovaInputData(form, { parent: parent, runs: botovaTestingRuns.get(parent), force: true });
    const key = sikbLocale("-botova-data.analyses");
    const tabs = container.qs("#tabs");
    // Alphaview builds its tabs asynchronously after reflecting the projection.
    for(let attempt = 0; attempt < 400; attempt++) {
        if(form._destroyed || parent._destroyed || form.vars("sikb.botova.analysisNavigation") !== navigation) return;
        const tab = tabs.getControls().find(tab => tab.vars("key") === key);
        if(tab) {
            tab.setSelected(true);
            const query = container.qs("#q");
            query.setValue(sikbLocale("-botova-data.testing") + "=T" + String(file.toets).replace(/^T/i, ""));
            query.fire("onChange", [true]);
            return;
        }
        await new Promise(resolve => setTimeout(resolve, 25));
    }
    throw new Error(sikbLocale("-botova-data.error"));
}
function reorderBotovaRoundNodes(parent, runs, startIndex) {
    const children = parent.getControls instanceof Function && parent.getControls() || [];
    const order = { result: 0, log: 1, error: 2 };
    const files = runs.flatMap(run => run.files.slice().sort((left, right) =>
        order[left.kind] - order[right.kind]));
    files.forEach((file, index) => {
        const node = file.node;
        if(node && node.setIndex instanceof Function &&
            node.getParent instanceof Function && node.getParent() === parent) {
            node.setIndex(Math.min(startIndex + index, children.length - 1));
        }
    });
}
function renderBotovaTestingOverview(parent) {
    reconcileBotovaTestingRuns(parent);
    const mapContext = BotovaMapSelection.context(parent);
    watchBotovaMapSelection(parent, mapContext);
    const runs = botovaTestingRuns.get(parent) || [];
    if(runs.length && parent && parent.removeClass instanceof Function &&
        !botovaLoadingNodeCounts.has(parent) && !runs.some(run => run.status === "pending")) {
        parent.removeClass("loading");
    }
    const groups = new Map();
    const links = [];
    const mapEntriesByToets = new Map();
    const retrying = botovaRetrying.get(parent) || new Set();
    const expanded = botovaOverviewExpanded.get(parent) || new Set();
    runs.forEach(run => {
        if(!groups.has(run.toets)) groups.set(run.toets, []);
        groups.get(run.toets).push(run);
    });
    const rows = Array.from(groups, ([toets, entries]) => {
        const latestStatus = botovaOverviewResultStatus(entries[entries.length - 1]);
        const isExpandable = latestStatus !== "no-results" && latestStatus !== "error";
        const isCollapsed = !isExpandable || !expanded.has(toets);
        const visibleEntries = isCollapsed ? [entries[entries.length - 1]] : entries;
        const toggleTitle = sikbLocale("-botova-overview." +
            (isCollapsed ? "expand" : "collapse"));
        const code = "<span class='botova-overview-code'>T" + escapeBotovaToastText(toets) + "</span>";
        const heading = !isExpandable ? "<h3><span class='botova-overview-heading'>" +
            "<span class='botova-overview-chevron' aria-hidden='true'></span>" + code +
            "</span></h3>" : "<h3><button type='button' class='botova-overview-toggle botova-overview-heading' " +
            "data-botova-toggle='" + escapeBotovaToastText(toets) + "' aria-expanded='" +
            !isCollapsed + "' aria-label='" + escapeBotovaToastText(toggleTitle) +
            "' title='" + escapeBotovaToastText(toggleTitle) + "'><i class='botova-overview-chevron fa fa-caret-" +
            (isCollapsed ? "right" : "down") + "' aria-hidden='true'></i>" +
            code + "</button></h3>";
        const content = visibleEntries.map((run, visibleIndex) => {
            const index = isCollapsed ? entries.length - 1 : visibleIndex;
            const status = botovaOverviewResultStatus(run);
            const files = run.files.map(file => {
                file.toets = toets;
                const linkIndex = links.push(file) - 1;
                const kind = botovaFileKind(file);
                if(kind === "result" && file.informative === true) {
                    ensureBotovaOverviewSummary(parent, file);
                }
                if(!mapEntriesByToets.has(toets)) {
                    mapEntriesByToets.set(toets, BotovaMapSelection.entries(mapContext, toets));
                }
                const mapEntries = mapEntriesByToets.get(toets);
                const mapTitle = !mapEntries.length ? sikbLocale("-botova-overview.map") :
                    sikbLocale(mapEntries.some(entry => entry.visible) ?
                        "-botova-overview.map-active" : "-botova-overview.map-hidden");
                return "<button type='button' data-botova-file='" + linkIndex + "'>" +
                    escapeBotovaToastText(sikbLocale("-botova-overview." + kind + "-link")) +
                    "</button>" + (kind === "result" ?
                        "<button type='button' data-botova-analysis='" + linkIndex + "'>" +
                        escapeBotovaToastText(sikbLocale("-botova-overview.analyses")) + "</button>" : "") +
                    (kind === "result" && file.informative === true ?
                        "<button type='button' data-botova-map='" + linkIndex + "' aria-pressed='" +
                        (mapEntries.length > 0) + "'" + (mapEntries.length ? " class='selected'" : "") +
                        " title='" + escapeBotovaToastText(mapTitle) + "'>" +
                        escapeBotovaToastText(sikbLocale("-botova-overview.map")) + "</button>" : "");
            }).join("");
            const elapsed = botovaOverviewElapsed(run, Date.now());
            const elapsedHtml = status === "pending" ?
                "<small class='botova-overview-elapsed' data-botova-elapsed='" + runs.indexOf(run) +
                "'" + (elapsed ? "" : " hidden") + ">" + escapeBotovaToastText(elapsed) + "</small>" : "";
            const runHtml = "<span class='botova-overview-status'>" +
                escapeBotovaToastText(sikbLocale("-botova-overview." + status)) +
                "</span>" + elapsedHtml + (entries.length > 1 ? "<span class='botova-overview-round'>" +
                escapeBotovaToastText(sikbLocale("-botova-overview.round")) + " " + (index + 1) +
                "</span>" : "") + "<span class='botova-overview-files'>" + files + "</span>" +
                (index === entries.length - 1 && botovaRetryableFailure(run) &&
                    !retrying.has(toets) && !entries.some(entry => entry.status === "pending") ?
                    "<button type='button' data-botova-retry='" +
                    escapeBotovaToastText(toets) + "'>" +
                    escapeBotovaToastText(sikbLocale("-botova-overview.retry")) +
                "</button>" : "");
            if(isCollapsed) {
                const result = run.files.filter(file => botovaFileKind(file) === "result" &&
                    file.informative === true).slice(-1)[0];
                const badges = renderBotovaWorstBadges(result);
                return "<div class='botova-overview-compact botova-overview-run " + status + "'>" +
                    heading + runHtml + (badges ? "<span class='botova-overview-worst' " +
                    "aria-label='Ergste toetsoordeel'>" + badges + "</span>" : "") + "</div>";
            }
            return "<div class='botova-overview-run " + status + "'>" +
                runHtml + "</div>" +
                run.files.filter(file => botovaFileKind(file) === "result" &&
                    file.informative === true).map(file => renderBotovaOverviewSummary(file, run)).join("");
        }).join("");
        return "<section class='botova-overview-group" +
            (isCollapsed ? " collapsed" : "") + "'>" +
            (isCollapsed ? "" : heading) + content + "</section>";
    }).join("");
    botovaOverviewLinks.set(parent, links);
    return "<section class='botova-overview' data-botova-overview><header><h2>" +
        escapeBotovaToastText(sikbLocale("-botova-overview.title")) +
        "</h2><div class='botova-overview-tools'>" +
        [["expand-all", "fa-expand"], ["collapse-all", "fa-compress"],
            ["refresh", "fa-refresh"]].map(([name, icon]) => {
            const label = escapeBotovaToastText(sikbLocale("-botova-overview." + name));
            return "<button type='button' class='botova-overview-icon' data-botova-" +
                name + " aria-label='" + label + "' title='" + label + "'>" +
                "<i class='fa " + icon + "' aria-hidden='true'></i></button>";
        }).join("") + "</div></header>" + (rows || "<p>" +
        escapeBotovaToastText(sikbLocale("-botova-overview.empty")) +
        "</p>") + "</section>";
}
function botovaOverviewElapsed(run, now) {
    return run && run.status === "pending" && Number.isFinite(run.startedAt) ?
        formatBotovaDuration((Number.isFinite(run.finishedAt) ? run.finishedAt : now) - run.startedAt) : "";
}
function updateBotovaOverviewElapsed(parent, now = Date.now()) {
    const control = parent && parent.getVar instanceof Function && parent.getVar("control");
    const form = control && control.getForm instanceof Function && control.getForm();
    const panel = form && form.qs instanceof Function && form.qs("#sikb_preview_html");
    const node = panel && panel.getNode instanceof Function && panel.getNode();
    const runs = botovaTestingRuns.get(parent) || [];
    if(node && node.querySelectorAll) node.querySelectorAll("[data-botova-elapsed]").forEach(element => {
        const text = botovaOverviewElapsed(runs[Number(element.getAttribute("data-botova-elapsed"))], now);
        element.hidden = !text;
        if(element.textContent !== text) element.textContent = text;
    });
}
function refreshBotovaTestingOverview(parent) {
    const control = parent && parent.getVar instanceof Function && parent.getVar("control");
    const form = control && control.getForm instanceof Function && control.getForm();
    if(form) enhanceBotovaInputData(form, { parent: parent, runs: botovaTestingRuns.get(parent) });
    const panel = form && form.qs instanceof Function && form.qs("#sikb_preview_html");
    const node = panel && panel.getNode instanceof Function && panel.getNode();
    const target = node && node.querySelector && node.querySelector("[data-botova-overview]");
    if(target) target.outerHTML = renderBotovaTestingOverview(parent);
    const sourceNode = parent && parent.getParent instanceof Function && parent.getParent();
    const sourceControl = sourceNode && sourceNode.getVar instanceof Function && sourceNode.getVar("control");
    const sourceForm = sourceControl && sourceControl.getForm instanceof Function && sourceControl.getForm();
    if(sourceForm && sourceForm.vars instanceof Function) {
        const refresh = sourceForm.vars("sikb.botova.refreshAdditionalData");
        if(refresh) refresh({ parent: parent, runs: botovaTestingRuns.get(parent) });
    }
}
async function showBotovaOverviewOnMap(action, parent, node, toets) {
    const tree = node && node.getTree instanceof Function && node.getTree() ||
        parent && parent.getTree instanceof Function && parent.getTree();
    if(!tree || !(tree.setSelection instanceof Function) || !node ||
        !(node.getParent instanceof Function)) {
        action.app().alert("Het toetsingsresultaat kan niet worden geopend.");
        return;
    }
    tree.setSelection([node]);
    for(let attempt = 0; attempt < 600; attempt++) {
        const control = node.vars instanceof Function && node.vars("control") ||
            node.getVar instanceof Function && node.getVar("control");
        const form = control && (control.getForm instanceof Function && control.getForm() || control._form);
        const mapAction = form && form.down instanceof Function && form.down("#show-sikb-testing-on-map");
        const parsed = form && form.vars instanceof Function && form.vars("parser-document-result");
        if(mapAction && isSikbTestingResult(parsed)) {
            return mapAction.execute({ botovaMapToets: toets });
        }
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    action.app().alert("Het toetsingsresultaat is nog niet klaar voor de kaart.");
}
async function removeBotovaOverviewFromMap(action, parent, selection, toets) {
    const mapContext = selection.context;
    const workspace = await MapState.load(mapContext.ol);
    if(mapContext.ol._destroyed) return;
    const selected = BotovaMapSelection.entries(mapContext, toets)
        .filter(entry => selection.entries.some(original => original.node === entry.node));
    if(!selected.length) return refreshBotovaTestingOverview(parent);
    const signatures = Array.from(new Set(selected.map(entry => entry.signature)));
    BotovaMapSelection.remove(mapContext, selected);
    BotovaMapSelection.forget(workspace.state, mapContext.uri, signatures);
    refreshBotovaTestingOverview(parent);
    const pending = workspace.botovaMapRestorePromises && workspace.botovaMapRestorePromises[mapContext.uri];
    if(pending) {
        await Promise.resolve(pending).catch(() => {});
        const late = BotovaMapSelection.entries(mapContext, toets)
            .filter(entry => signatures.indexOf(entry.signature) !== -1 &&
                entry.config && entry.config.workspace && entry.config.workspace.botovaRestored === true);
        if(late.length) BotovaMapSelection.remove(mapContext, late);
        refreshBotovaTestingOverview(parent);
    }
    const capture = () => {
        if(mapContext.ol._destroyed) return;
        if(workspace.restoring || workspace.restoringHome) return setTimeout(capture, 250);
        MapState.scheduleCapture(mapContext.ol);
    };
    capture();
}
function openBotovaOverviewFile(action, evt) {
    const target = evt && evt.target;
    const parent = action.up instanceof Function && action.up("vcl/ui/Node-closeable");
    const expandAll = target && target.closest && target.closest("[data-botova-expand-all]");
    const collapseAll = target && target.closest && target.closest("[data-botova-collapse-all]");
    const toggle = target && target.closest && target.closest("[data-botova-toggle]");
    if(parent && (expandAll || collapseAll || toggle)) {
        const expanded = botovaOverviewExpanded.get(parent) || new Set();
        if(expandAll) {
            const latest = new Map();
            (botovaTestingRuns.get(parent) || []).forEach(run => latest.set(run.toets, run));
            latest.forEach((run, toets) => {
                const status = botovaOverviewResultStatus(run);
                if(status !== "no-results" && status !== "error") expanded.add(toets);
            });
        } else if(collapseAll) expanded.clear();
        else {
            const toets = toggle.getAttribute("data-botova-toggle");
            if(expanded.has(toets)) expanded.delete(toets);
            else expanded.add(toets);
        }
        botovaOverviewExpanded.set(parent, expanded);
        refreshBotovaTestingOverview(parent);
        evt.preventDefault && evt.preventDefault();
        evt.stopPropagation && evt.stopPropagation();
        return true;
    }
    const refresh = target && target.closest && target.closest("[data-botova-refresh]");
    if(refresh && parent) {
        (botovaTestingRuns.get(parent) || []).forEach(run => run.files.forEach(file => {
            if(file.summary && file.summary.status === "error") delete file.summary;
        }));
        refreshBotovaTestingOverview(parent);
        evt.preventDefault && evt.preventDefault();
        evt.stopPropagation && evt.stopPropagation();
        return true;
    }
    const retry = target && target.closest && target.closest("[data-botova-retry]");
    if(retry && parent) {
        const toets = retry.getAttribute("data-botova-retry");
        const runs = botovaTestingRuns.get(parent) || [];
        const entries = runs.filter(run => run.toets === toets);
        const last = entries[entries.length - 1];
        const retrying = botovaRetrying.get(parent) || new Set();
        if(last && botovaRetryableFailure(last) && !retrying.has(toets) &&
            !entries.some(run => run.status === "pending")) {
            const retryAction = action.ud instanceof Function &&
                action.ud("#toetsen-aangepast-sikb") || action;
            retrying.add(toets);
            botovaRetrying.set(parent, retrying);
            refreshBotovaTestingOverview(parent);
            Promise.resolve().then(() => toetsBotovaSikb(retryAction, [toets]))
                .catch(error => action.print instanceof Function &&
                    action.print("BoToVa opnieuw proberen", error))
                .finally(() => {
                    retrying.delete(toets);
                    refreshBotovaTestingOverview(parent);
                });
        }
        evt.preventDefault && evt.preventDefault();
        evt.stopPropagation && evt.stopPropagation();
        return true;
    }
    const analysis = target && target.closest && target.closest("[data-botova-analysis]");
    const map = target && target.closest && target.closest("[data-botova-map]");
    const button = analysis || map || target && target.closest && target.closest("[data-botova-file]");
    if(!button) return false;
    const files = parent && botovaOverviewLinks.get(parent) || [];
    const file = files[Number(button.getAttribute(analysis ?
        "data-botova-analysis" : map ? "data-botova-map" : "data-botova-file"))];
    if(!file) return false;
    if(map && (botovaFileKind(file) !== "result" || file.informative !== true)) return false;
    evt.preventDefault && evt.preventDefault();
    evt.stopPropagation && evt.stopPropagation();
    if(analysis) {
        openBotovaAnalysisData(action, parent, file).catch(error =>
            action.app().alert(error && error.message || String(error)));
        return true;
    }
    const select = node => {
        if(map) return showBotovaOverviewOnMap(action, parent, node, file.toets).catch(error =>
            action.app().alert(error && error.message || String(error)));
        const tree = node && node.getTree instanceof Function && node.getTree() ||
            parent && parent.getTree instanceof Function && parent.getTree();
        if(tree && tree.setSelection instanceof Function && node && node.getParent instanceof Function) {
            tree.setSelection([node]);
        } else if(file.uri) {
            O(file.uri);
        }
    };
    if(map) {
        const selection = botovaMapSelectionFor(parent, file.toets);
        if(selection.entries.length) {
            const codes = Array.from(new Set(selection.entries.flatMap(entry => entry.signature.split("+"))));
            if(window.confirm(sikbLocale("-botova-overview.map-remove-confirm").replace("%s", codes.join(", ")))) {
                removeBotovaOverviewFromMap(action, parent, selection, file.toets).catch(error =>
                    action.app().alert(error && error.message || String(error)));
            }
            return true;
        }
    }
    if(file.node && file.node.then instanceof Function) {
        file.node.then(select, error => action.app().alert(error.message));
    } else {
        select(file.node);
    }
    return true;
}
function beginBotovaTestingUi(action) {
    const controls = ["#toetsen-sikb", "#popup-toetsen-sikb"]
        .map(selector => action.ud(selector))
        .filter(control => control && control.setEnabled instanceof Function);
    controls.forEach(control => {
        const state = botovaTestingUiStates.get(control) || { count: 0, enabled: control.getEnabled() };
        state.count++;
        botovaTestingUiStates.set(control, state);
        control.setEnabled(false);
    });
    return () => controls.forEach(control => {
        const state = botovaTestingUiStates.get(control);
        if(--state.count) return;
        botovaTestingUiStates.delete(control);
        if(!control._destroyed) control.setEnabled(state.enabled);
    });
}
function setBotovaTestingNodeLoading(node, active) {
    if(!node || !node.addClass || !node.removeClass) return;
    const previous = botovaLoadingNodeCounts.get(node) || 0;
    const count = Math.max(0, previous + (active ? 1 : -1));
    if(count) {
        botovaLoadingNodeCounts.set(node, count);
        node.addClass("loading");
    } else {
        botovaLoadingNodeCounts.delete(node);
        node.removeClass("loading");
    }
}
function markBotovaNodeExpandable(node) {
    if(node && node.setExpandable instanceof Function) node.setExpandable(true);
}
function normalizeBotovaResultNode(node) {
    if(!node || node._destroyed || !(node.getControls instanceof Function) || node.getControls().length) return node;
    // Keep automatic child detection without changing the user's expansion state.
    if(node.setExpandable instanceof Function) node.setExpandable("auto");
    if(node.update instanceof Function) node.update();
    return node;
}
function prepareBotovaSikb(action, xml = action.ud("#ace").getValue()) {
    let prepared;
    try {
        prepared = BotovaRequestXml.prepare(xml);
    } catch(error) {
        action.app().alert(error.message);
        return null;
    }
    const changes = prepared.stats;
    if(changes.removedOtherFeatures || changes.removedFieldSamples || changes.removedAnalyses || changes.removedDanglingReferences ||
        changes.addedLimitSymbols || changes.addedAlphanumericValues) {
        action.app().toast({
            content: js.sf("BoToVa-XML gemaakt: %d andere features, %d veldmonsters, %d analyses (%d met ongeldige gegevens) en %d losse verwijzingen weggelaten; %d limietsymbolen en %d tekstwaarden aangevuld. Analyse-details staan in de console.",
                changes.removedOtherFeatures, changes.removedFieldSamples || 0,
                changes.removedAnalyses, changes.removedInvalidAnalyses,
                changes.removedDanglingReferences, changes.addedLimitSymbols, changes.addedAlphanumericValues),
            classes: "fade glassy"
        });
    }
    if(prepared.omissions.length) action.print("BoToVa-invoer: overgeslagen analyses", prepared.omissions);
    return prepared;
}
function preparedBotovaSource(action, sourceNode, xml) {
    const cached = botovaPreparedSources.get(sourceNode);
    if(cached && cached.xml === xml) return cached;
    const prepared = prepareBotovaSikb(action, xml);
    if(!prepared) return null;
    const entry = { xml: xml, prepared: prepared, node: null };
    entry.hash = DocumentContentReuse.hashText(prepared.xml).catch(error => {
        if(botovaPreparedSources.get(sourceNode) === entry) botovaPreparedSources.delete(sourceNode);
        throw error;
    });
    botovaPreparedSources.set(sourceNode, entry);
    return entry;
}
function botovaInputNodeReusable(node, sourceNode, xml) {
    if(!node || node._destroyed || node.getParent() !== sourceNode) return false;
    const control = node.getVar("control");
    const form = control && control.getForm();
    const ace = form && form.qs("#ace");
    if(xml !== undefined && ace && ace.getValue instanceof Function) return ace.getValue() === xml;
    return !ace || ace.vars(["dirty"]) === undefined;
}
function findPreparedBotovaInput(sourceNode, hash, xml, excludeNode) {
    return sikbTestingInputNodes(sourceNode).find(node => {
        if(node === excludeNode || !botovaInputNodeReusable(node, sourceNode, xml)) return false;
        const resource = node.vars(["resource"]) || {};
        const control = node.getVar("control");
        const form = control && control.getForm();
        const ace = form && form.qs("#ace");
        if(ace && ace.getValue instanceof Function) return ace.getValue() === xml;
        const uriHash = String(resource.uri || "").match(/\/BoToVa-heen-([0-9a-f]{64})\.zip\/BoToVa-heen\.xml$/i);
        return resource.text === xml || resource.botovaHash === hash ||
            uriHash && "sha256:" + uriHash[1].toLowerCase() === hash;
    });
}
function botovaResponseErrorText(error) {
    if(typeof error === "string") return error.trim();
    return String(error && (error.responseText || error.target && error.target.responseText ||
        error.message) || "BoToVa gaf geen toetsingsresultaat terug.").trim();
}
function openBotovaErrorNode(parent, toets, resultId, index, message) {
    const uri = "/BoToVa-fout-T" + toets + "-" + resultId + "-" + index.toString(36) + ".txt";
    const text = botovaResponseErrorText(message);
    const node = O({
        uri: uri,
        text: text,
        resource: { loadingScope: "local" },
        parent: parent,
        capture: false,
        expandParent: false,
        expandNode: false,
        selected: false
    });
    markBotovaNodeExpandable(parent);
    return { kind: "error", node: node, uri: uri, text: text };
}
function recordBotovaRunFiles(parent, run, files, error, runs, startIndex, action) {
    botovaRunFinished(parent, run, files, error);
    Promise.allSettled(files.map(file => Promise.resolve(file.node))).then(outcomes => {
        const failed = [];
        const failedFiles = new Set();
        outcomes.forEach((outcome, index) => {
            if(outcome.status === "fulfilled" && outcome.value) {
                files[index].node = normalizeBotovaResultNode(outcome.value);
                const node = files[index].node;
                if(files[index].kind === "result" && node && node.vars instanceof Function) {
                    rememberSikbTestingNode(node, true);
                }
            } else {
                failedFiles.add(files[index]);
                failed.push(outcome.status === "rejected" ? outcome.reason :
                    new Error("Documentnode ontbreekt."));
            }
        });
        if(failed.length) {
            run.files = run.files.filter(file => !failedFiles.has(file));
            run.status = "error";
            action.app().alert("BoToVa-antwoord ontvangen, maar een resultaatdocument kon niet worden geopend: " +
                botovaResponseErrorText(failed[0]));
        }
        refreshBotovaTestingOverview(parent);
        reorderBotovaRoundNodes(parent, runs, startIndex);
    }).catch(error => action.print("BoToVa-resultaatdocument openen", error));
    return files;
}
function escapeBotovaToastText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    })[character]);
}
function botovaSourceDocumentName(node, fallback) {
    if(!node) return fallback;
    const control = node.getVar instanceof Function && node.getVar("control");
    const params = control && control.getFormParamsValue instanceof Function &&
        control.getFormParamsValue() || {};
    const form = control && control.getForm instanceof Function && control.getForm();
    const resource = node.vars instanceof Function && node.vars(["resource"]) ||
        params.resource || form && form.vars instanceof Function && form.vars(["resource"]) || {};
    const instance = node.vars instanceof Function && node.vars(["instance"]) ||
        params.instance || form && form.vars instanceof Function && form.vars(["instance"]);
    return resource.name || instance && (instance.naam || instance._values && instance._values.naam) ||
        resource.uri && resource.uri.split("/").pop() || fallback;
}
function botovaTestingProgressToast(action, name, toetsingen, options) {
    options = options || {};
    const now = options.now || Date.now;
    const schedule = options.setInterval || setInterval;
    const cancel = options.clearInterval || clearInterval;
    const label = escapeBotovaToastText(name);
    const total = toetsingen.length;
    const timings = toetsingen.map(() => ({ started: null, ended: null }));
    let completed = 0;
    let finished = false;
    let timer = null;
    let targetNode = null;
    let linkHovered = false;
    const duration = timing => {
        const seconds = timing.started === null ? 0 :
            Math.max(0, Math.floor(((timing.ended === null ? now() : timing.ended) - timing.started) / 1000));
        const minutes = Math.floor(seconds / 60);
        return minutes ? minutes + "m " + (seconds % 60) + "s" : seconds + "s";
    };
    const codes = () => toetsingen.map((toets, index) =>
        "T" + escapeBotovaToastText(toets) +
        " <small style='font-size:0.8em'>(" + duration(timings[index]) + ")</small>").join(", ");
    const progressBar = title => {
        const width = total ? (completed / total * 100).toFixed(1).replace(/\.0$/, "") : "0";
        return "<div role='progressbar' aria-label='" + escapeBotovaToastText(title) +
            "' aria-valuemin='0' aria-valuemax='" + (total || 1) + "' aria-valuenow='" + completed +
            "' style='height:3px;margin-top:6px;background:rgba(0,0,0,0.14);border-radius:2px;overflow:hidden'>" +
            "<div style='height:100%;width:" + width +
            "%;background:#3478d4;transition:width 180ms ease'></div></div>";
    };
    const content = (title, loading) =>
        "<div role='status' aria-live='polite' style='max-width:380px;overflow-wrap:anywhere'>" +
        (loading ? "<img src='/shared/vcl/images/loading.gif' alt='' style='float:right;margin-left:12px'>" : "") +
        "<b>" + title + "</b><br>" + (targetNode ?
            "<a href='#' class='botova-testing-progress-link' " +
                "style='color:inherit;text-decoration:" + (linkHovered ? "underline" : "none") +
                ";cursor:pointer'>" + label + "</a>" :
            label) + " (" + completed + "/" + total +
        " toetsen afgerond)<br>" + codes() + progressBar(title) + "</div>";
    const toast = action.app().toast({
        content: content("Bezig met toetsen...", true),
        timeout: false,
        ms: false,
        pinBottom: true,
        classes: "fade glassy"
    });
    const toastNode = toast.element.getNode();
    const progressLink = event => {
        let link = event.target;
        while(link && link !== toastNode && !(link.classList &&
                link.classList.contains("botova-testing-progress-link"))) {
            link = link.parentNode;
        }
        return link && link !== toastNode ? link : null;
    };
    toast.element.on("click", event => {
        if(!progressLink(event) || !targetNode) return;
        event.preventDefault();
        event.stopPropagation();
        activateBotovaTestingPreview(targetNode);
    });
    toast.element.on("mouseover", event => {
        const link = progressLink(event);
        if(link) {
            linkHovered = true;
            link.style.textDecoration = "underline";
        }
    });
    toast.element.on("mouseout", event => {
        const link = progressLink(event);
        if(link) {
            linkHovered = false;
            link.style.textDecoration = "none";
        }
    });
    const update = () => {
        if(!finished) {
            toast.update(content("Bezig met toetsen...", true));
            if(options.onUpdate) options.onUpdate(now());
        }
    };
    return {
        setTarget(node) {
            targetNode = node;
            if(!finished) update();
        },
        start(index) {
            if(timings[index].started !== null) return;
            timings[index].started = now();
            if(timer === null) timer = schedule(update, 1000);
            update();
        },
        advance(index) {
            if(timings[index].ended !== null) return;
            if(timings[index].started === null) timings[index].started = now();
            timings[index].ended = now();
            completed++;
            update();
        },
        finish(status) {
            if(finished) return;
            timings.forEach(timing => {
                if(timing.started !== null && timing.ended === null) timing.ended = now();
            });
            if(timer !== null) cancel(timer);
            timer = null;
            finished = true;
            const title = status === "error" ? "BoToVa-toetsing mislukt" :
                status === "partial" ? "BoToVa-toetsing afgerond met fouten" :
                status === "skipped" ? "BoToVa-toetsing niet gestart" : "BoToVa-toetsing afgerond";
            toast.update(content(title, false));
            toast.remove(status === "ok" ? 1800 : 4000);
        }
    };
}
function activateBotovaTestingPreview(node, select = true, app) {
    if(!select || !node) return false;
    const control = node.getVar instanceof Function && node.getVar("control");
    // Selecting an unloaded form would invoke the generic page-wide loader.
    if(!control || !(control.getForm instanceof Function) || !control.getForm()) return false;
    const tree = node && node.getTree instanceof Function && node.getTree();
    if(select && tree && tree.setSelection instanceof Function) tree.setSelection([node]);
    if(select && node && node.update instanceof Function) node.update(() => {
        const row = node.getNode instanceof Function && node.getNode("text");
        if(!row || !row.isConnected) return;
        let viewport = row.parentElement;
        while(viewport && viewport !== document.body) {
            const style = window.getComputedStyle(viewport);
            if(/auto|scroll/.test(style.overflowY) &&
                    viewport.scrollHeight > viewport.clientHeight) break;
            viewport = viewport.parentElement;
        }
        if(!viewport || viewport === document.body) return;
        const target = row.getBoundingClientRect();
        const bounds = viewport.getBoundingClientRect();
        const top = bounds.top + viewport.clientTop;
        const bottom = top + viewport.clientHeight;
        if(target.top < top || target.bottom > bottom) {
            row.scrollIntoView({ behavior: "auto", block: "nearest",
                inline: "nearest", container: "nearest" });
        }
    });
    const selectTab = attempts => {
        if(node && node._destroyed) return;
        const control = node && node.getVar instanceof Function && node.getVar("control");
        const form = control && control.getForm instanceof Function && control.getForm();
        const tab = form && form.qs instanceof Function && form.qs("#tab-preview");
        if(tab && (!(tab.getVisible instanceof Function) || tab.getVisible())) {
            tab.setSelected(true);
            if(form.vars instanceof Function) {
                const ready = form.vars("parser-document-ready");
                if(!ready && attempts > 0 && app && app.vars instanceof Function) {
                    setTimeout(() => selectTab(attempts - 1), 25);
                    return;
                }
                Promise.resolve(ready).then(() => {
                    if(control.getForm() !== form ||
                        (tab.isSelected instanceof Function && !tab.isSelected())) return;
                    const render = form.vars(["document.previewOnSelect"]);
                    if(render instanceof Function) return Promise.resolve(render(form));
                }).catch(error => console.error("[Document.sikb] BoToVa preview failed", error));
            }
            return;
        }
        if(attempts > 0) setTimeout(() => selectTab(attempts - 1), 25);
    };
    selectTab(400);
    return true;
}
function watchBotovaTestingNavigation(node) {
    const tree = node && node.getTree instanceof Function && node.getTree();
    const control = node && node.getVar instanceof Function && node.getVar("control");
    const form = control && control.getForm instanceof Function && control.getForm();
    if(!tree || !form) return null;
    const isSelected = () => {
        const selection = tree.getSelection();
        return selection.length === 1 && selection[0] === node;
    };
    if(!isSelected()) return null;

    let navigated = false;
    const selectionListener = tree.on("selectionchange", () => {
        if(!isSelected()) navigated = true;
    });
    const hideListener = form.on("hide", () => { navigated = true; });
    return {
        form: form,
        canSelect: () => !navigated && !node._destroyed && !form._destroyed &&
            control.getForm() === form && isSelected() && form.isShowing(),
        stop() {
            if(!tree._destroyed) tree.un(selectionListener);
            if(!form._destroyed) form.un(hideListener);
        }
    };
}
async function selectCompletedBotovaTesting(navigation, resultInput) {
    let form = navigation.form;
    if(resultInput) {
        if(!navigation.canSelect()) return;
        const parsed = await parsedSikbDocumentForNodeReady(resultInput, { loadingScope: "local" });
        if(!parsed || !navigation.canSelect()) return;
        form = parsed.root;
        await enhanceBotovaInputData(form, { parent: resultInput, runs: botovaTestingRuns.get(resultInput) });
    }
    let previous;
    while(navigation.canSelect() && !form._destroyed) {
        const pending = form.vars("sikb.botova.dataRefreshPending");
        if(!pending || pending === previous) {
            const tab = form.qs("#tab-sikb-testing");
            if(tab && tab.getVisible()) {
                if(resultInput) {
                    const tree = resultInput.getTree();
                    if(!tree) return;
                    tree.setSelection([resultInput]);
                }
                tab.setSelected(true);
            }
            return;
        }
        previous = pending;
        await pending;
    }
}
function associateBotovaInputDocument(node, documentId, hash) {
    const uri = BotovaTemporaryDocument.resourceUri(documentId, hash);
    const resource = node && node.vars instanceof Function && node.vars(["resource"]);
    if(resource) resource.uri = uri;
    const control = node && node.getVar instanceof Function && node.getVar("control");
    const form = control && control.getForm instanceof Function && control.getForm();
    const formResource = form && form.vars instanceof Function && form.vars(["resource"]);
    if(formResource) formResource.uri = uri;
    return uri;
}
function rememberBotovaResultTests(node) {
    const runs = botovaTestingRuns.get(node) || [];
    return Promise.allSettled(runs.flatMap(run => run.files.map(file => Promise.resolve(file.node))))
        .then(() => {
            const successful = runs
                .filter(run => run.status === "result" && run.files.some(file => file.kind === "result"))
                .map(run => run.toets);
            if(!successful.length) return;
            const previous = node.vars(["botova.workspace.toetsingen"]) || [];
            node.vars("botova.workspace.toetsingen", Array.from(new Set(previous.concat(successful))));
        });
}
async function openPreparedBotovaSikb(action, prepared = prepareBotovaSikb(action), options = {}) {
    if(!prepared) return null;
    const sourceNode = options.sourceNode || nodeForComponent(action);
    const hash = options.hash || await DocumentContentReuse.hashText(prepared.xml);
    let byHash = botovaInputNodes.get(sourceNode);
    if(!byHash) {
        byHash = new Map();
        botovaInputNodes.set(sourceNode, byHash);
    }
    const previous = byHash.get(hash);
    // Publish the entire lookup/open operation before yielding, including stale-cache replacement.
    const opening = Promise.resolve(previous).then(cached => {
        if(cached !== options.excludeNode && botovaInputNodeReusable(cached, sourceNode, prepared.xml)) {
            return cached;
        }
        const existing = findPreparedBotovaInput(sourceNode, hash, prepared.xml, options.excludeNode);
        if(existing) return existing;
        const sourceName = documentNameFor(action).replace(/\.[^.]+$/, "");
        const name = "BoToVa-heen.xml";
        const id = "pouchdb://veldoffice/" + sourceName + "-botova-heen-" + hash.slice(7) +
            "-" + (++botovaResultSequence).toString(36) + ".xml";
        const openOptions = {
            uri: "Tabs<Document>",
            title: name,
            parent: sourceNode,
            activate: options.select !== false,
            lazyLoad: options.select === false,
            expandParent: options.select !== false,
            expandNode: options.select !== false,
            params: {
                instance: { id: id, naam: name, omschrijving: "BoToVa heen" },
                resource: { uri: id, text: prepared.xml, generated: Date.now(),
                    botovaPrepared: true, botovaHash: hash, loadingScope: "local" },
                ...(options.preview ? { tabToken: "tab-preview" } : {})
            }
        };
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error(
                "BoToVa-heen.xml kon niet worden geopend; probeer het opnieuw.")),
                options.timeoutMs || 120000);
            openOptions.callback_node = node => {
                clearTimeout(timer);
                markBotovaNodeExpandable(sourceNode);
                resolve(node);
            };
            try {
                action.bubble("openform", openOptions);
            } catch(error) {
                clearTimeout(timer);
                reject(error);
            }
        });
    });
    byHash.set(hash, opening);
    try {
        const node = await opening;
        if(options.select !== false) node.getTree().setSelection([node]);
        return node;
    } catch(error) {
        if(byHash.get(hash) === opening) byHash.delete(hash);
        throw error;
    }
}
function toetsBotovaSikb(action, toetsingen, options = {}) {
    const resource = action.vars(["resource"]) || {};
    const existingInput = isBotovaInputResource(resource, documentNameFor(action));
    const ace = action.ud("#ace");
    const sourceXml = ace.getValue();
    const onderzoek = action.vars(["veldoffice/Onderzoek"]);
    const currentNode = nodeForComponent(action);
    const sourceNode = existingInput ? currentNode.getParent() : currentNode;
    const requestOwner = sourceNode || currentNode;
    const active = botovaActiveRequests.get(requestOwner) || new Map();
    const requestKey = JSON.stringify(toetsingen.map(value => String(value).replace(/^T/i, "").toUpperCase()).sort());
    const inputs = active.get(requestKey) || new Map();
    const pending = inputs.get(sourceXml);
    if(pending) return pending;
    const navigation = options.restored === true ? null : watchBotovaTestingNavigation(currentNode);
    active.set(requestKey, inputs);
    botovaActiveRequests.set(requestOwner, active);
    const cached = !existingInput && botovaPreparedSources.get(sourceNode);
    const reusedNode = cached && cached.xml === sourceXml && cached.node &&
        botovaInputNodeReusable(cached.node, sourceNode) ? cached.node : null;
    let loadingNode = existingInput ? currentNode : reusedNode || null;
    const resultId = Date.now().toString(36) + "-" + (++botovaResultSequence).toString(36);
    const toets = (t, documentId) => Session.get({
        url: js.sf("/office-rest/action/rapportage?id=%d&export=BoToVa&type=%s&document=%d",
            onderzoek.id, t, documentId),
        json: false
    });
    let overviewParent = null;
    const progress = botovaTestingProgressToast(action,
        existingInput ? botovaSourceDocumentName(sourceNode, resource.name || documentNameFor(action)) :
            resource.name || documentNameFor(action), toetsingen, {
            onUpdate: now => updateBotovaOverviewElapsed(overviewParent, now)
        });
    let failedToetsingen = 0;

    setBotovaTestingNodeLoading(loadingNode, true);
    const releaseUi = beginBotovaTestingUi(action);

    const operation = new Promise(resolve => setTimeout(resolve, 0)).then(() => {
        const entry = existingInput ? {
            prepared: { xml: sourceXml },
            hash: ace.vars(["dirty"]) === undefined && resource.botovaHash ||
                DocumentContentReuse.hashText(sourceXml)
        } : preparedBotovaSource(action, sourceNode, sourceXml);
        if(!entry) return null;
        return Promise.resolve(entry.hash).then(hash => {
            const currentIsUnchanged = existingInput && ace.vars(["dirty"]) === undefined &&
                (!resource.botovaHash || resource.botovaHash === hash);
            const parentNode = currentIsUnchanged ? currentNode : openPreparedBotovaSikb(action,
                entry.prepared, { sourceNode: sourceNode, hash: hash, select: false, preview: true });
            return Promise.resolve(parentNode).then(parent => ({
                parent: parent, hash: hash, entry: entry
            }));
        });
    }).then(result => {
        if(!result) return null;
        const { parent, hash, entry } = result;
        overviewParent = parent;
        if(!existingInput && botovaPreparedSources.get(sourceNode) === entry) entry.node = parent;
        const sourceControl = sourceNode && sourceNode.getVar instanceof Function && sourceNode.getVar("control");
        const sourceForm = sourceControl && sourceControl.getForm instanceof Function && sourceControl.getForm();
        progress.setTarget(sourceForm ? sourceNode : currentNode);
        if(parent !== loadingNode) {
            setBotovaTestingNodeLoading(parent, true);
            setBotovaTestingNodeLoading(loadingNode, false);
            loadingNode = parent;
        }
        const startIndex = parent.getControls instanceof Function ? parent.getControls().length : 0;
        const runs = toetsingen.map((t, index) => botovaRun(parent, t, resultId + "-" + index));
        return Promise.resolve().then(() => BotovaTemporaryDocument.ensure(onderzoek,
            entry.prepared.xml, hash,
            (xml, fields) => uploadOnderzoekDocument("documenten/upload", xml, fields)))
            .then(documentId => {
                associateBotovaInputDocument(parent, documentId, hash);
                const results = toetsingen.map((t, index) => {
                    const result = Promise.resolve().then(() => {
                        runs[index].startedAt = Date.now();
                        progress.start(index);
                        return toets(t, documentId);
                    }).finally(() => { runs[index].finishedAt = Date.now(); });
                    action.print(js.sf("BoToVa-T%s toetsingsresultaat", t), result);
                    return Promise.resolve(result).then(res => {
                        const parts = typeof res === "string" ? res.split("<!-> ").slice(1) : [];
                        if(!parts.length) {
                            throw new Error(botovaResponseErrorText(res));
                        }
                        const openings = parts.map(s => s.split("\n")).map(a => {
                            const uri = "/" + a[0].replace(/\.xml$/i,
                                "-" + resultId + "-" + index.toString(36) + ".xml");
                            const text = a.slice(1).join("");
                            const node = O({
                                uri: uri,
                                text: text,
                                resource: { loadingScope: "local" },
                                parent,
                                capture: false,
                                expandParent: false,
                                expandNode: false,
                                selected: false
                            });
                            markBotovaNodeExpandable(parent);
                            return { kind: /-log-/i.test(a[0]) ? "log" : "result",
                                uri: uri, node: node, text: text };
                        });
                        return recordBotovaRunFiles(parent, runs[index], openings, false,
                            runs, startIndex, action);
                    }).catch(error => {
                        failedToetsingen++;
                        try {
                            const file = openBotovaErrorNode(parent, t, resultId, index, error);
                            return recordBotovaRunFiles(parent, runs[index], [file], true,
                                runs, startIndex, action);
                        } catch(openError) {
                            botovaRunFinished(parent, runs[index], [], true);
                            action.app().alert(botovaResponseErrorText(openError));
                            return [];
                        }
                    }).finally(() => progress.advance(index));
                });
                return Promise.all(results).then(async files => {
                    const recorded = rememberBotovaResultTests(parent);
                    // Map replay needs the result nodes before it can match tests to source geometry.
                    if(options.restored === true) await recorded;
                    if(navigation &&
                        files.some(round => round.some(file => botovaFileKind(file) === "result"))) {
                        const resultInput = existingInput && parent !== currentNode ? parent : null;
                        await selectCompletedBotovaTesting(navigation, resultInput)
                            .catch(error => action.print("BoToVa-resultaten tonen", error));
                    }
                    return files;
                });
            }, error => {
                runs.forEach(run => botovaRunFinished(parent, run, [], true));
                throw error;
            });
    }).then(result => {
        progress.finish(result === null ? "skipped" : failedToetsingen ? "partial" : "ok");
        return result;
    }).catch(error => {
        progress.finish("error");
        action.app().alert(error.message);
        throw error;
    }).finally(() => {
        if(navigation) navigation.stop();
        releaseUi();
        setBotovaTestingNodeLoading(loadingNode, false);
        if(inputs.get(sourceXml) === operation) inputs.delete(sourceXml);
        if(!inputs.size) active.delete(requestKey);
        if(!active.size) botovaActiveRequests.delete(requestOwner);
    });
    inputs.set(sourceXml, operation);
    return operation;
}
function parseBotovaToetsingen(value) {
    return String(value || "").split(/[,\s]+/).map(t => t.trim().replace(/^T/i, "")).filter(Boolean);
}
function promptBotovaToetsingen(action) {
    const value = prompt("Welke BoToVa toetsingen uitvoeren?", "T1, T101, T103a, T103B");
    if (value === null) return null;
    const toetsingen = parseBotovaToetsingen(value);
    if (!toetsingen.length) {
        action.app().alert("Geef tenminste een toetsing op.");
        return null;
    }
    return { input: value.trim(), toetsingen: toetsingen };
}
const botovaRecentWrites = new Map();
const botovaRecentGlobalKey = "sikb/botova/recent";
const botovaRecentLimit = 4;
function botovaRecentDocumentUri(component) {
    const owner = nodeForComponent(component);
    const tree = owner && owner.getTree instanceof Function && owner.getTree();
    const selected = tree && tree.getSelection instanceof Function && tree.getSelection();
    const node = selected && selected.length ? selected[0] : owner;
    if(!node || node !== owner) return null;
    const control = node.vars instanceof Function && node.vars("control");
    const params = control && control.getFormParamsValue instanceof Function && control.getFormParamsValue();
    const resource = node.vars instanceof Function && node.vars("resource") || params && params.resource;
    return resource && typeof resource.uri === "string" && resource.uri || null;
}
function botovaRecentKey(uri) {
    return botovaRecentGlobalKey + "/" + encodeURIComponent(uri);
}
function botovaRecentIdentity(value) {
    const codes = parseBotovaToetsingen(value);
    if(!codes.every(code => /^\d+[a-z]*$/i.test(code))) return "";
    return Array.from(new Set(codes.map(code => code.toUpperCase()))).sort().join("\u0000");
}
function normalizeBotovaRecent(values) {
    const seen = new Set();
    return (Array.isArray(values) ? values : []).filter(value => {
        if(typeof value !== "string" || !value.trim()) return false;
        const key = botovaRecentIdentity(value);
        if(!key || seen.has(key)) return false;
        seen.add(key);
        return true;
    }).slice(0, botovaRecentLimit);
}
function readBotovaRecent(id) {
    const pending = botovaRecentWrites.get(id) || Promise.resolve();
    return pending.catch(() => {}).then(() => Component.storageDB.get(id))
        .then(doc => normalizeBotovaRecent(doc.values), error => {
            if(error.status === 404) return [];
            throw error;
        });
}
function loadBotovaRecent(uri) {
    const local = uri ? readBotovaRecent(botovaRecentKey(uri)) : Promise.resolve([]);
    return Promise.all([local, readBotovaRecent(botovaRecentGlobalKey)])
        .then(([localValues, globalValues]) => normalizeBotovaRecent(localValues.concat(globalValues)));
}
function writeBotovaRecent(id, value) {
    const write = attempts => Component.storageDB.get(id).catch(error => {
        if(error.status === 404) return { _id: id };
        throw error;
    }).then(doc => {
        doc.values = normalizeBotovaRecent([value].concat(doc.values || []));
        return Component.storageDB.put(doc);
    }).catch(error => {
        if(error.status === 409 && attempts < 3) return write(attempts + 1);
        throw error;
    });
    const pending = botovaRecentWrites.get(id) || Promise.resolve();
    const saving = pending.catch(() => {}).then(() => write(0));
    botovaRecentWrites.set(id, saving);
    const clear = () => {
        if(botovaRecentWrites.get(id) === saving) botovaRecentWrites.delete(id);
    };
    saving.then(clear, clear);
    return saving;
}
function rememberBotovaRecent(uri, value) {
    if(!botovaRecentIdentity(value)) return Promise.resolve();
    const writes = [writeBotovaRecent(botovaRecentGlobalKey, value)];
    if(uri) writes.push(writeBotovaRecent(botovaRecentKey(uri), value));
    return Promise.all(writes);
}
function renderBotovaRecent(popup, uri, values) {
    const recent = normalizeBotovaRecent(values);
    ["before", "after"].forEach(name => popup.ud("#botova-recent-" + name).setVisible(recent.length > 0));
    for(let index = 0; index < botovaRecentLimit; index++) {
        const button = popup.ud("#botova-recent-" + index);
        const value = recent[index];
        button.vars("botova.recent", value ? { uri: uri, input: value } : null);
        button.setContent(value ? escapeBotovaToastText(value) + "..." : "");
        button.setVisible(!!value);
    }
}
function refreshBotovaRecent(popup) {
    const uri = botovaRecentDocumentUri(popup);
    const generation = (popup.vars("botova.recentGeneration") || 0) + 1;
    popup.vars("botova.recentGeneration", generation);
    renderBotovaRecent(popup, null, []);
    if(!uri) return Promise.resolve();
    return loadBotovaRecent(uri).then(values => {
        if(!popup._destroyed && popup.vars("botova.recentGeneration") === generation &&
            botovaRecentDocumentUri(popup) === uri) renderBotovaRecent(popup, uri, values);
    }).catch(error => console.error("BoToVa recent choices load failed", error));
}
function runRecentBotova(button) {
    const recent = button.vars("botova.recent");
    if(!recent || botovaRecentDocumentUri(button) !== recent.uri) return;
    const toetsingen = parseBotovaToetsingen(recent.input);
    if(!toetsingen.length) return;
    rememberBotovaRecent(recent.uri, recent.input)
        .catch(error => console.error("BoToVa recent choice save failed", error));
    return toetsBotovaSikb(button.ud("#toetsen-aangepast-sikb"), toetsingen);
}
function syncBotovaTechnicalMenu(popup, alt) {
    ["#botova-technical-separator", "#botova-technical-input"].forEach(name => {
        popup.ud(name).setVisible(alt === true);
    });
}
function isAltEvent(evt) {
    return !! (evt && (
    evt.altKey === true || evt.event && evt.event.altKey === true || evt.browserEvent && evt.browserEvent.altKey === true ||
    evt.originalEvent && evt.originalEvent.altKey === true || evt.hotkey && evt.hotkey.altKey === true));
}
function openBotovaTestingResults(action) {
    const parent = action.up(req("vcl/ui/Node"));
    const evt = {
        parent: parent
    };
    const actions = action.app().qsa("#drop-opened-files");

    return actions.execute instanceof Function ? actions.execute(evt) : actions.map(openFiles => openFiles.execute(evt));
}

async function restoreSikbBotovaMap(root, signatures, sourceDocument) {
    const action = root.down("#show-sikb-testing-on-map");
    return action && showSikbOnMap(action, "testing", {
        restored: true, botovaMapSignatures: signatures, sourceDocument: sourceDocument
    });
}
async function recreateSikbBotovaInput(root, expiredNode) {
    const action = root && root.down instanceof Function && root.down("#prepare-botova-sikb");
    if(!action) throw new Error("De oorspronkelijke SIKB-invoer kan niet worden voorbereid.");
    const prepared = prepareBotovaSikb(action);
    if(!prepared) throw new Error("De oorspronkelijke SIKB-invoer kon niet worden voorbereid.");
    const hash = await DocumentContentReuse.hashText(prepared.xml);
    const onderzoek = action.vars(["veldoffice/Onderzoek"]);
    const documentId = await BotovaTemporaryDocument.ensure(onderzoek, prepared.xml, hash,
        (xml, fields) => uploadOnderzoekDocument("documenten/upload", xml, fields));
    const node = await openPreparedBotovaSikb(action, prepared, {
        hash: hash, select: false, excludeNode: expiredNode
    });
    return { node: node, uri: associateBotovaInputDocument(node, documentId, hash) };
}

[["Tabs<Document.xml>"], {
	vars: {
		"devtools/Alphaview<> #reflect:transform": sikbAlphaviewTransform,
		presentation: { prepareRows: sikbAlphaviewPrepareRows },
		sikb: {
			profile: { dimUnrelated: true },
			botova: { showShortUrnCodes: false }
		},
		document: {
			"activate-facet": activateSikbFacet,
			activateParsed: activateParsedSikbFacet,
			parse: parseSikbDocument,
			refreshPreview: refreshSikbPreview,
			previewOnSelect: renderSikbPreviewOnce,
			workspace: {
				async recreateBotovaInput(root, expiredNode) {
					return recreateSikbBotovaInput(root, expiredNode);
				},
					rerunBotova(root, toetsingen) {
						const action = root && root.down instanceof Function &&
							root.down("#toetsen-aangepast-sikb");
						if(!action) return Promise.reject(new Error("BoToVa-toetsingsactie ontbreekt."));
						return toetsBotovaSikb(action, toetsingen, { restored: true });
					},
				async restoreBotovaMap(root, signatures, sourceDocument) {
					return restoreSikbBotovaMap(root, signatures, sourceDocument);
				},
				layerType(root) {
					return isSikbTestingResult(root.vars(["parser-document-result"])) ? "testing" : null;
				},
				addToMap(root, layerType, evt) {
					const action = root.down("#show-sikb-" + layerType + "-on-map");
					return action && showSikbOnMap(action, layerType, evt);
				}
			},
			sikb: {
				activateUi: activateSikbFacetUi,
				renderPreview: renderSikbPreviewOnce,
				refreshPreview: refreshSikbPreview,
				cancelPreview: cancelSikbPreview
			},
			export: {
				tableName: sikbExportTableName,
				rows: sikbExportRows
			}
		}
	},
	css: js.mixIn(js.mixIn({}, SikbCss.root), { ".sikb-botova-data": BotovaRendering.css() })
}, [
	[("#activate-document-facet"), {
		on() {
			const result = this.inherited(arguments);
			activateSikbFacet(this);
			return result;
		}
	}],
	[("#document-actions"), [
		["vcl/ui/PopupButton", ("validate-sikb-xml"), {
			content: "<i class='fa fa-check-circle' aria-hidden='true'></i> <span class='sikb-action-label'>" + sikbLocale("-validate.label") + "</span> <i class='fa fa-caret-down sikb-action-caret' aria-hidden='true'></i>",
			classes: "validation-status sikb-primary-action",
			popup: "popup-validate-sikb",
			origin: "bottom-right",
			visible: false,
			attributes: { title: sikbLocale("-validate.label"), "aria-label": sikbLocale("-validate.label") }
		}],
		["vcl/ui/PopupButton", ("toetsen-sikb"), {
			content: "<i class='fa fa-flask' aria-hidden='true'></i> <span class='sikb-action-label'>" + sikbLocale("-test.label") + "</span> <i class='fa fa-caret-down sikb-action-caret' aria-hidden='true'></i>",
			classes: "post sikb-primary-action",
			popup: "popup-toetsen-sikb",
			origin: "bottom-right",
			visible: false,
			onMouseDown(evt) { this._botovaMenuAlt = isAltEvent(evt); },
			onKeyDown(evt) { this._botovaMenuAlt = isAltEvent(evt); },
			onTap(evt) {
				if(this._pressed) syncBotovaTechnicalMenu(this.ud("#popup-toetsen-sikb"), isAltEvent(evt));
			},
			attributes: { title: sikbLocale("-test.label"), "aria-label": sikbLocale("-test.label") }
		}],
		// ["vcl/ui/Button", { action: "import-veldoffice-sikb9", classes: "post" }],
		// ["vcl/ui/Button", { action: "import-gisdb-sikb", classes: "post" }],
		["vcl/ui/PopupButton", ("show-on-map"), {
			content: "<i class='fa fa-map-o'></i><i class='fa fa-caret-down'></i>",
			classes: "map",
			popup: "popup-show-on-map-sikb",
			origin: "bottom-right",
			visible: false,
			attributes: { title: "Toevoegen aan kaart" }
		}]
	]],
	[("#validate-document"), {
		on(evt) {
			return validateSikbXml(this, evt);
		}
	}],
	[("#menubar"), [
		["vcl/ui/PopupButton", ("toggle-sikb-preview-filters-button"), {
			action: "toggle-sikb-preview-filters",
			popup: "popup-sikb-preview-filters",
			index: 1,
			attributes: {
				title: "Filteren en sorteren; Alt+klik verplaatst het paneel"
			},
            onClick(evt) {
                if(isAltEvent(evt)) {
                    toggleSikbPreviewFilterLocation(this);
                    evt.preventDefault();
                    evt.stopPropagation();
                    return false;
                }
                if(this.up("Tabs<Document>:root").vars(["sikb.preview.filterSidebarNode"])) {
                    const panel = this.ud("#sikb_preview_filter_panel");
                    const visible = !panel.isVisible();
                    setSikbPreviewFiltersVisible(this, visible);
                    if(visible) scheduleSikbLargeFilterSuggestions(this, this.ud("#preview"));
                    evt.preventDefault();
                    evt.stopPropagation();
                    return false;
                }
            },
			// onLoad() {
			// 	this.setIndex(1);
			// 	return this.inherited(arguments);
			// }
		}]
	]],
	[("#export-data-svg"), {
		on() {
			return exportSikbPreviewSvg(this);
		}
	}],
	[("#export-data-geojson"), {
		content: "GeoJSON",
		visible: true,
		on() {
			return exportSikbGeoJSON(this);
		}
	}],

	[("#popup-export-data"), [
		["#export-data-geojson-button", { visible: true }],
		["vcl/ui/Element", ("export-bkn-template-seperator"), { classes: "seperator", visible: false }],
		["vcl/ui/Button", ("export-bkn-template-excel-button"), { action: "export-bkn-template-excel", visible: false }],
		["vcl/ui/Button", ("export-bkn-boskalis-excel-button"), { action: "export-bkn-boskalis-excel", visible: false }],
		["vcl/ui/Button", ("export-bkn-v202612-excel-button"), { action: "export-bkn-v202612-excel", visible: false }]
	]],

	[("#preview"), {
		onClick(evt) {
			if(isSikbPreviewFilterEvent(evt)) return true;
			return openBotovaOverviewFile(this, evt) ||
				openSikbPreviewInstance(this, evt) || this.inherited(arguments);
		}
	}, [
		["vcl/ui/Group", ("sikb_preview_filter_panel"), {
			classes: "sikb-vcl-filter-panel",
			visible: false,
            css: {
                "&.sikb-filter-sidebar": "box-sizing:border-box;width:100%;max-width:100%;padding:8px 12px 12px;white-space:normal;text-align:left;",
                "&.sikb-filter-sidebar .sikb-filter-header": "padding:6px 0 8px;text-align:center;",
                "&.sikb-filter-sidebar .sikb-filter-header .sikb-filter-loaded": "font-size:0.8em;font-weight:normal;",
                "&.sikb-filter-sidebar .sikb-filter-group": "display:block;max-width:100%;",
                "&.sikb-filter-sidebar .sikb-filter-group > .container": "box-sizing:border-box;padding:4px 0 8px 18px;",
                "&.sikb-filter-sidebar .sikb-filter-group input:not([type='checkbox']), &.sikb-filter-sidebar .sikb-filter-group select": "box-sizing:border-box;max-width:100%;"
            },
			onDispatchChildEvent(component, name, evt, f, args) {
				dispatchSikbVclFilterEvent(this, component, name);
				return this.inherited(arguments);
			}
		}, [
			["vcl/ui/Element", "sikb_filter_header", {
				classes: "header sikb-filter-header",
				content: sikbVclFilterHeaderContent(0, 0, 0)
			}],
			["vcl/ui/Group", { classes: "sikb-filter-toolbar", visible: false }, [
				["vcl/ui/Element", "sikb_filter_stats", { classes: "sikb-filter-stats" }],
				["vcl/ui/Element", "sikb_filter_count", { classes: "sikb-filter-count" }],
				["vcl/ui/Button", "sikb_filter_reset", {
					content: "Reset",
					onTap() {
						clearSikbPreviewVclFilters(this.ud("#preview"));
					}
				}]
			]],
			sikbVclFilterGroup("Boringen", [
				sikbVclInput("Meetpuntcode", "name", { placeholder: "A01 A05" }),
				sikbVclInput("Zoeken", "text", { placeholder: "laag, monster, analyse, kenmerk" }),
				sikbVclSelect("Sorteer", "sort", [
					{ value: "name", content: "Naam" },
					{ value: "depth", content: "Diepte" },
					{ value: "original", content: "Origineel" }
				]),
				sikbVclInput("Diepte van", "depth-min", { type: "number", placeholder: "cm" }),
				sikbVclInput("Diepte tot", "depth-max", { type: "number", placeholder: "cm" }),
				sikbVclInput("Datum van", "date-min", { type: "date" }),
				sikbVclInput("Datum tot", "date-max", { type: "date" }),
				["vcl/ui/CheckGroup", { text: "Type", expanded: false, classes: "sikb-filter-inline-group" }, [
					sikbVclCheckbox("grondboring", "type_grondboring"),
					sikbVclCheckbox("peilbuis/filter", "type_peilbuis"),
					sikbVclCheckbox("overig", "type_overig")
				]],
				["vcl/ui/CheckGroup", { text: "Diagnose", expanded: false, classes: "sikb-filter-inline-group" }, [
					sikbVclCheckbox("Samples zonder relatedSamplingFeature", "diagnostic_sample_without_related", { checked: false }),
					sikbVclCheckbox("Boringen zonder coordinaten", "diagnostic_borehole_without_coordinates", { checked: false }),
					sikbVclCheckbox("Bijzonderheden zonder gradatie", "diagnostic_characteristic_without_gradation", { checked: false })
				]]
			]),
			sikbVclFilterGroup("Lagen", [
				sikbVclInput("Eigenschappen", "layer", { classes: "sikb-filter-layer-expression fullwidth", placeholder: "Hoofdkleur geel, Grondsoort Zs1" }),
				sikbVclLayerCharacteristicResultSelects()
			]),
			sikbVclFilterGroup("Filters", [
				sikbVclInput("Materiaal / tekst", "filter", { classes: "sikb-filter-layer-expression fullwidth", placeholder: "materiaal, traject, diameter" }),
				sikbVclFilterValueSelects("filter")
			]),
			sikbVclFilterGroup("Monsters", [
				sikbVclInput("Monster", "sample", { classes: "sikb-filter-layer-expression fullwidth", placeholder: "veldmonster, analysemonster, diepte" }),
				sikbVclFilterValueSelects("sample")
			]),
			sikbVclFilterGroup("Afwerking", [
				sikbVclInput("Materiaal / tekst", "finishing", { classes: "sikb-filter-layer-expression fullwidth", placeholder: "materiaal, traject" }),
				sikbVclFilterValueSelects("finishing")
			]),
			sikbVclFilterGroup("Kenmerken en analyses", [
				sikbVclInput("Kenmerken", "characteristic", { classes: "sikb-filter-layer-expression fullwidth", placeholder: "Hoofdkleur, Grondsoort, olie" }),
				sikbVclFilterValueSelects("characteristic"),
				sikbVclInput("Analyses", "analysis", { classes: "sikb-filter-layer-expression fullwidth", placeholder: "parameter, resultaat, monster" }),
				sikbVclFilterValueSelects("analysis")
			])
		]],
		["vcl/ui/Panel", ("sikb_preview_html"), {
			align: "client",
			onClick(evt) {
				if(isSikbPreviewFilterEvent(evt)) return true;
				return openBotovaOverviewFile(this, evt) ||
					openSikbPreviewInstance(this.ud("#preview") || this, evt) || this.inherited(arguments);
			}
		}],

	]],

	[("#detail"), [
		[["cavalion-blocks<Alphaview>"], "sikb-testing-view", {
			visible: false,
			vars: { specializer: "alphaview", sel: [], navigation: { backInTabs: true } },
			css: {
				'.{ListRow}:not(.odd):not(.selected)': "background-color:white;",
				'.{ListRow}.odd:not(.selected)': "background-color:#f0f0f0;",
				'.{List}.document-data-multiline .{ListRow} > .ListCell': "box-sizing:border-box;white-space:normal;overflow-wrap:anywhere;line-height:21px;padding-top:2px;padding-bottom:2px;vertical-align:top;text-overflow:clip;max-height:var(--document-data-row-height);"
			},
			handlers: {
				"container-ready"(container) { initializeSikbTestingView(this, container); }
			}
		}]
	]],
	[("#tabs-sections"), {
		onChange(newTab) {
			const result = this.inherited(arguments);
			syncSikbPreviewSvgExportAction(this);
			if(result !== false) syncSikbOptionsMenu(this.up("Tabs<Document>:root"));
			if(result !== false && newTab === this.ud("#tab-data")) {
				enhanceSikbBotovaData(this.up("Tabs<Document>:root") || this.up(":root"), { force: true });
			}
			if(result !== false && newTab === this.ud("#tab-preview")) {
				this.setTimeout("render-sikb-preview-selected", () => {
					try {
						const render = this.vars(["document.previewOnSelect"]) || renderSikbPreviewOnce;
						Promise.resolve(render(this)).catch(e => console.error("[Document.sikb] render preview failed", e));
						syncSikbPreviewSvgExportAction(this);
					} catch(e) {
						console.error("[Document.sikb] render preview failed", e);
					}
				}, 0);
			}
			return result;
		}
	}, [
		["vcl/ui/Tab", "tab-sikb-testing", {
			text: sikbLocale("-tab.testing"), control: "sikb-testing-view", visible: false
		}]
	]],
	[("#tab-preview"), { classes: "without-menu", text: sikbLocale("-tab.profiles") }],

	["vcl/Action", ("toggle-sikb-preview-filters"), {
		content: "<i class='fa fa-filter'></i>",
		state: false,
		selected: "state",
		visible: false,
		on() {
			this.ud("#tab-preview").set("selected", true);
			return true;
		}
	}],
	["vcl/Action", ("import-gisdb-sikb"), {
		content: "<i class='fa fa-cloud-upload'></i> Toevoegen aan GISDB",
		visible: false,
		on() {
			B.i("Hover<gisdb/Import-sikb>");
		}
	}],
	["vcl/Action", ("import-veldoffice-sikb9"), {
		content: "<i class='fa fa-cloud-upload'></i> Veldoffice",
		visible: false,
			on() {
				B.i("Hover<veldoffice/Import-sikb9>", {

				});
			}
		}],
	["vcl/Action", ("import-sikb-onderzoek"), {
		content: "<i class='fa fa-cloud-upload'></i> Onderzoek importeren",
		enabled: false,
		vars: {
			document: { action: { batch: false } }
		},
		on() {
			return importSikbOnderzoek(this);
		}
	}],
	["vcl/Action", ("export-bkn-template-excel"), {
		content: sikbLocale("-bkn-template.label"),
		visible: false,
		on() {
			return exportSikbBknTemplateExcel(this);
		}
	}],
	["vcl/Action", ("export-bkn-boskalis-excel"), {
		content: sikbLocale("-bkn-boskalis.label"),
		visible: false,
		on() {
			return exportSikbBknTemplateExcel(this, "boskalis");
		}
	}],
	["vcl/Action", ("export-bkn-v202612-excel"), {
		content: sikbLocale("-bkn-v202612.label"),
		visible: false,
		on() {
			return exportSikbBknTemplateExcel(this, "v202612");
		}
	}],
	["vcl/Action", ("toetsen-botova-sikb"), {
		content: "BoToVa...",
		vars: { document: { action: { batch: true } } },
		on() {
			H("vcl-comps:reports/exportals/BoToVa");
	}
}],
	["vcl/Action", ("toetsen-grond-grondwater-sikb"), {
		content: "T12 en T13...",
		vars: { document: { action: { batch: true } } },
		on() {
			return toetsBotovaSikb(this, [12, 13]);
		}
	}],
	["vcl/Action", ("toetsen-omgevingswet-sikb"), {
		content: "T101, T103, T116 en T117...",
		vars: { document: { action: { batch: true } } },
		on() {
			return toetsBotovaSikb(this, [101, 103, 116, 117]);
		}
	}],
	["vcl/Action", ("toetsen-omgevingswet-2-sikb"), {
		content: "T101, T104, T129, T130...",
		vars: { document: { action: { batch: true } } },
		on() {
			return toetsBotovaSikb(this, [101, 104, 129, 130]);
		}
	}],
	["vcl/Action", ("toetsen-aangepast-sikb"), {
		content: "Aangepast...",
		vars: { document: { action: { batch: true } } },
		on(evt) {
			if(isAltEvent(evt)) {
				return openBotovaTestingResults(this);
			}
			const choice = promptBotovaToetsingen(this);
			if(!choice) return;
			rememberBotovaRecent(botovaRecentDocumentUri(this), choice.input)
				.catch(error => console.error("BoToVa recent choice save failed", error));
			return toetsBotovaSikb(this, choice.toetsingen);
		}
	}],
	["vcl/Action", ("prepare-botova-sikb"), {
		content: "BoToVa-heen.xml...",
		vars: { document: { action: { batch: true } } },
		on() {
			return openPreparedBotovaSikb(this);
		}
	}],
	["vcl/Action", ("toetsen-link"), {
		content: "<i class='fa fa-link'></i>",
		on() {
			return linkSikbDocument(this);
		}
	}],

	["vcl/Action", ("show-sikb-document-on-map"), {
		content: "Document (alles)",
		vars: { document: { action: { batch: true } } },
		on(evt) { return showSikbOnMap(this, "document", evt); }
	}],
	["vcl/Action", ("show-sikb-project-on-map"), {
		content: "Project",
		// vars: { document: { action: { batch: true } } },
		on(evt) { return showSikbOnMap(this, "project", evt); }
	}],
	["vcl/Action", ("show-sikb-borehole-on-map"), {
		content: "Borehole",
		// vars: { document: { action: { batch: true } } },
		on(evt) { return showSikbOnMap(this, "borehole", evt); }
	}],
	["vcl/Action", ("show-sikb-soillocation-on-map"), {
		content: "SoilLocation",
		// vars: { document: { action: { batch: true } } },
		on(evt) { return showSikbOnMap(this, "soillocation", evt); }
	}],
	["vcl/Action", ("show-sikb-trench-on-map"), {
		content: "Trench",
		// vars: { document: { action: { batch: true } } },
		on(evt) { return showSikbOnMap(this, "trench", evt); }
	}],
	["vcl/Action", ("show-sikb-sample-on-map"), {
		content: "Sample",
		// vars: { document: { action: { batch: true } } },
		on(evt) { return showSikbOnMap(this, "sample", evt); }
	}],
	["vcl/Action", ("show-sikb-testing-on-map"), {
		content: "Toetsing",
		// vars: { document: { action: { batch: true } } },
		on(evt) { return showSikbOnMap(this, "testing", evt); }
	}],
	["vcl/Action", ("show-sikb-location-on-map"), {
		content: "Locatie", visible: false,
		on(evt) { return showSikbOnMap(this, "location", evt); }
	}],
	["vcl/Action", ("show-sikb-onderzoek-on-map"), {
		content: "Onderzoek",
		visible: false,
		on(evt) { return showSikbOnMap(this, "onderzoek", evt); }
	}],
	["vcl/Action", ("show-sikb-meetpunt-on-map"), {
		content: "Meetpunt",
		visible: false,
		on(evt) { return showSikbOnMap(this, "meetpunt", evt); }
	}]
].concat(SIKB_VALIDATION_TYPES.map(type =>
	["vcl/Action", (sikbValidationActionNameFor(type)), {
		content: type,
		vars: {
			document: { action: { batch: true } },
			sikb: { validation: { type: type } }
		},
		on(evt) {
			return validateSikbXml(this, evt, this.vars(["sikb.validation.type"]));
		}
	}]
)).concat([

	["vcl/Action", ("sikb-profile-layout-hotkeys"), {
        hotkey: sikbProfileLayoutHotkeys(),
        hotkeyPreventsDefault: false,
        on(evt) {
            return setSikbProfileLayoutFromHotkey(this.up("Tabs<Document>:root"), evt);
        }
    }],

	[("#show-ace-settings"), { content: sikbLocale("-source-settings.label") }],
	[("#toggle-document-console-option"), { visible: false }],
	[("#button-ace-settings"), { visible: false }],
	[("#document-options-menu"), {
		onMouseDown(evt) { this._sikbOptionsAlt = !!evt.altKey; },
		onKeyDown(evt) { this._sikbOptionsAlt = !!evt.altKey; },
		onTap(evt) {
			if(this._pressed && evt) syncSikbTechnicalOptions(this.ud("#popup-document-options"), !!evt.altKey);
		}
	}],
	[("#toggle-document-follow-source-option"), {
		classes: "sikb-profile-layout-toggle-option"
	}],
	[("#toggle-document-follow-source"), {
		content: sikbLocale("-follow-editor.label"),
		on() {
			const result = this.inherited(arguments);
			syncSikbOptionsMenu(this.up("Tabs<Document>:root"));
			return result;
		}
	}],
	[("#set-document-row-height"), {
		override: {
			isHotkeyEnabled() {
				const root = this._owner;
				const tab = root && root.qs("#tab-sikb-testing");
				if(tab && tab.isSelected()) {
					const list = sikbTestingList(root);
					return !!(list && root.isShowing() && root.isEnabled() && root.isVisible() &&
						list.isShowing() && this.isEnabled());
				}
				return this.inherited(arguments);
			}
		},
		on(evt) {
			const root = this.up("Tabs<Document>:root") || this._owner;
			if(root.qs("#tab-sikb-testing").isSelected()) {
				const lines = evt instanceof KeyboardEvent ?
					sikbTestingRowHeightShortcut(root, evt) : evt && evt.lines;
				if(lines) setSikbTestingRowHeight(root, lines);
				return;
			}
			return this.inherited(arguments);
		}
	}],
	[("#popup-document-options"), {
		classes: "sikb-profile-layout-menu",
		css: {
			"&.sikb-profile-layout-menu": {
				"": "min-width:336px;",
				".sikb-profile-layout-label": "display:block;padding:8px 8px 2px;font-size:12px;font-weight:600;color:#475569;",
				".{Button}.sikb-document-toggle-option": "display:block;width:calc(100% - 4px);padding:8px 10px;text-align:left;",
				".sikb-profile-layout-toggle-option.selected.selected:not(:hover)": "background-color:rgba(56,121,217,0.18);border-color:transparent;box-shadow:inset 3px 0 rgb(56,121,217);color:inherit;font-weight:600;",
				".sikb-profile-layout-toggle-option:focus-visible": "outline:2px solid rgb(56,121,217);outline-offset:1px;",
				".{Button}.sikb-profile-layout-option": "box-sizing:border-box;display:inline-block;width:16.6667%;margin:2px 0 0;padding:6px 8px;text-align:center;border-width:1px;",
				".{Button}.sikb-unrelated-profile-option": "width:33.3333%;",
				".sikb-profile-layout-option.selected.selected:not(:hover)": "background-color:rgba(56,121,217,0.18);border-color:transparent;box-shadow:inset 3px 0 rgb(56,121,217);color:inherit;font-weight:600;",
				".sikb-profile-layout-option:focus-visible": "outline:2px solid rgb(56,121,217);outline-offset:1px;"
			}
		},
		onPopup() {
			this.inherited(arguments);
			const root = this.up("Tabs<Document>:root");
			const opener = this.ud("#document-options-menu");
			syncSikbTechnicalOptions(this, !!(opener && opener._sikbOptionsAlt));
			if(opener) opener._sikbOptionsAlt = false;
			syncSikbProfileLayoutOptions(root);
			syncSikbShortUrnOption(root);
			syncSikbOptionsMenu(root);
		}
	}, [
		["vcl/ui/Element", ("sikb-unrelated-profiles-label"), {
			classes: "sikb-profile-layout-label sikb-profile-only sikb-unrelated-only",
			content: sikbLocale("-unrelated-profiles.label")
		}]
	].concat(["none", "dim", "hide"].map(mode =>
		["vcl/ui/Button", ("sikb-unrelated-profiles-" + mode), {
			content: sikbLocale("-unrelated-" + mode + ".label"),
			attributes: { title: sikbLocale("-unrelated-" + mode + ".title"),
				"aria-label": sikbLocale("-unrelated-" + mode + ".title") },
			classes: "sikb-profile-layout-option sikb-unrelated-profile-option sikb-profile-only sikb-unrelated-only",
			onTap() {
				setSikbUnrelatedProfileMode(this.up("Tabs<Document>:root"), mode);
			}
		}]
	)).concat([
		["vcl/ui/Element", { classes: "seperator sikb-profile-only sikb-unrelated-only" }]
	]).concat(["horizontal", "vertical"].reduce((items, direction) => {
		items.push(["vcl/ui/Element", { classes: "sikb-profile-layout-label sikb-profile-only", content: sikbLocale("-layout-" + direction + ".label") }]);
		["auto"].concat(SIKB_PROFILE_LAYOUT_COUNTS).forEach(count => items.push(
			["vcl/ui/Button", ("sikb-profile-layout-" + direction + "-" + count), {
				content: count === "auto" ? sikbLocale("-layout-auto.label") : String(count),
				attributes: count === "auto" ? {
					title: sikbLocale("-layout-auto.title"),
					"aria-label": sikbLocale("-layout-" + direction + ".label") + ": " + sikbLocale("-layout-auto.title")
				} : {},
				classes: "sikb-profile-layout-option sikb-profile-only",
				onTap() {
					setSikbProfileLayout(this.up("Tabs<Document>:root"), direction, count);
				}
			}]
		));
		return items;
	}, [])).concat([
		["vcl/ui/Element", { classes: "seperator sikb-profile-only" }],
		["vcl/ui/Button", ("sikb-short-urn-codes"), {
			content: sikbLocale("-short-urn-codes.label"),
			classes: "sikb-document-toggle-option sikb-profile-layout-toggle-option",
			onTap() {
				const root = this.up("Tabs<Document>:root");
				root.vars("sikb.botova.showShortUrnCodes", root.vars(["sikb.botova.showShortUrnCodes"]) !== true);
				syncSikbShortUrnOption(root);
			}
		}],
		["vcl/ui/Element", ("sikb-technical-options-separator"), { classes: "seperator", visible: false }]
	])],

	[("#popup-document-actions"), [
		["vcl/ui/Button", ("import-sikb-onderzoek-menu-item"), {
			action: "import-sikb-onderzoek",
			visible: false
		}]
	]],

	["vcl/ui/Popup", ("popup-sikb-preview-filters"), {
		classes: "left no-w-220",
		autoClose: false,
		// css: SikbCss["#popup-sikb-preview-filters"],
		css: {
			'&.left': "text-align: left; max-width: 375px; max-height: 500px;",
			'.sikb-filter-header': "padding:6px 12px 8px;text-align:center;",
			'.sikb-filter-header .sikb-filter-loaded': "font-size:0.8em;font-weight:normal;",
			'.{CheckGroup} > .container > div': "margin-bottom:4px;"
		},
		onLoad() {
			const result = this.inherited(arguments);
			const panel = this.ud("#sikb_preview_filter_panel");
			panel.setParent(this);
			panel.setVisible(true);
			return result;
		},
		onPopup() {
			this.ud("#toggle-sikb-preview-filters").setState(true);
			scheduleSikbLargeFilterSuggestions(this, this.ud("#preview"));
		},
		onClose() {
			this.ud("#toggle-sikb-preview-filters").setState(false);
		}
	}],
	["vcl/ui/Popup", ("popup-toetsen-sikb"), {
		classes: "botova-testing-menu",
		onPopup() {
			const opener = this.ud("#toetsen-sikb");
			syncBotovaTechnicalMenu(this, !!(opener && opener._botovaMenuAlt));
			if(opener) opener._botovaMenuAlt = false;
			refreshBotovaRecent(this);
		},
		css: {
			"&.botova-testing-menu.botova-testing-menu": {
				".{Element}.botova-xml-separator": "display:block;height:1px;border-top:1px solid rgba(0,0,0,.22);margin:8px 14px;"
			}
		}
	}, [
		["vcl/ui/Element", { classes: "header", content: "<b>BoToVa toetsing</b>" }],
		// ["vcl/ui/Button", { action: "toetsen-botova-sikb" }],
		["vcl/ui/Button", { action: "toetsen-grond-grondwater-sikb" }],
		["vcl/ui/Button", { action: "toetsen-omgevingswet-sikb" }],
		["vcl/ui/Button", { action: "toetsen-omgevingswet-2-sikb" }],
		["vcl/ui/Element", "botova-recent-before", { classes: "seperator botova-xml-separator", visible: false }],
		["vcl/ui/Button", "botova-recent-0", { visible: false, onClick() { return runRecentBotova(this); } }],
		["vcl/ui/Button", "botova-recent-1", { visible: false, onClick() { return runRecentBotova(this); } }],
		["vcl/ui/Button", "botova-recent-2", { visible: false, onClick() { return runRecentBotova(this); } }],
		["vcl/ui/Button", "botova-recent-3", { visible: false, onClick() { return runRecentBotova(this); } }],
		["vcl/ui/Element", "botova-recent-after", { classes: "seperator botova-xml-separator", visible: false }],
		["vcl/ui/Button", { action: "toetsen-aangepast-sikb" }],
		["vcl/ui/Element", "botova-technical-separator", { classes: "seperator botova-xml-separator", visible: false }],
		["vcl/ui/Button", "botova-technical-input", { action: "prepare-botova-sikb", visible: false }]
	]],
	["vcl/ui/Popup", ("popup-validate-sikb"), {
		classes: "document-validate-menu"
	}, [
		["vcl/ui/Element", { classes: "header", content: "<b>Valideren</b>" }]
	].concat(SIKB_VALIDATION_TYPES.map(type =>
		["vcl/ui/Button", { action: sikbValidationActionNameFor(type) }]
	))],

	["vcl/ui/Popup", ("popup-show-on-map-sikb"), {
        onPopup() { watchNestedSikbTestingMenu(this); },
        onClose() { stopWatchingNestedSikbTestingMenu(this); },
        onDestroy() { stopWatchingNestedSikbTestingMenu(this); return this.inherited(arguments); }
    }, [
		["vcl/ui/Element", { classes: "header", content: "<b>Toevoegen aan kaart</b>" }],
		["vcl/ui/Button", { action: "show-sikb-document-on-map" }],
		["vcl/ui/Element", ("show-sikb-document-on-map-seperator"), { classes: "seperator", visible: false }],
		["vcl/ui/Button", { action: "show-sikb-project-on-map" }],
		["vcl/ui/Button", { action: "show-sikb-borehole-on-map" }],
		["vcl/ui/Button", { action: "show-sikb-soillocation-on-map" }],
		["vcl/ui/Button", { action: "show-sikb-trench-on-map" }],
		["vcl/ui/Button", { action: "show-sikb-sample-on-map" }],
		["vcl/ui/Button", { action: "show-sikb-location-on-map" }],
		["vcl/ui/Button", { action: "show-sikb-onderzoek-on-map" }],
		["vcl/ui/Button", { action: "show-sikb-meetpunt-on-map" }],
		["vcl/ui/Element", ("show-sikb-testing-on-map-seperator"), { classes: "seperator", visible: false }],
		["vcl/ui/Button", { action: "show-sikb-testing-on-map" }]
	]]

])];
