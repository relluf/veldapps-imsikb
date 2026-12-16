"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const source = fs.readFileSync(path.resolve(__dirname,
    "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const start = source.indexOf("function setSikbPreviewFiltersVisible(component, visible)");
const end = source.indexOf("function sikbProfileLayoutOf(preview)", start);
assert(start >= 0 && end > start);

class Node {
    constructor(owner) { this.owner = owner; }
    set(properties) { Object.assign(this, properties); }
    destroy() { this.destroyed = true; }
}

const helpers = new Function("Node", "scheduleSikbLargeFilterSuggestions",
    source.slice(start, end) + "\nreturn { setVisible: setSikbPreviewFiltersVisible, move: toggleSikbPreviewFilterLocation };"
)(Node, () => {});

const stored = {};
const tree = {};
const importNode = {
    getParent: () => tree,
    getTree: () => tree,
    getIndex: () => 2
};
const popup = {
    visible: true,
    isVisible() { return this.visible; },
    close() { this.visible = false; },
    popup(position, button, onClose) {
        this.visible = true;
        this.position = position;
        this.button = button;
        this.onClose = onClose;
    }
};
const panel = {
    visible: true,
    parent: popup,
    values: { name: "A01 A05", depth: 120 },
    expandedGroups: ["Boringen", "Lagen"],
    isVisible() { return this.visible; },
    setVisible(value) { this.visible = value; },
    setParent(value) { this.parent = value; },
    addClass(name) { this.className = name; },
    removeClass() { this.className = ""; }
};
const action = { setState(value) { this.state = value; } };
const preview = { up: () => root, vars: key => stored[key] };
const root = {
    qs(selector) {
        return {
            "#popup-sikb-preview-filters": popup,
            "#sikb_preview_filter_panel": panel,
            "#toggle-sikb-preview-filters": action,
            "#preview": preview
        }[selector];
    },
    vars(key, value) {
        const name = Array.isArray(key) ? key[0] : key;
        if(arguments.length === 2) stored[name] = value;
        return stored[name];
    }
};
const button = {
    _origin: "bottom-left",
    up: () => root,
    app: () => ({ qs: selector => selector === "#node_import" ? importNode : null }),
    setPressed(value) { this.pressed = value; }
};

assert.equal(helpers.move(button), true);
const sidebar = stored["sikb.preview.filterSidebarNode"];
assert(sidebar instanceof Node);
assert.equal(sidebar.parent, tree, "filters use a direct root node in the navigation tree");
assert.equal(sidebar.index, importNode.getIndex() + 1, "filters follow Import/export directly");
assert.equal(sidebar.expandable, true);
assert.equal(sidebar.expanded, true);
assert.match(sidebar.classes, /root-invisible/, "the wrapper adds no visible title or indentation");
assert.equal(panel.parent, sidebar, "the existing control tree is moved, not rebuilt");
assert.equal(panel.isVisible(), true);
assert.equal(action.state, true);
assert.equal(popup.isVisible(), false);

helpers.setVisible(button, false);
assert.equal(panel.isVisible(), false, "a regular sidebar toggle changes only visibility");
assert.equal(stored["sikb.preview.filterSidebarNode"], sidebar);
assert.equal(helpers.move(button), true);
assert.equal(panel.parent, popup);
assert.equal(popup.isVisible(), false, "moving a hidden panel back leaves it hidden");
assert.equal(action.state, false);
assert.equal(sidebar.destroyed, true);
assert.equal(stored["sikb.preview.filterSidebarNode"], null);

assert.equal(helpers.move(button), true);
assert.equal(panel.isVisible(), false, "moving a hidden popup to the sidebar keeps it hidden");
helpers.setVisible(button, true);
assert.equal(panel.isVisible(), true);
assert.equal(helpers.move(button), true);
assert.equal(popup.isVisible(), true, "moving a visible sidebar panel back opens the popup");
assert.equal(action.state, true);
assert.equal(button.pressed, true);
assert.deepEqual(panel.values, { name: "A01 A05", depth: 120 });
assert.deepEqual(panel.expandedGroups, ["Boringen", "Lagen"]);

