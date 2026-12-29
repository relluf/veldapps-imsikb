"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const source = fs.readFileSync(path.join(__dirname,
	"../src/vcl-comps/Tabs$/Document.sikb.validation-csv.js"), "utf8");
const functions = source.slice(0, source.indexOf("\n[["));
const animationFrames = [];
const api = new Function("window", functions + "\nreturn { sourceNodeFor, validationTone, " +
	"renderValidationType, renderValidationLink, validationMessageHtml, " +
	"openValidationSource, openValidationLink, enhanceValidationCsvData }; ")({
	setTimeout(callback) { callback(); },
	requestAnimationFrame(callback) { animationFrames.push(callback); }
});

const node = name => ({
	vars(path) { return path[0] === "resource" ? { name } : this.control; },
	apply() { return this.control; },
	scope() { return {}; }
});
const csv = node("rapport.csv");
const xml = node("rapport.xml");
const other = node("ander.xml");
const zip = { _controls: [csv, xml, other], setExpanded(value) { this.expanded = value; } };
csv._parent = xml._parent = other._parent = zip;
let embeddedSource;
const root = { up() { return csv; }, vars(key) {
    return key[0] === "document.validationSource" ? embeddedSource : undefined;
} };
assert.strictEqual(api.sourceNodeFor(root), xml, "an exact XML sibling wins over another XML resource");
embeddedSource = { node: other };
assert.strictEqual(api.sourceNodeFor(root), other, "an embedded validation tab uses its own source context");
embeddedSource = null;
other.vars = path => path[0] === "resource" ? { name: "tweede.xml" } : null;
csv.vars = path => path[0] === "resource" ? { name: "onbekend.csv" } : null;
assert.strictEqual(api.sourceNodeFor(root), null, "ambiguous XML siblings must not be linked");
zip._controls.pop();
assert.strictEqual(api.sourceNodeFor(root), xml, "the single XML sibling is the source context");
xml.control = { getForm() { return xml.form; } };
xml.form = { vars() { return { capabilities: { sikb: false } }; } };
assert.strictEqual(api.sourceNodeFor(root), null, "a parsed non-SIKB XML sibling is not a source");

csv.vars = path => path[0] === "resource" ? { name: "rapport.csv" } : null;
xml.form = null;
assert.strictEqual(api.validationTone("Error"), "error");
assert.strictEqual(api.validationTone("Warning"), "warning");
assert.strictEqual(api.validationTone("Info"), "info");
assert.strictEqual(api.validationTone("unknown"), "other");

const elements = [];
const document = {
	createElement(tag) {
		const element = { tag, dataset: {}, className: "", textContent: "" };
		elements.push(element);
		return element;
	},
	createTextNode(text) { return { textContent: text }; }
};
const cell = { ownerDocument: document, children: [], appendChild(element) { this.children.push(element); } };
const column = { autoWidth(value) { this.measured = value; } };
api.renderValidationType(cell, "Warning", column);
assert.strictEqual(cell.children[0].className, "sikb-validation-csv-type warning");
assert.strictEqual(column.measured, "Warning  ");
cell.children = [];
const guid = "b7738f4f-449f-e411-19f4-534fb6574c47";
api.renderValidationLink(cell, "Bij Laag _" + guid + " ontbreekt grondsoort", "guid");
assert.strictEqual(cell.children[1].dataset.search, guid);
assert.strictEqual(cell.children[1].dataset.message,
	"Bij Laag _" + guid + " ontbreekt grondsoort");
assert.strictEqual(cell.children[1].textContent, "_" + guid);
assert.strictEqual(cell.title, "Bij Laag _" + guid + " ontbreekt grondsoort");
cell.children = [];
api.renderValidationLink(cell, "Ongeldig <value> (regel 1, positie 27398154)", "message");
const positionLink = cell.children.find(child => child.tag === "a");
assert.strictEqual(positionLink.textContent, "regel 1, positie 27398154");
assert.deepStrictEqual(positionLink.dataset, { search: "", line: "1", column: "27398154",
	message: "Ongeldig <value> (regel 1, positie 27398154)" });
assert.strictEqual(cell.children.map(child => child.textContent).join(""), "Ongeldig <value> (regel 1, positie 27398154)",
	"de volledige melding en haakjes blijven behouden als tekst; alleen de positie wordt klikbaar");
assert.match(api.validationMessageHtml("Fout <value> (Line: 2, Column: 71)"),
	/Fout &lt;value&gt; \(<a[^>]*data-line='2' data-column='71'[^>]*>Line: 2, Column: 71<\/a>\)/,
	"ook de toast houdt de positie klikbaar en ontsnapt de overige melding");
cell.children = [];
api.renderValidationLink(cell, "immetingen:Analysis", "group");
assert.strictEqual(cell.children[1].dataset.group, "immetingen:Analysis",
	"the group link retains the entity name for Data tab navigation");
