"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { performance } = require("perf_hooks");
const source = fs.readFileSync(path.resolve(__dirname,
	"../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const start = source.indexOf("function compareSikbAcePositions(left, right)");
const end = source.indexOf("function resolveSikbSourceIdentity", start);
const guidAtAce = new Function("SIKB_GUID_CURSOR_SCAN_MAX_CHARS_PER_DIRECTION",
	"SIKB_GUID_CURSOR_SCAN_MAX_LINES_PER_DIRECTION",
	"SIKB_GUID_CURSOR_LINE_MAX_CHARS_PER_DIRECTION", "performance",
	source.slice(start, end) + "; return sikbGuidAtAceSelection;")(
	64 * 1024, 64, 4 * 1024, performance);
const guid = "11111111-1111-1111-1111-111111111111";
const feature = "<imsikb0101:Analysis gml:id='_" + guid + "'><value>cursor</value></imsikb0101:Analysis>";

for(const megabytes of [30, 80, 150]) {
	const target = megabytes * 1024 * 1024;
	let text = "x".repeat(target - feature.length) + feature;
	text.charCodeAt(0);
	if(global.gc) global.gc();
	const before = process.memoryUsage().heapUsed;
	const cursor = { row: 0, column: text.indexOf("cursor") };
	const values = {};
	const ace = {
		getEditor() {
			return {
				session: { doc: {}, getLine() { return text; }, getLength() { return 1; } },
				getSelectionRange() { return { start: cursor }; },
				getCursorPosition() { return cursor; }
			};
		},
		vars(name, value) {
			if(arguments.length === 2) values[name] = value;
			return values[name];
		}
	};
	const started = performance.now();
	const resolved = guidAtAce(ace);
	const duration = performance.now() - started;
	const heapDelta = Math.max(0, process.memoryUsage().heapUsed - before);
	const metrics = values["sikb.guid-local-metrics"];
	assert.equal(resolved, guid, megabytes + " MB local cursor lookup should resolve the feature");
	assert.ok(metrics.maxBytes <= 8 * 1024, megabytes + " MB nearby GUID lookup should remain cursor-local");
	assert.ok(duration < 250, megabytes + " MB lookup should stay responsive (" + duration.toFixed(1) + " ms)");
	assert.ok(heapDelta < 16 * 1024 * 1024,
		megabytes + " MB lookup should not allocate a document-sized index (" +
		(heapDelta / 1024 / 1024).toFixed(1) + " MB)");
	console.log("SIKB local cursor benchmark: " + megabytes + " MB source / " +
		metrics.maxBytes + " scanned bytes / " + duration.toFixed(1) + " ms / " +
		(heapDelta / 1024 / 1024).toFixed(1) + " MB heap delta");
	text = null;
	if(global.gc) global.gc();
}
