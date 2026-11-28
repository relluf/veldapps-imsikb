"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const source = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.log.js"), "utf8");
const facet = vm.runInNewContext(source, {
	document: {
		createElement(tag) { return { tagName: tag }; }
	}
});
assert.strictEqual(facet[0][0], "./Tabs<Document.xml>");

const state = {};
const columns = [];
function makeColumn(attribute) {
	const column = {
		_rule: { style: { width: "130px" } },
		getAttribute() { return attribute; },
		getIndex() { return columns.indexOf(this); },
		setIndex(index) {
			columns.splice(columns.indexOf(this), 1);
			columns.splice(index, 0, this);
		}
	};
	columns.push(column);
	return column;
}
makeColumn("CalculationRule");
const logTypeColumn = makeColumn("LogType");
let originalInitializations = 0;
state["autoColumns.onColumnInit"] = () => { originalInitializations++; };
const list = {
	getFrozenColumnWidth(column) { return column.getWidth(); },
	override(name, implementation) {
		assert.strictEqual(name, "getFrozenColumnWidth");
		this[name] = implementation;
	},
	vars(name, value) {
		if(Array.isArray(name)) return state[name[0]];
		state[name] = value;
	},
	chain(name, render) {
		assert.strictEqual(name, "onColumnRenderCell");
		this.render = render;
	},
	getColumns() { return columns; },
	setFrozenColumns(value) {
		this.frozenColumns = value;
		this.frozenWidth = this.getFrozenColumnWidth(columns[0]);
	},
	render_() { this.refreshed = true; },
	inherited() { return "ordinary cell"; }
};
const containerState = {};
let inserted;
const container = {
	vars(name, value) {
		if(Array.isArray(name)) return containerState[name[0]];
		containerState[name] = value;
	},
	qsa() { return [list]; },
	override(name, implementation) {
		assert.strictEqual(name, "insertComponent");
		inserted = implementation;
	},
	inherited(args) { args[0]._owner = this; return "inserted"; }
};
list.getOwner = () => container;
const alphaview = { qs() { return list; } };
facet[1].vars.document.activateParsed({ qs() { return alphaview; } });
assert.strictEqual(typeof list.render, "function");
assert.strictEqual(columns[0], logTypeColumn, "LogType must be the first column");
assert.strictEqual(list.frozenColumns, 1);
assert.strictEqual(list.frozenWidth, 130, "automatic columns without getWidth must not crash");
assert.strictEqual(list.getFrozenColumnWidth({
	_node: { getBoundingClientRect() { return { width: 215 }; } }
}), 215, "rendered columns use their measured width");
const rebuiltLogType = makeColumn("LogType");
state["autoColumns.onColumnInit"].call(list, rebuiltLogType);
assert.strictEqual(columns[0], rebuiltLogType, "LogType must remain first after columns are rebuilt");
assert.strictEqual(originalInitializations, 1, "existing column initialization must still run");

function render(label, attribute) {
	const cell = {
		appendChild(child) { this.child = child; }
	};
	const column = {
		getAttribute() { return attribute || "LogType"; },
		autoWidth() {}
	};
	const result = list.render.call(list, cell, label, column);
	return { cell, result };
}

for(const [value, color] of [["ATTENTION", "attention"], ["ERROR", "error"],
	["SUCCESS", "success"], ["OTHER", "other"]]) {
	const { cell, result } = render(value);
	assert.strictEqual(result, false);
	assert.strictEqual(cell.child.className, "sikb-log-type-pill " + color);
	assert.strictEqual(cell.child.textContent, value);
}
const html = render("<img src=x>");
assert.strictEqual(html.cell.child.textContent, "<img src=x>", "unknown values must remain text");
assert.strictEqual(render("ERROR", "Title").result, "ordinary cell");
facet[1].vars.document.activateParsed({ qs() { return alphaview; } });
assert.strictEqual(state["sikb.log.enhanced"], true);

// A drilled-down List does not inherit the first List's vars or render handler.
const freshState = {};
const fresh = Object.assign({}, list, {
	vars(name, value) {
		if(Array.isArray(name)) return freshState[name[0]];
		freshState[name] = value;
	}
});
delete fresh.render;
assert.strictEqual(inserted.call(container, fresh), "inserted");
Promise.resolve().then(() => {
	assert.strictEqual(typeof fresh.render, "function", "navigation Lists receive the same renderer");
	assert.strictEqual(freshState["sikb.log.enhanced"], true);
	const cell = { appendChild(child) { this.child = child; } };
	fresh.render.call(fresh, cell, "SUCCESS", { getAttribute: () => "LogType", autoWidth() {} });
	assert.strictEqual(cell.child.className, "sikb-log-type-pill success");
	console.log("SIKB log status pill and navigation tests passed");
}).catch(error => { console.error(error); process.exitCode = 1; });
