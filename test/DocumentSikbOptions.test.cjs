"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = fs.readFileSync("src/vcl-comps/Tabs$/Document.sikb.js", "utf8");
const css = fs.readFileSync("src/vcl-comps/Tabs$/Document.sikb.css.js", "utf8");
const start = source.indexOf("function sikbTestingList(root)");
const end = source.indexOf("function syncSikbTechnicalOptions(", start);
assert(start >= 0 && end > start);
const { sync, choose, shortcut } = new Function(source.slice(start, end) +
    "; return { sync: syncSikbOptionsMenu, choose: setSikbTestingRowHeight, " +
    "shortcut: sikbTestingRowHeightShortcut }; ")();
function vars() {
    const values = {};
    return function(key, value) {
        key = Array.isArray(key) ? key[0] : key;
        if(arguments.length > 1) values[key] = value;
        return values[key];
    };
}
function control(classes = "") {
    return { classes, visible: false, selected: false,
        hasClass(name) { return this.classes.split(" ").includes(name); },
        setVisible(value) { this.visible = value; }, setSelected(value) { this.selected = value; } };
}
const profile = control("sikb-profile-only");
const unrelated = Array.from({ length: 5 }, () => control("sikb-profile-only sikb-unrelated-only"));
const follow = control();
const urn = control();
const row = control();
const heights = [1, 2, 3].map(() => control());
const options = { "#toggle-document-follow-source-option": follow,
    "#sikb-short-urn-codes": urn, "#document-row-height-options": row };
heights.forEach((button, index) => { options["#document-row-height-" + (index + 1)] = button; });
const popup = { getControls: () => [profile].concat(unrelated), ud: key => options[key] };
const listVars = vars(), containerVars = vars(), rootVars = vars();
const styles = {};
const list = { height: 69, vars: listVars, getRowHeight() { return this.height; },
    setRowHeight(value) { this.height = value; }, syncClass(name, value) { this[name] = value; },
    isShowing: () => true,
    getNode() { return { style: { setProperty(name, value) { styles[name] = value; } } }; } };
let activeList = list;
const filterNode = { inside: true, closest: () => true };
const container = { vars: containerVars, qs: key => key === "#list" ? activeList :
    key === "#q" ? { getNode: () => filterNode } : null };
const view = { vars: vars() };
view.vars("sikb.testing.container", container);
const tabs = { data: {}, profiles: {}, testing: {}, validation: {} };
let selected = tabs.profiles;
tabs.testing.isSelected = () => selected === tabs.testing;
const controls = { "#popup-document-options": popup,
    "#tabs-sections": { getSelectedControl: () => selected },
    "#tab-data": tabs.data, "#tab-preview": tabs.profiles,
    "#tab-sikb-testing": tabs.testing, "#sikb-testing-view": view };
rootVars("parser-document-result", { type: "sikb/14.9.0" });
rootVars("document.sourceIdentity.followEditor", true);
const body = {};
const rootNode = { ownerDocument: { body }, contains: target => target.inside === true };
let showingViewers;
const root = { qs: key => controls[key], vars: rootVars,
    getNode: () => rootNode, app: () => ({ qsa: () => showingViewers || [root] }),
    isShowing: () => true, isEnabled: () => true, isVisible: () => true };
sync(root);
assert.equal(profile.visible, true);
assert.equal(follow.visible, true);
assert.equal(urn.visible, false);
assert(unrelated.every(control => control.visible));
const followStart = source.indexOf('[("#toggle-document-follow-source"), {');
const followEnd = source.indexOf('[("#set-document-row-height"), {', followStart);
assert(followStart >= 0 && followEnd > followStart);
const followAction = new Function("sikbLocale", "syncSikbOptionsMenu", "return " +
    source.slice(followStart, followEnd).trim().replace(/,$/, "") + ";")(key => key, sync)[1];
assert.equal(followAction.content, "-follow-editor.label", "the first choice uses its plain localised label");
const followController = { up: () => root, inherited() {
    const enabled = !rootVars(["document.sourceIdentity.followEditor"]);
    rootVars("document.sourceIdentity.followEditor", enabled);
    return enabled;
} };
assert.equal(followAction.on.call(followController), false);
assert(unrelated.every(control => !control.visible), "turning follow off hides the heading, choices and separator immediately");
assert.equal(profile.visible, true, "horizontal and vertical profile settings stay available");
sync(root);
assert(unrelated.every(control => !control.visible), "reopening the menu keeps the section hidden");
assert.equal(followAction.on.call(followController), true);
assert(unrelated.every(control => control.visible), "turning follow on restores the complete section immediately");
selected = tabs.data;
sync(root);
assert.equal(profile.visible, false);
assert.equal(follow.visible, false);
assert.equal(urn.visible, true);
assert(unrelated.every(control => !control.visible), "the section is unavailable outside the profile view");
selected = tabs.testing;
sync(root);
assert.equal(profile.visible, false);
assert.equal(row.visible, true);
assert.deepEqual(heights.map(button => button.selected), [false, false, true]);
choose(root, 2);
assert.equal(list.height, 46);
assert.equal(container.vars(["sikb.testing.rowHeight"]), 46);
assert.equal(view.vars(["sikb.testing.rowHeight"]), 46);
assert.equal(root.vars(["sikb.testing.rowHeight"]), 46);
assert.equal(styles["--document-data-row-height"], "46px");
assert.deepEqual(heights.map(button => button.selected), [false, true, false]);
assert.match(source, /sikb-testing-view[\s\S]*document-data-multiline \.\{ListRow\} > \.ListCell/,
    "Toetsing wraps cell content when a taller row is chosen");
