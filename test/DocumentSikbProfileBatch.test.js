"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const source = fs.readFileSync(path.resolve(__dirname,
    "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
assert.match(source, /"-layout-auto\.label": "•"/);
const start = source.indexOf("function sikbProfileNearViewport(");
const end = source.indexOf("function noteSikbProfileInteraction(", start);
assert.ok(start >= 0 && end > start);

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

const layoutStart = source.indexOf("function sikbProfileLayoutOf(");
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
        if(Array.isArray(name)) return chosenLayout;
        chosenLayout = value;
    },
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
    source.slice(layoutStart, layoutEnd) + "\nreturn { setSikbProfileLayout, updateSikbProfileGridColumns, sikbProfileLayoutOf, syncSikbProfileLayoutOptions, sikbProfileLayoutHotkeys, setSikbProfileLayoutFromHotkey };")(
        counts, () => previewNode, () => {}, () => {}, () => 580);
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

const countStart = source.indexOf("function sikbPreviewCountText(");
const countEnd = source.indexOf("function updateSikbPreviewSentinel(", countStart);
assert.ok(countStart >= 0 && countEnd > countStart);
const updateCount = new Function("js", "sikbPreviewContentNodeOf",
    source.slice(countStart, countEnd) + "\nreturn updateSikbPreviewCount;")(
    { sf(format, ...values) {
        let index = 0;
        return format.replace(/%d/g, () => String(values[index++]));
    } }, () => null);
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
countState.matches = new Array(8);
countState.rendered = 3;
updateCount(countPreview);
assert.strictEqual(headerContent, "8/14 profielen <span class='sikb-filter-loaded'>(3)</span>",
    "bij filtering blijven treffers, totaal en geladen kaarten afzonderlijk zichtbaar");

console.log("SIKB profile batch timing and layout tests passed");
