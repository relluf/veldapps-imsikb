"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const source = fs.readFileSync(path.resolve(__dirname,
    "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const css = fs.readFileSync(path.resolve(__dirname,
    "../src/vcl-comps/Tabs$/Document.sikb.css.js"), "utf8");
assert.match(source, /"-layout-auto\.label": "•"/);
const start = source.indexOf("function sikbProfileNearViewport(");
const end = source.indexOf("function noteSikbProfileInteraction(", start);
assert.ok(start >= 0 && end > start);

const largePreviewStart = source.indexOf("function largeSikbProfilePreview(");
const largePreviewEnd = source.indexOf("function collectSikbPreviewStats(", largePreviewStart);
const largePreview = new Function(source.slice(largePreviewStart, largePreviewEnd) +
    "; return largeSikbProfilePreview;")();
assert.strictEqual(largePreview({ view: {
    "imsikb0101:Borehole": new Array(87),
    "immetingen:Analysis": new Array(17243)
} }), true, "an analysis-heavy file must defer GUIDs and suggestions even below 100 boreholes");
assert.strictEqual(largePreview({ view: { Borehole: new Array(101) } }), true);
assert.strictEqual(largePreview({ view: {
    Borehole: new Array(87), Analysis: new Array(20)
} }), false, "small documents retain immediate preparation");
assert.strictEqual(largePreview({ view: { Analysis: new Array(5000) } }), false);
assert.strictEqual(largePreview({ view: {
    Analysis: new Array(3000), Characteristic: new Array(2001)
} }), true, "work is counted across collections without scanning their contents");
assert.strictEqual(largePreview({}, { objects: {
    boreholes: new Array(87), analyses: new Array(17243), identified: new Array(20000)
} }), true, "raw XML documents use the already collected shared context");
assert.strictEqual(largePreview({}, { objects: {
    boreholes: new Array(87), identified: new Array(20000)
} }), false, "the aggregate identified list is not counted a second time");

function createBatch(now, near) {
    const operations = [];
    const placeholders = new Map();
    const rect = { left: 0, right: 640, top: 0, bottom: 500, width: 640, height: 500 };
    for(let index = 0; index < 3; index++) {
        placeholders.set(index, {
            getBoundingClientRect() {
                operations.push("read " + index);
                return near && !near.has(index) ?
                    { left: 0, right: 640, top: 2000, bottom: 2500, width: 640, height: 500 } : rect;
            },
            insertAdjacentHTML() { operations.push("insert " + index); },
            remove() { placeholders.delete(index); }
        });
    }
    const grid = {
        querySelector(selector) {
            const match = selector.match(/='(\d+)'/);
            return placeholders.get(Number(match[1]));
        }
    };
    const observer = {
        root: { getBoundingClientRect() { operations.push("read viewport"); return rect; } },
        unobserve() {}
    };
    const state = {
        observer: observer,
        pendingVisible: new Set([0, 1, 2]),
        profiles: [{}, {}, {}],
        matches: [{ index: 0 }, { index: 1 }, { index: 2 }],
        rendered: 0,
        batchSize: 20,
        context: {},
        registry: {},
        patternScope: "test"
    };
    const preview = { vars(name) { return name === "sikb.preview.render-state" ? state : null; } };
    let scheduled = 0;
    const batch = new Function("sikbProfileNow", "sikbPreviewGridOf", "SikbProfiles",
        "renderBoreholeProfileCard", "enhanceSikbProfileZoom", "updateSikbPreviewCount",
        "updateSikbProfileGridColumns", "updateSikbPreviewSentinel", "logSikbProfileTiming",
        "window", source.slice(start, end) + "\nreturn renderSikbPreviewBatch;")(
        now, () => grid, { hydrateBoreholeProfile() {} }, () => "<div></div>",
        () => {}, () => {}, () => {}, () => {}, () => {},
        { requestAnimationFrame() { scheduled++; } });
    return { batch, preview, state, operations, scheduled: () => scheduled };
}

const layout = createBatch(() => 0);
assert.strictEqual(layout.batch(layout.preview, 20), 3);
assert.ok(layout.operations.lastIndexOf("read viewport") <
    layout.operations.indexOf("insert 0"),
    "alle zichtbaarheidsmetingen moeten vóór de eerste DOM-invoeging plaatsvinden");

