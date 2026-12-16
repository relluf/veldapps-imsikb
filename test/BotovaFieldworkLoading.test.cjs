"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const sikb = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const fieldwork = sikb.slice(sikb.indexOf("function botovaFieldworkResource("),
    sikb.indexOf("function enhanceBotovaInputData("));
const generic = fs.readFileSync(path.resolve(__dirname,
    "../../../veldoffice.nl/veldoffice-vcl-comps/src/vcl-comps/Tabs$/Document.js"), "utf8");
const startLoadingSource = generic.slice(generic.indexOf("const startLoading ="),
    generic.indexOf("const endLoading ="));

async function main() {
    let overlays = 0, forcedLoads = 0, appWrites = 0;
    const app = { vars(key, value) { if(arguments.length > 1) appWrites++; return 0; } };
    const startLoading = new Function("B", startLoadingSource + "; return startLoading;")({
        i(name) { assert.equal(name, "Loading"); overlays++; return Promise.resolve({}); }
    });
    const makeRoot = () => ({ app: () => app, vars() {}, up: () => ({ addClass() {} }) });
    const sourceRoot = makeRoot(), otherRoot = makeRoot();
    const nodeFor = resource => ({ vars: () => resource, getVar: key => key === "control" ? {
        getForm: () => null, forceLoad() { forcedLoads++; startLoading(sourceRoot); }
    } : resource });
    const requests = [];
    const js = { get: (key, object) => key.split(".").reduce((value, part) => value && value[part], object) };
    const load = new Function("documentRootForNode", "js", "req", "parseSikbDocument",
        fieldwork + "; return loadBotovaFieldworkSource;")(
        () => null, js, () => ({ get: uri => { requests.push(uri); return activeResponse; } }),
        (text, document, options) => ({ text, name: document.naam, uri: options.resource.uri }));

    const direct = { name: "source.xml", uri: "dropped://source.xml", text: "<veldwerk/>" };
    assert.equal((await load(nodeFor(direct))).text, direct.text);
    const bytes = { name: "bytes.xml", arrayBuffer: () => Promise.resolve(new TextEncoder().encode("<bytes/>").buffer) };
    assert.equal((await load(nodeFor(bytes))).text, "<bytes/>");

    let resolveResource;
    let activeResponse = new Promise(resolve => { resolveResource = resolve; });
    const remote = { name: "remote.xml", uri: "veldoffice://source.xml" };
    const pending = load(nodeFor(remote));
    await Promise.resolve();
    startLoading(otherRoot);
    resolveResource({ contents: [[{ content: "<remote/>" }]] });
    assert.equal((await pending).text, "<remote/>");
    assert.deepEqual(requests, [remote.uri]);
    assert.equal(overlays, 1, "the other document still creates the actual generic loader");

    for(const error of [new Error("mislukt"), Object.assign(new Error("afgebroken"), { name: "AbortError" })]) {
        activeResponse = Promise.reject(error);
        await assert.rejects(load(nodeFor(remote)), candidate => candidate === error);
        startLoading(otherRoot);
    }
    activeResponse = Promise.resolve({ text: "<herstel/>" });
    assert.equal((await load(nodeFor(remote))).text, "<herstel/>", "retry works after error and abort");
    const persistedNode = { vars: () => null, getVar: key => key === "control" ? {
        getForm: () => null, getFormParamsValue: () => ({ instance: { id: 42, naam: "bron.xml" } }),
        forceLoad() { forcedLoads++; startLoading(sourceRoot); }
    } : null };
    const persisted = await load(persistedNode);
    assert.equal(persisted.uri, "veldoffice://onderzoek/document/42/bron.xml",
        "a stored document without an explicit resource uses its instance identity");
    assert.equal(forcedLoads, 0, "no fieldwork path forces its source form");
    assert.equal(overlays, 3, "only independently opened documents produced page loaders");
    assert.equal(appWrites, 0, "no application-wide loading flag was changed");
    console.log("BoToVa fieldwork: local source parsing and independent document loading passed");
}

main().catch(error => { console.error(error); process.exitCode = 1; });
