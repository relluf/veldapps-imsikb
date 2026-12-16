"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync("src/vcl-comps/Tabs$/Document.sikb.js", "utf8");
function section(start, end) {
    const a = source.indexOf(start), b = source.indexOf(end, a);
    assert(a >= 0 && b > a, start);
    return source.slice(a, b);
}
const helperSource = section("function syncSikbTechnicalOptions(", "function syncSikbProfileLayoutOptions(");
const sync = new Function(helperSource + "; return syncSikbTechnicalOptions;")();
const menuSource = section('[("#document-options-menu"), {', '[("#toggle-document-follow-source-option")');
const methods = menuSource.slice(menuSource.indexOf("onMouseDown(evt)"), menuSource.lastIndexOf("\n\t}]")).trim();
const handlers = new Function("syncSikbTechnicalOptions", "return ({" + methods + "});")(sync);
const popupSource = section('[("#popup-document-options"), {', '["vcl/ui/Button", ("sikb-dim-unrelated-profiles")');
const onPopup = popupSource.slice(popupSource.indexOf("onPopup()"), popupSource.lastIndexOf("\n\t\t}" ) + 4);
const syncUrn = new Function(section("function syncSikbShortUrnOption(", "function syncSikbTechnicalOptions(") +
    ";return syncSikbShortUrnOption;")();
const popupHandler = new Function("syncSikbTechnicalOptions", "syncSikbProfileLayoutOptions", "syncSikbShortUrnOption",
    "return ({" + onPopup + "}).onPopup;")(sync, () => {}, syncUrn);

const state = { consoleShown: true, settingsOpen: false };
const items = [];
function item(name, action) {
    const value = { name, action, visible: true, setVisible(flag) { this.visible = flag; },
        setIndex(index) { items.splice(items.indexOf(this), 1); items.splice(index, 0, this); } };
    items.push(value);
    return value;
}
const consoleButton = item("console", () => { state.consoleShown = !state.consoleShown; });
const settingsButton = item("settings", () => { state.settingsOpen = true; });
item("follow"); item("horizontal"); item("vertical");
const separator = item("separator");
const lookup = { "#toggle-document-console-option": consoleButton,
    "#button-ace-settings": settingsButton, "#sikb-technical-options-separator": separator };
let showUrns, selected, urnClass;
const root = {
    vars(key, value) {
        assert.equal(Array.isArray(key) ? key[0] : key, "sikb.botova.showShortUrnCodes");
        if(arguments.length === 2) showUrns = value;
        return showUrns;
    },
    syncClass(name, enabled) { assert.equal(name, "sikb-show-short-urn-codes"); urnClass = enabled; },
    qs(selector) { assert.equal(selector, "#sikb-short-urn-codes"); return { setSelected(value) { selected = value; } }; }
};
const popup = { ud: selector => lookup[selector] || (selector === "#document-options-menu" ? opener : null),
    getControls: () => items, up: () => root };
const opener = { ...handlers, _pressed: true, ud: () => popup };
function open(altKey, keyboard = false) {
    (keyboard ? opener.onKeyDown : opener.onMouseDown).call(opener, { altKey });
    popupHandler.call(popup);
    opener.onTap({ altKey });
}
open(false);
assert.equal(selected, false);
assert.equal(urnClass, false, "abbreviated URNs start hidden");
assert.match(source, /botova: \{ showShortUrnCodes: false \}/);
const menu = new Function("sikbLocale", "SIKB_PROFILE_LAYOUT_COUNTS",
    "return " + section('[("#popup-document-options"), {', '[("#popup-document-actions"),').trim().replace(/,$/, "") + ";")(
    key => key, [1, 2, 3, 4, 5]);
const options = menu[2];
const urnIndex = options.findIndex(item => item[1] === "sikb-short-urn-codes");
const urnOption = options[urnIndex][2];
assert.equal(options[urnIndex - 1][1].classes, "seperator");
assert.equal(options[urnIndex - 2][1], "sikb-profile-layout-vertical-5");
assert.equal(options[urnIndex + 1][1], "sikb-technical-options-separator");
assert.equal(urnOption.classes, options[0][2].classes);
assert.match(source, /"-short-urn-codes.label": "Afgekorte urn codes weergeven"/);
const urnTap = new Function("syncSikbShortUrnOption", "return ({" + urnOption.onTap.toString() + "}).onTap;")(syncUrn);
urnTap.call({ up: () => root });
assert.equal(selected, true);
assert.equal(urnClass, true);
open(false);
assert.equal(selected, true, "reopening the menu retains the current choice");
urnTap.call({ up: () => root });
assert.equal(selected, false);
assert.equal(urnClass, false);
assert.deepEqual(items.slice(-3).map(value => value.name), ["separator", "console", "settings"]);
assert.deepEqual([separator.visible, consoleButton.visible, settingsButton.visible], [false, false, false]);
open(true);
assert.deepEqual([separator.visible, consoleButton.visible, settingsButton.visible], [true, true, true]);
open(false);
assert.deepEqual([separator.visible, consoleButton.visible, settingsButton.visible], [false, false, false],
    "the previous Alt opening does not leak into the next opening");
open(true, true);
assert.equal(consoleButton.visible, true, "keyboard Alt/Option is respected");
assert.deepEqual(state, { consoleShown: true, settingsOpen: false },
    "showing or hiding menu items does not execute either action");
consoleButton.action(); settingsButton.action();
assert.deepEqual(state, { consoleShown: false, settingsOpen: true }, "the original actions remain usable");
assert.match(source, /"-source-settings.label": "Broncode instellingen"/);
assert.match(source, /\[\("#show-ace-settings"\), \{ content: sikbLocale\("-source-settings.label"\) \}\]/);
const generic = fs.readFileSync(path.resolve(__dirname, "../../../veldoffice.nl/veldoffice-vcl-comps/src/vcl-comps/Tabs$/Document.js"), "utf8");
assert.match(generic, /"toggle-document-console-option"\), \{ action: "toggle-document-console" \}/);
assert.match(generic, /"button-ace-settings"\), \{ action: "show-ace-settings" \}/);
assert.match(generic, /execCommand\("showSettingsMenu"/,
    "the inherited Ace settings command remains bound to its menu item");
console.log("SIKB technical options: normal and Alt openings, ordering and actions passed");