const buttonStart = source.indexOf('["vcl/ui/PopupButton", ("toggle-sikb-preview-filters-button")');
const clickStart = source.indexOf("onClick(evt) {", buttonStart);
const clickEnd = source.indexOf("// onLoad()", clickStart);
assert(buttonStart >= 0 && clickStart > buttonStart && clickEnd > clickStart);
const onClick = new Function("isAltEvent", "toggleSikbPreviewFilterLocation",
    "setSikbPreviewFiltersVisible", "scheduleSikbLargeFilterSuggestions",
    "return ({" + source.slice(clickStart, clickEnd) + "}).onClick;"
)(evt => !!evt.altKey, helpers.move, helpers.setVisible, () => {});
const event = altKey => ({
    altKey,
    preventDefault() { this.prevented = true; },
    stopPropagation() { this.stopped = true; }
});
button.ud = selector => ({
    "#sikb_preview_filter_panel": panel,
    "#preview": preview
})[selector];
const ordinaryPopupClick = event(false);
assert.equal(onClick.call(button, ordinaryPopupClick), undefined,
    "a regular click in popup mode falls through to PopupButton");
assert.equal(ordinaryPopupClick.prevented, undefined);
const altClick = event(true);
assert.equal(onClick.call(button, altClick), false,
    "Alt-click handles only the placement change");
assert.equal(altClick.prevented, true);
assert.equal(panel.isVisible(), true, "Alt-click preserves current visibility");
const ordinarySidebarClick = event(false);
assert.equal(onClick.call(button, ordinarySidebarClick), false,
    "a regular sidebar click bypasses PopupButton's popup toggle");
assert.equal(panel.isVisible(), false);
assert.equal(stored["sikb.preview.filterSidebarNode"], panel.parent,
    "a regular click does not change placement");

const setupStart = source.indexOf("function setupSikbPreviewVclFilters(action, preview, profiles, stats, context, progressive)");
const setupEnd = source.indexOf("function clearSikbPreviewVclFilters(preview)", setupStart);
assert(setupStart >= 0 && setupEnd > setupStart);
const setup = new Function("SIKB_VCL_VALUE_SELECT_FILTERS", "updateSikbFilterValueSelects",
    "updateSikbFilterValueSelectsAll", "updateSikbPreviewFilterStateFromVcl", "js",
    source.slice(setupStart, setupEnd) + "\nreturn setupSikbPreviewVclFilters;"
)([], () => {}, () => {}, () => {}, { sf: () => "" });
const html = { setVisible(value) { this.visible = value; } };
const stats = { setContent(value) { this.content = value; } };
const renderAction = {
    up: () => root,
    ud(selector) {
        return {
            "#sikb_preview_html": html,
            "#sikb_preview_filter_panel": panel,
            "#sikb_filter_stats": stats
        }[selector];
    }
};
stored["sikb.preview.filterSidebarNode"] = panel.parent;
panel.setVisible(false);
setup(renderAction, preview, [], [], {}, true);
assert.equal(panel.isVisible(), false, "preview rendering does not reveal a hidden sidebar panel");
stored["sikb.preview.filterSidebarNode"] = null;
setup(renderAction, preview, [], [], {}, true);
assert.equal(panel.isVisible(), true, "popup controls remain available during preview rendering");
stored["sikb.preview.subtab"] = "testing";
setup(renderAction, preview, [], [], {}, true);
assert.equal(html.visible, true, "old testing state cannot hide the profile view");
delete stored["sikb.preview.subtab"];

// A first render may be requested with the document root itself, whose up() excludes self.
const rootAction = { up: () => null, ud: renderAction.ud };
setup(rootAction, preview, [], [], {}, true);
assert.equal(panel.isVisible(), true, "root-origin rendering uses the preview's own document");
stored["sikb.preview.filterSidebarNode"] = panel.parent;
panel.setVisible(false);
setup(rootAction, preview, [], [], {}, true);
assert.equal(panel.isVisible(), false, "root-origin rendering preserves hidden sidebar placement");

console.log("DocumentSikbFilterPlacement: ok");