let clock = 0;
const budget = createBatch(() => clock += 5);
assert.strictEqual(budget.batch(budget.preview, 20), 1,
    "een zichtbare batch moet na een gebruikt framebudget stoppen");
assert.strictEqual(budget.state.pendingVisible.size, 2);
assert.strictEqual(budget.scheduled(), 1,
    "overgebleven zichtbare profielen horen een volgend frame te krijgen");

const stale = createBatch(() => 0, new Set([2]));
assert.strictEqual(stale.batch(stale.preview, 1), 1,
    "een oude wachtrijpositie mag een daadwerkelijk zichtbaar profiel niet blokkeren");
assert.ok(stale.operations.includes("insert 2"));
assert.strictEqual(stale.state.pendingVisible.size, 2,
    "tijdelijk buiten beeld gemeten posities blijven beschikbaar voor een latere viewportbeweging");

{
    const from = source.indexOf("function scheduleSikbProfilePreparation(");
    const to = source.indexOf("function scheduleSikbPreviewApplyFilters(", from);
    const idle = [], timers = [], hydrated = [];
    let now = 1000, showing = false;
    const state = { progressive: true, profiles: [{ name: "A" }, { name: "B" }],
        context: {}, preparation: { phase: "intervals", index: 0, claims: {} } };
    let current = state;
    const preview = {
        vars() { return current; },
        isShowing() { return showing; }
    };
    const doc = { hidden: false };
    const schedule = new Function("sikbProfileNow", "SikbProfiles", "ensureSikbProfileGuids",
        "sikbPreviewGridOf", "logSikbProfileTiming", "sikbPreviewUseVclFilters",
        "sikbPreviewContentNodeOf", "sikbFilterStateValue", "sikbSelectedDiagnostics",
        "applySikbPreviewFilters", "window", "setTimeout", "document",
        source.slice(from, to) + "return scheduleSikbProfilePreparation;")(
        () => now += 5, { hydrateBoreholeProfile(profile) { hydrated.push(profile.name); } },
        () => [], () => null, () => {}, () => true, () => null, () => "", () => [], () => {},
        { requestIdleCallback(callback) { idle.push(callback); } },
        (callback, delay) => timers.push({ callback, delay }), doc);
    schedule(preview);
    schedule(preview);
    assert.equal(idle.length, 1, "preparation is scheduled only once");
    idle.shift()({ timeRemaining: () => 8 });
    assert.deepStrictEqual(hydrated, [], "hidden document preparation does no profile work");
    assert.equal(state.preparation.index, 0);
    assert.equal(timers[0].delay, 250);
    showing = true;
    timers.shift().callback();
    assert.deepStrictEqual(hydrated, ["A"], "visible documents resume from their saved position");
    assert.equal(state.preparation.index, 1);
    idle.shift()({ timeRemaining: () => 0 });
    assert.equal(state.preparation.index, 1, "a busy frame must not start another profile");
    assert.equal(idle.length, 1);
    doc.hidden = true;
    idle.shift()({ timeRemaining: () => 8 });
    assert.deepStrictEqual(hydrated, ["A"], "background browser tabs also pause");
    current = null;
    timers.shift().callback();
    assert.equal(idle.length, 0, "an abandoned document does not restart its background work");
    assert.deepStrictEqual(hydrated, ["A"]);
}