selected = tabs.validation;
row.setVisible(false);
sync(root);
assert.equal(profile.visible, false);
assert.equal(urn.visible, false);
assert.equal(row.visible, false);
class KeyboardEvent {
    constructor(code, target = body) {
        this.code = code;
        this.target = target;
        this.defaultPrevented = false;
    }
    preventDefault() { this.defaultPrevented = true; }
}
const actionStart = source.indexOf('[("#set-document-row-height"), {');
const actionEnd = source.indexOf('\n\t}],', actionStart);
assert(actionStart > 0 && actionEnd > actionStart);
const actionConfig = new Function("sikbTestingList", "sikbTestingRowHeightShortcut",
    "setSikbTestingRowHeight", "KeyboardEvent", "return " +
    source.slice(actionStart, actionEnd + 4) + ";"
)((targetRoot) => container.qs("#list"), shortcut, choose, KeyboardEvent)[1];
const action = { _owner: root, up: () => root, isEnabled: () => true,
    inherited: () => "data action" };
selected = tabs.testing;
assert.equal(actionConfig.override.isHotkeyEnabled.call(action), true);
for(const [key, height] of [["Digit1", 23], ["Digit2", 46], ["Digit3", 69]]) {
    const evt = new KeyboardEvent(key);
    actionConfig.on.call(action, evt);
    assert.equal(evt.defaultPrevented, true);
    assert.equal(activeList.height, height);
    assert.equal(root.vars(["sikb.testing.rowHeight"]), height);
    assert.deepEqual(heights.map(button => button.selected),
        [1, 2, 3].map(lines => lines * 23 === height));
}
assert.equal(activeList["document-data-multiline"], true);
actionConfig.on.call(action, new KeyboardEvent("Digit1"));
assert.equal(activeList.height, 23, "returning to one line restores the compact row");
assert.equal(activeList["document-data-multiline"], false);
const firstList = activeList;
const secondStyles = {};
activeList = { ...list, height: 23, vars: vars(),
    getNode() { return { style: { setProperty(name, value) { secondStyles[name] = value; } } }; } };
const filterEvent = new KeyboardEvent("Digit2", filterNode);
actionConfig.on.call(action, filterEvent);
assert.equal(activeList.height, 46, "the active Analyseresultaten list receives the shortcut");
assert.equal(firstList.height, 23, "the hidden Analysemonsters list is not changed");
assert.equal(secondStyles["--document-data-row-height"], "46px");
const outside = new KeyboardEvent("Digit3", { inside: false, closest: () => false });
actionConfig.on.call(action, outside);
assert.equal(outside.defaultPrevented, false);
assert.equal(activeList.height, 46);
const editable = new KeyboardEvent("Digit1", { inside: true, closest: () => true });
actionConfig.on.call(action, editable);
assert.equal(editable.defaultPrevented, false);
assert.equal(activeList.height, 46);
showingViewers = [root, { isShowing: () => true }];
const anotherDocument = new KeyboardEvent("Digit3");
actionConfig.on.call(action, anotherDocument);
assert.equal(anotherDocument.defaultPrevented, false);
assert.equal(activeList.height, 46);
showingViewers = null;
activeList.isShowing = () => false;
assert.equal(actionConfig.override.isHotkeyEnabled.call(action), false,
    "the shortcut is disabled when the active table is hidden");
activeList.isShowing = () => true;
selected = tabs.data;
assert.equal(actionConfig.override.isHotkeyEnabled.call(action), "data action",
    "Data keeps the inherited keyboard route");
assert.equal(actionConfig.on.call(action, { lines: 1 }), "data action",
    "Data keeps the inherited menu action");
selected = tabs.validation;
action.inherited = () => false;
assert.equal(actionConfig.override.isHotkeyEnabled.call(action), false);
rootVars("parser-document-result", { type: "sikb/validatieresultaat/1.0" });
selected = tabs.profiles;
sync(root);
assert.equal(profile.visible, false);
assert.equal(urn.visible, false);
assert.match(css, /ListCell \.toetsoordeel, \.sikb-botova-data \.ListCell \.toetswaarde[^\n]*line-height:1\.2;vertical-align:top/);
assert.match(css, /ListCell \.toetsoordeel[^\n]*display:inline;/);
assert.match(css, /sikb-botova-judgment-value[^\n]*display:inline;overflow-wrap:anywhere/);
assert.doesNotMatch(css, /sikb-botova-judgment-value[^\n]*max-height:/,
    "long judgment text is not clipped by a badge height cap");
const versionStart = source.indexOf("function sikbBknTemplateVersion(variant)");
const versionEnd = source.indexOf("function exportSikbBknTemplateExcel(", versionStart);
const version = new Function(source.slice(versionStart, versionEnd) +
    "; return sikbBknTemplateVersion;")();
assert.deepEqual([undefined, "boskalis", "v202612"].map(version),
    ["v202606", "v202610", "v202612"]);
assert.match(source, /sikbExportBaseName\(action\) \+ "-BKN_template-" \+ sikbBknTemplateVersion\(variant\) \+ "\.xlsx"/);
console.log("SIKB options per tab, Toetsing row height, judgment width and BKN version names passed");
