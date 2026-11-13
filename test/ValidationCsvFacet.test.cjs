"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const source = fs.readFileSync(path.join(__dirname,
	"../src/vcl-comps/Tabs$/Document.sikb.validation-csv.js"), "utf8");
const functions = source.slice(0, source.indexOf("\n[["));
const api = new Function("window", functions + "\nreturn { sourceNodeFor, validationTone, " +
	"renderValidationType, renderValidationLink, openValidationSource, openValidationLink, enhanceValidationCsvData }; ")({
	setTimeout(callback) { callback(); }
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
const root = { up() { return csv; } };
assert.strictEqual(api.sourceNodeFor(root), xml, "an exact XML sibling wins over another XML resource");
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
assert.strictEqual(cell.children[1].textContent, "_" + guid);
assert.strictEqual(cell.title, "Bij Laag _" + guid + " ontbreekt grondsoort");
cell.children = [];
api.renderValidationLink(cell, "immetingen:Analysis", "group");
assert.strictEqual(cell.children[1].dataset.group, "immetingen:Analysis",
	"the group link retains the entity name for Data tab navigation");

let opened;
let selected;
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
		dataset: { search: guid } },
	preventDefault() {}
}));
assert.strictEqual(opened.search, guid);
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
const list = {
	vars(path, value) { return arguments.length === 2 ? value : false; },
	chain(name, callback) { callbacks[name] = callback; },
	render_() { rendered++; }
};
const alphaview = {
	qs() { return list; }
};
const layoutRoot = {
	qs() { return alphaview; }
};
api.enhanceValidationCsvData(layoutRoot);
assert.strictEqual(rendered, 1, "the CSV facet renders its enhanced list directly");
assert(callbacks.onColumnRenderCell && callbacks.onClick && callbacks.onDblClick,
	"the data list receives the validation renderer and source navigation");
console.log("SIKB validation CSV facet tests passed");