const layoutStart = source.indexOf("function initializeSikbProfileLayout(");
const layoutEnd = source.indexOf("function watchSikbProfileGridColumns(", layoutStart);
assert.ok(layoutStart >= 0 && layoutEnd > layoutStart);
const selected = {};
const fitCalls = [];
const buttons = {};
const counts = [1, 2, 3, 4, 5];
["auto"].concat(counts).forEach(count => ["horizontal", "vertical"].forEach(direction => {
    const key = direction + "-" + count;
    buttons["#sikb-profile-layout-" + key] = {
        setSelected(value) { selected[key] = value; }
    };
}));
const gridLayout = {
    children: new Array(910),
    style: {},
    classList: { toggle() {} }
};
const viewport = { clientWidth: 1280, clientHeight: 800 };
const previewNode = {
    _sikbProfileZoom: { fitLayout(columns, rows, direction) { fitCalls.push([columns, rows, direction]); } },
    querySelector(selector) { return selector === ".sikb-profile-zoom-viewport" ?
        viewport : gridLayout; }
};
let chosenLayout;
let showing = true;
let previewSelected = true;
const previewTab = {
    isVisible() { return true; },
    isSelected() { return previewSelected; }
};
const rootLayout = {
    isShowing() { return showing; },
    vars(name, value) {
        const key = Array.isArray(name) ? name[0] : name;
        if(arguments.length > 1) {
            if(key === "sikb.profile.layout") chosenLayout = value;
            else this.values[key] = value;
        }
        return key === "sikb.profile.layout" ? chosenLayout : this.values[key];
    },
    values: {},
    qs(selector) {
        if(selector === "#preview") return previewLayout;
        if(selector === "#tab-preview") return previewTab;
        return buttons[selector];
    }
};
const previewLayout = {
    up() { return rootLayout; },
    vars() { return { matches: Array.from({ length: 910 }, () => ({ profile: {} })) }; }
};
const layoutHelpers = new Function("SIKB_PROFILE_LAYOUT_COUNTS", "sikbPreviewContentNodeOf",
    "attachSikbProfileZoom", "refreshSikbProfileZoom", "sikbProfilePlaceholderHeight",
    source.slice(layoutStart, layoutEnd) + "\nreturn { initializeSikbProfileLayout, setSikbProfileLayout, updateSikbProfileGridColumns, sikbProfileLayoutOf, syncSikbProfileLayoutOptions, sikbProfileLayoutHotkeys, setSikbProfileLayoutFromHotkey };")(
        counts, () => previewNode, () => {}, () => {}, () => 580);
function initialPreview() {
    const values = {};
    return { up: () => rootLayout, vars(name, value) {
        if(arguments.length > 1) values[name] = value;
        return values[name];
    } };
}
let initial = initialPreview();
layoutHelpers.initializeSikbProfileLayout(initial, [{}]);
assert.deepStrictEqual(chosenLayout, { direction: "horizontal", count: 1 });
layoutHelpers.initializeSikbProfileLayout(initial, [{}, {}]);
assert.equal(chosenLayout.count, 1, "a later render does not change the initial choice");
chosenLayout = { direction: "horizontal", count: 3 };
initial = initialPreview();
layoutHelpers.initializeSikbProfileLayout(initial, [{}, {}]);
assert.equal(chosenLayout.count, 2, "two profiles reduce an initial three-column layout");
chosenLayout = { direction: "vertical", count: 3 };
layoutHelpers.initializeSikbProfileLayout(initialPreview(), [{}]);
assert.equal(chosenLayout.count, 3, "vertical layout remains unchanged");
rootLayout.values["sikb.profile.layoutChosen"] = true;
chosenLayout = { direction: "horizontal", count: 4 };
layoutHelpers.initializeSikbProfileLayout(initialPreview(), [{}]);
assert.equal(chosenLayout.count, 4, "an explicit user selection before rendering is preserved");
delete rootLayout.values["sikb.profile.layoutChosen"];
chosenLayout = undefined;
layoutHelpers.updateSikbProfileGridColumns(previewLayout);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(3,minmax(0,1fr))");
layoutHelpers.syncSikbProfileLayoutOptions(rootLayout);
assert.strictEqual(selected["horizontal-3"], true, "de standaardkeuze is Horizontaal 3");
layoutHelpers.setSikbProfileLayout(rootLayout, "horizontal", 4);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(4,minmax(0,1fr))");
assert.deepStrictEqual(fitCalls, [[4, 3, "horizontal"]]);
assert.strictEqual(selected["horizontal-4"], true);
assert.strictEqual(Object.values(selected).filter(Boolean).length, 1);
layoutHelpers.setSikbProfileLayout(rootLayout, "vertical", 2);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(3,minmax(0,1fr))");
assert.deepStrictEqual(fitCalls, [[4, 3, "horizontal"], [3, 2, "vertical"]]);
assert.strictEqual(selected["vertical-2"], true);
assert.strictEqual(Object.values(selected).filter(Boolean).length, 1);
layoutHelpers.setSikbProfileLayout(rootLayout, "horizontal", "auto");
assert.strictEqual(selected["horizontal-auto"], true);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(3,minmax(0,1fr))");
viewport.clientWidth = 1600;
layoutHelpers.updateSikbProfileGridColumns(previewLayout);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(4,minmax(0,1fr))");
viewport.clientWidth = 2050;
layoutHelpers.updateSikbProfileGridColumns(previewLayout);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(5,minmax(0,1fr))");
viewport.clientWidth = 2500;
layoutHelpers.updateSikbProfileGridColumns(previewLayout);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(5,minmax(0,1fr))");
viewport.clientWidth = 900;
layoutHelpers.updateSikbProfileGridColumns(previewLayout);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(2,minmax(0,1fr))");
layoutHelpers.setSikbProfileLayout(rootLayout, "vertical", "auto");
assert.strictEqual(selected["vertical-auto"], true);
assert.strictEqual(layoutHelpers.sikbProfileLayoutOf(previewLayout).rows, 2);
viewport.clientHeight = 920;
assert.strictEqual(layoutHelpers.sikbProfileLayoutOf(previewLayout).rows, 2);
viewport.clientHeight = 1100;
assert.strictEqual(layoutHelpers.sikbProfileLayoutOf(previewLayout).rows, 3);
viewport.clientHeight = 1400;
assert.strictEqual(layoutHelpers.sikbProfileLayoutOf(previewLayout).rows, 4);
assert.strictEqual(Object.values(selected).filter(Boolean).length, 1);
previewLayout.vars = () => ({ matches: [{}] });
layoutHelpers.updateSikbProfileGridColumns(previewLayout);
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(1,minmax(0,1fr))",
    "één filterresultaat krijgt één kolom, onafhankelijk van het aantal lazy kaders");