const secondGuid = "39683569-ace9-f631-b581-40db30cc4fb5";
const toastHtml = api.validationMessageHtml("Fout <" + guid + "> en _" + secondGuid);
assert.match(toastHtml, /Fout &lt;<a class='sikb-validation-csv-source-link'[^>]*data-search='b7738f4f-449f-e411-19f4-534fb6574c47'/,
	"the toast keeps the first GUID clickable and escapes surrounding text");
assert.match(toastHtml, /data-search='39683569-ace9-f631-b581-40db30cc4fb5'[^>]*>_39683569-ace9-f631-b581-40db30cc4fb5<\/a>/,
	"each GUID in the toast keeps its own source target");

let opened;
let selected;
const toasts = [];
root.app = () => ({ toast(options) {
	const node = { style: {} };
	const toast = {
		options, node,
		element: {
			getNode() { return node; },
			on(name, handler) { toast.click = handler; }
		},
		close() { this.closed = true; }
	};
	toasts.push(toast);
	return toast;
} });
xml.form = { vars(name) {
	return name[0] === "parser-document-result" ? { capabilities: { sikb: true } } :
		(context, line, column, search) => { opened = { context, line, column, search }; return true; };
} };
xml.control.forceLoad = () => {};
xml.getTree = () => ({ setSelection(value) { selected = value; } });
xml.makeVisible = () => {};
assert(api.openValidationSource(root, guid));
assert.deepStrictEqual(selected, [xml], "the validated XML is selected in the tree");
assert.strictEqual(opened.search, guid, "the GUID is passed to existing SIKB navigation");
assert.strictEqual(opened.context.vars(["sikb.validation.sourceNode"]), xml);
assert(api.openValidationLink(root, {
	target: { classList: { contains(value) { return value === "sikb-validation-csv-source-link"; } },
		dataset: { search: guid, message: "Bij Laag <" + guid + "> & fout" } },
	preventDefault() {}
}));
assert.strictEqual(opened.search, guid);
assert.strictEqual(toasts.length, 1, "a message link creates a bookmark toast");
assert.strictEqual(toasts[0].options.timeout, false, "the message toast does not expire");
assert.strictEqual(toasts[0].node.style.maxWidth, "350px");
assert.match(toasts[0].options.content, /Bij Laag &lt;.*&gt; &amp; fout/,
	"the full message is escaped before it is inserted as toast HTML");
assert.match(toasts[0].options.content, /data-search='b7738f4f-449f-e411-19f4-534fb6574c47'/,
	"the message toast preserves the GUID as a source link");
opened = null;
let toastLinkPrevented = false;
toasts[0].click({
	target: { classList: { contains(value) { return value === "sikb-validation-csv-source-link"; } },
		dataset: { search: guid } },
	preventDefault() { toastLinkPrevented = true; }
});
assert.strictEqual(toastLinkPrevented, true);
assert.strictEqual(opened.search, guid, "the toast link repeats the original source navigation");
assert.strictEqual(toasts.length, 1, "using a bookmark does not duplicate it");
assert.strictEqual(toasts[0].closed, undefined, "using a bookmark leaves it available");
assert(api.openValidationLink(root, {
	target: { classList: { contains(value) { return value === "sikb-validation-csv-source-link"; } },
		dataset: { search: guid, message: "Tweede melding" } },
	preventDefault() {}
}));
assert.strictEqual(toasts.length, 2, "separate message links leave separate toasts stacked");
toasts[0].click({ target: { classList: { contains(value) {
	return value === "sikb-validation-toast-close";
} } } });
assert.strictEqual(toasts[0].closed, true, "the X removes its own toast");
assert.strictEqual(toasts[1].closed, undefined, "other message bookmarks remain open");
const dataSelection = [];
const analysisTab = {
	vars(name) { return name === "key" ? "Analysis" : null; },
	setSelected(value) { dataSelection.push(["Analysis", value]); }
};
xml.form.qs = selector => selector === "#tab-data" ?
	{ setSelected(value) { dataSelection.push(["Data", value]); } } :
	selector === "#alphaview" ? { qs(name) {
		return name === "#tabs" ? { _controls: [analysisTab] } : null;
	} } : null;
assert(api.openValidationLink(root, {
	target: { classList: { contains(value) { return value === "sikb-validation-csv-source-link"; } },
		dataset: { search: "", group: "immetingen:Analysis" } },
	preventDefault() {}
}));
assert.deepStrictEqual(dataSelection, [["Data", true], ["Analysis", true]],
	"a group link opens the source document's Data tab and matching entity tab");
assert(api.openValidationSource(root, null, "xml-bestand"));
assert.deepStrictEqual(dataSelection.slice(-1), [["Data", true]],
	"the document-wide group opens Data without guessing an entity tab");
