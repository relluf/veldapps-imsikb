"use strict";

const assert = require("assert/strict");
const fs = require("fs");
const path = require("path");

const source = fs.readFileSync(path.join(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const start = source.indexOf("function enableSikbFollowEditorByDefault(");
const end = source.indexOf("function sikbSummaryLocalName(", start);
assert(start !== -1 && end > start);
const enableDefault = new Function(source.slice(start, end) +
	"return enableSikbFollowEditorByDefault;")();

function documentRoot(hooks) {
	const values = new Map();
	let defaults = 0;
	values.set("document.sourceIdentity.setFollow", (root, enabled, explicit) => {
		assert.equal(explicit, false, "a default must not record an explicit user choice");
		defaults++;
		root.vars("document.sourceIdentity.followEditor", enabled);
		return enabled;
	});
	if(hooks !== false) {
		values.set("document.resolveSourceIdentity", () => "guid");
		values.set("document.focusPreviewIdentity", () => true);
	}
	return {
		vars(name, value) {
			const key = Array.isArray(name) ? name[0] : name;
			if(arguments.length === 2) values.set(key, value);
			return values.get(key);
		},
		get defaults() { return defaults; }
	};
}

const ordinary = documentRoot();
assert.equal(enableDefault(ordinary, true, false, {}), true,
	"an ordinary SIKB document follows the editor on its first activation");
assert.equal(ordinary.vars(["document.sourceIdentity.followEditor"]), true);
assert.equal(enableDefault(ordinary, true, false, {}), false,
	"rerender and reactivation do not reapply the default");
assert.equal(ordinary.defaults, 1);
ordinary.vars("document.sourceIdentity.followEditor", false);
ordinary.vars("document.sourceIdentity.userSelected", true);
assert.equal(enableDefault(ordinary, true, false, {}), false,
	"an explicit user choice to turn following off survives reactivation");
assert.equal(ordinary.vars(["document.sourceIdentity.followEditor"]), false);
assert.equal(ordinary.defaults, 1);

const missingHooks = documentRoot(false);
assert.equal(enableDefault(missingHooks, true, false, {}), false,
	"missing source/preview hooks cannot enable following");
assert.equal(missingHooks.defaults, 0);
assert.equal(enableDefault(documentRoot(), false, false, {}), false,
	"BRO-SAD inheritance must not acquire the ordinary SIKB default");
assert.equal(enableDefault(documentRoot(), true, true, {}), false,
	"SIKB validation results must not enable source following");
assert.equal(enableDefault(documentRoot(), true, false, { facet: false }), false,
	"embedded SIKB UI in a BRO facet must not enable the default");

console.log("SIKB follow-editor default passed");