assert.deepStrictEqual(layoutHelpers.sikbProfileLayoutHotkeys(), [
    "Alt+Cmd+49", "Shift+Alt+Cmd+49",
    "Alt+Cmd+50", "Shift+Alt+Cmd+50",
    "Alt+Cmd+51", "Shift+Alt+Cmd+51",
    "Alt+Cmd+52", "Shift+Alt+Cmd+52",
    "Alt+Cmd+53", "Shift+Alt+Cmd+53"
], "Option+Cmd gebruikt de VCL-keycodes van de cijfertoetsen 1–5");
assert.match(source, /hotkey: sikbProfileLayoutHotkeys\(\)/);
assert.match(source, /hotkeyPreventsDefault: false/);
previewLayout.vars = () => ({ matches: Array.from({ length: 910 }, () => ({ profile: {} })) });
let prevented = 0;
const keyEvent = (keyCode, shiftKey) => ({
    keyCode, shiftKey,
    preventDefault() { prevented++; }
});
assert.strictEqual(layoutHelpers.setSikbProfileLayoutFromHotkey(rootLayout, keyEvent(51, false)), true);
assert.deepStrictEqual(chosenLayout, { direction: "horizontal", count: 3 });
assert.strictEqual(gridLayout.style.gridTemplateColumns, "repeat(3,minmax(0,1fr))");
assert.strictEqual(layoutHelpers.setSikbProfileLayoutFromHotkey(rootLayout, keyEvent(53, true)), true);
assert.deepStrictEqual(chosenLayout, { direction: "vertical", count: 5 });
assert.strictEqual(selected["vertical-5"], true);
assert.strictEqual(prevented, 2);
showing = false;
assert.strictEqual(layoutHelpers.setSikbProfileLayoutFromHotkey(rootLayout, keyEvent(49, false)), false,
    "een verborgen document reageert niet op de sneltoets");
showing = true;
previewSelected = false;
assert.strictEqual(layoutHelpers.setSikbProfileLayoutFromHotkey(rootLayout, keyEvent(49, false)), false,
    "een andere documenttab reageert niet op de sneltoets");