assert.strictEqual(typeof xml.getForm, "undefined", "the source is a tree node, not the form control");
const parsedForm = xml.form;
let loads = 0;
xml.form = null;
xml.control.forceLoad = () => { loads++; xml.form = parsedForm; };
opened = null;
assert(api.openValidationSource(root, guid));
assert.strictEqual(loads, 1, "a lazy XML source must be loaded through its form control");
assert.strictEqual(opened.search, guid);
let groupTabChecks = 0;
const delayedForm = {
	vars(name) { return name[0] === "parser-document-result" ?
		{ capabilities: { sikb: true } } : null; },
	qs(selector) {
		if(selector === "#tab-data") return { setSelected(value) {
			dataSelection.push(["Data", value]);
		} };
		if(selector === "#alphaview") return { qs(name) {
			return name === "#tabs" ? { _controls: ++groupTabChecks > 1 ? [analysisTab] : [] } : null;
		} };
		return null;
	}
};
xml.form = null;
xml.control.forceLoad = () => { loads++; xml.form = delayedForm; };
dataSelection.length = 0;
assert(api.openValidationSource(root, null, "immetingen:Analysis"));
assert.strictEqual(loads, 2, "a group link also loads the XML form when needed");
assert.strictEqual(groupTabChecks, 2, "entity selection waits for the reflected Data tabs");
assert.deepStrictEqual(dataSelection.slice(-2), [["Data", true], ["Analysis", true]]);

const callbacks = {};
let rendered = 0;
let refreshed = 0;
const listVars = {};
const list = {
	vars(path, value) {
		if(arguments.length === 2) return listVars[path] = value;
		return listVars[path[0]];
	},
	chain(name, callback) { callbacks[name] = callback; },
	inherited() { return true; },
	_node: { clientWidth: 800 },
	_body: { rowHeightChanged() { refreshed++; } },
	render_() { rendered++; }
};
const alphaview = {
	qs() { return list; }
};
const layoutRoot = {
	vars() { return undefined; },
	up() { return null; },
	qs() { return alphaview; }
};
api.enhanceValidationCsvData(layoutRoot);
assert.strictEqual(rendered, 1, "the CSV facet renders its enhanced list directly");
assert(callbacks.onColumnRenderCell && callbacks.onClick && callbacks.onDblClick,
	"the data list receives the validation renderer and source navigation");
const messageColumn = { getAttribute() { return "Melding"; } };
callbacks.onColumnRenderCell.call(list, cell, "melding", messageColumn);
assert.strictEqual(refreshed, 0, "rows must not be rebuilt during cell rendering");
assert.strictEqual(animationFrames.length, 1, "the first message schedules a post-paint refresh");
callbacks.onColumnRenderCell.call(list, cell, "melding", messageColumn);
assert.strictEqual(animationFrames.length, 1, "subsequent message cells do not queue more refreshes");
animationFrames.shift()();
assert.strictEqual(refreshed, 0, "the first animation frame leaves the initial paint undisturbed");
animationFrames.shift()();
assert.strictEqual(refreshed, 1, "the second frame rebuilds the clipped cells once");
xml.form = parsedForm;
opened = null;
assert(api.openValidationLink(root, {
	target: { classList: { contains(value) { return value === "sikb-validation-csv-source-link"; } },
		dataset: { search: "", line: "1130340", column: "71", message: "Ongeldig (regel 1130340, positie 71)" } },
	preventDefault() {}
}));
assert.deepStrictEqual([opened.line, opened.column, opened.search], [1130340, 71, null],
	"de CSV-positielink geeft de oorspronkelijke regel en kolom aan de bestaande XML-bronnavigatie door");
const positionToast = toasts[toasts.length - 1];
const toastCount = toasts.length;
positionToast.click({ target: {
	classList: { contains(value) { return value === "sikb-validation-csv-source-link"; } },
	dataset: { search: "", line: "1130340", column: "71" }
}, preventDefault() {} });
assert.deepStrictEqual([opened.line, opened.column], [1130340, 71]);
assert.strictEqual(toasts.length, toastCount, "de toast herhaalt de positienavigatie zonder een extra toast");
layoutRoot.up = () => csv;
assert.strictEqual(callbacks.onColumnRenderCell.call(list, cell, "XSD", { getAttribute() { return "Groep"; } }), true,
	"de validatiecategorie XSD wordt geen verwijzing naar een niet-bestaande entiteittab");
cell.children = [];
assert.strictEqual(callbacks.onColumnRenderCell.call(list, cell, "Fout (regel 1, positie 27398154)", messageColumn), false);
assert.strictEqual(cell.children.find(child => child.tag === "a").dataset.column, "27398154",
	"de werkelijke Melding-kolomrenderer bouwt de positielink");

console.log("SIKB validation CSV facet tests passed");