previewSelected = true;
assert.strictEqual(prevented, 2, "niet-actieve views blokkeren geen browsersneltoets");

const focusStart = source.indexOf("function openSikbPreviewInstance(");
const focusEnd = source.indexOf("function isSikbPreviewFilterEvent(", focusStart);
assert.ok(focusStart >= 0 && focusEnd > focusStart);
const focusCalls = [];
const card = {};
const button = { closest(selector) { return selector === ".sikb-profile-card" ? card : null; } };
const focusedPreview = { up() { return rootLayout; } };
const focusCard = new Function("sikbPreviewContentNodeOf", "setSikbProfileLayout",
    "sikbPreviewRefNode", "H", "sikbPreviewInspectObjectFor",
    source.slice(focusStart, focusEnd) + "\nreturn openSikbPreviewInstance;")(
    () => ({ _sikbProfileZoom: {
        focusProfile(target) { focusCalls.push(["focus", target]); return true; },
        focusProfileFromEvent() { throw new Error("gewone klikzoom mag niet volgen"); }
    } }),
    (root, direction, count) => focusCalls.push(["layout", root, direction, count]),
    () => null, {}, () => null);
assert.strictEqual(focusCard(focusedPreview, {
    target: { closest(selector) { return selector === "[data-sikb-profile-focus]" ? button : null; } },
    preventDefault() { focusCalls.push(["prevent"]); },
    stopPropagation() { focusCalls.push(["stop"]); }
}), true);
assert.deepStrictEqual(focusCalls, [
    ["layout", rootLayout, "horizontal", 1], ["prevent"], ["stop"], ["focus", card]
], "de meetpuntcode kiest eerst Horizontaal 1 en centreert daarna precies zijn profiel");

const inspection = { beginDepth: 0, endDepth: 1 };
const inspectionCalls = [];
const inspectPreview = {
    vars(name) {
        return name === "sikb.preview.instances" ? { "sikb-1": { instance: inspection } } : null;
    }
};
const inspectInstance = new Function("sikbPreviewContentNodeOf", "setSikbProfileLayout",
    "sikbPreviewRefNode", "H", "sikbPreviewInspectObjectFor",
    source.slice(focusStart, focusEnd) + "\nreturn openSikbPreviewInstance;")(
    () => null, () => {}, target => target,
    (uri, vars) => {
        inspectionCalls.push([uri, vars]);
        return { then(callback) { callback({ addClass(name) { inspectionCalls.push(["class", name]); } }); } };
    }, value => ({ "Geboord interval": [value] }));
inspectInstance(inspectPreview, {
    target: { getAttribute(name) { return name === "data-sikb-ref" ? "sikb-1" : null; } },
    preventDefault() { inspectionCalls.push(["prevent"]); },
    stopPropagation() { inspectionCalls.push(["stop"]); }
});
assert.deepStrictEqual(inspectionCalls, [
    ["prevent"], ["stop"],
    ["Alphaview.csv", {
        sel: [{ "Geboord interval": [inspection] }],
        presentation: { compact: true }
    }],
    ["class", "no-shrinking"]
], "een SVG-object opent zijn Alphaview met compacte presentatie");

const countStart = source.indexOf("function sikbProfileCountLabel(");
const countEnd = source.indexOf("function updateSikbPreviewSentinel(", countStart);
assert.ok(countStart >= 0 && countEnd > countStart);
const updateCount = new Function("js", "sikbPreviewContentNodeOf", "sikbLocale",
    source.slice(countStart, countEnd) + "\nreturn updateSikbPreviewCount;")(
    { sf(format, ...values) {
        let index = 0;
        return format.replace(/%d/g, () => String(values[index++]));
    } }, () => ({ querySelector(selector) {
        return selector === "[data-sikb-profile-count]" ? titleCount : null;
    } }), key => ({ "-profile-count.one": "1 profiel", "-profile-count.many": "%d profielen",
        "-profile-count.filtered": "%d/%d profielen",
        "-profile-count.rendered": "%d van %d profielen gerenderd" })[key]);
const titleCount = { textContent: "", attributes: {}, setAttribute(name, value) { this.attributes[name] = value; } };
let headerContent;
const countState = {
    profiles: new Array(14),
    matches: new Array(14),
    rendered: 6
};
const countPreview = {
    vars() { return countState; },
    ud(name) { return name === "#sikb_filter_header" ? {
        setContent(value) { headerContent = value; }
    } : null; }
};
updateCount(countPreview);
assert.strictEqual(headerContent, "14 profielen <span class='sikb-filter-loaded'>(6)</span>",
    "zonder filter staat het totaal voorop en het geladen aantal tussen haakjes");
assert.strictEqual(titleCount.textContent, "6/14");
assert.strictEqual(titleCount.attributes.title, "6 van 14 profielen gerenderd");
countState.matches = new Array(8);
countState.rendered = 3;
updateCount(countPreview);
assert.strictEqual(headerContent, "8/14 profielen <span class='sikb-filter-loaded'>(3)</span>",
    "bij filtering blijven treffers, totaal en geladen kaarten afzonderlijk zichtbaar");

assert.strictEqual(titleCount.textContent, "3/14");
assert.strictEqual(titleCount.attributes["aria-label"], "3 van 14 profielen gerenderd");
countState.matches = [];
updateCount(countPreview);
assert.strictEqual(titleCount.textContent, "3/14", "only rendered cards are counted");
countState.matches = countState.profiles;
updateCount(countPreview);
assert.strictEqual(titleCount.textContent, "3/14", "clearing filters does not invent rendered cards");

const legendStart = source.indexOf("function renderSikbProfileLegend(");
const legendEnd = source.indexOf("function normalizeSikbExportFileName(", legendStart);
const renderLegend = new Function("SikbProfileRendering", "js", "sikbLocale",
    source.slice(legendStart, legendEnd) + "\nreturn renderSikbProfileLegend;")(
    { renderProfileLegend() { return "<div><span class='sikb-legend-norm'>NEN 6693</span></div>"; } },
    { sf(format, ...values) { let index = 0; return format.replace(/%[Hd]/g, () => String(values[index++])); } },
    () => "%d van %d profielen gerenderd");
const legend = renderLegend("NEN 6693", [{}, {}]);
assert.match(legend, /sikb-legend-norm[^>]*>NEN 6693<\/span><span class='sikb-legend-profile-count'/,
    "the rendered count is placed directly after the description norm");
assert.match(legend, /title='0 van 2 profielen gerenderd'[^>]*>0\/2<\/span>/,
    "the initial indicator reports no cards rendered out of the collected total");

const headerStart = source.indexOf("function renderSikbPreviewHeader(");
const headerEnd = source.indexOf("function setSikbPreviewFiltersVisible(", headerStart);
const renderHeader = new Function("renderSikbProjectSummaryContent", source.slice(headerStart, headerEnd) +
    "\nreturn renderSikbPreviewHeader;")(() => "<strong>Project</strong>");
assert.match(renderHeader({}, "", "", {}), /<strong>Project<\/strong>/);
assert.doesNotMatch(renderHeader({}, "", "", {}), /data-sikb-profile-count/);
const summaryStart = source.indexOf("function renderSikbProjectSummary(");
assert.match(source.slice(summaryStart, headerStart), /return renderSikbPreviewHeader\(context, profileTitle, fallbackText, registry\)/,
    "analysis and testing summaries use the same header renderer as profiles");
assert.match(css, /sikb-profile-preview\.sikb-analysis-input-summary, \.sikb-profile-preview\.sikb-sample-testing-report[^\n]*padding-top:56px/,
    "both report variants leave room for the shared header");

const validatePopup = source.slice(source.indexOf('["vcl/ui/Popup", ("popup-validate-sikb")'),
    source.indexOf('["vcl/ui/Popup", ("popup-show-on-map-sikb")'));
assert.match(validatePopup, /classes: "document-validate-menu"/);
assert.doesNotMatch(validatePopup, /padding:\s*6px 0/,
    "the validation popup inherits the same outer padding as the testing menu");
assert.match(validatePopup, /SIKB_VALIDATION_TYPES\.map/,
    "the validation actions remain in the menu");

console.log("SIKB profile batch timing and layout tests passed");
