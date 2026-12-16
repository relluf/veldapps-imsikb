"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.resolve(__dirname, "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
const start = source.indexOf("function parseBotovaToetsingen(");
const end = source.indexOf("function isAltEvent(", start);
assert(start >= 0 && end > start);
const menu = source.slice(source.indexOf('("popup-toetsen-sikb")'), source.indexOf('("popup-validate-sikb")'));
assert(menu.indexOf('toetsen-grond-grondwater-sikb') < menu.indexOf('toetsen-omgevingswet-sikb'));
assert(menu.indexOf('toetsen-omgevingswet-2-sikb') < menu.indexOf('botova-recent-before'));
assert(menu.indexOf('botova-recent-before') < menu.indexOf('botova-recent-0'));
assert(menu.indexOf('botova-recent-3') < menu.indexOf('botova-recent-after'));
assert(menu.indexOf('botova-recent-after') < menu.indexOf('toetsen-aangepast-sikb'));
assert(menu.indexOf('toetsen-aangepast-sikb') < menu.indexOf('botova-technical-separator'));
assert(menu.indexOf('botova-technical-separator') < menu.indexOf('prepare-botova-sikb'));
assert.match(menu, /botova-technical-separator[^\n]*visible: false/);
assert.match(menu, /botova-technical-input[^\n]*visible: false/);
const docs = new Map();
const db = {
    async get(id) {
        if(!docs.has(id)) throw { status: 404 };
        return structuredClone(docs.get(id));
    },
    async put(doc) {
        const current = docs.get(doc._id);
        if(current && current._rev !== doc._rev) throw { status: 409 };
        const next = structuredClone(doc);
        next._rev = String(Number(current && current._rev || 0) + 1);
        docs.set(doc._id, next);
    }
};
let input = null;
const runs = [];
const buildApi = new Function("Component", "nodeForComponent", "prompt", "escapeBotovaToastText", "toetsBotovaSikb",
    source.slice(start, end) + "\nreturn { promptBotovaToetsingen, rememberBotovaRecent, loadBotovaRecent, refreshBotovaRecent, runRecentBotova, syncBotovaTechnicalMenu };" );
const makeApi = () => buildApi(
    { storageDB: db }, component => component.ownerNode, () => input,
    value => value.replace(/</g, "&lt;"), (action, codes) => runs.push({ action, codes })
);
const api = makeApi();
const popupStart = menu.indexOf("onPopup() {");
const popupEnd = menu.indexOf("\n\t\t},\n\t\tcss:", popupStart);
assert(popupStart >= 0 && popupEnd > popupStart);
const openPopup = new Function("syncBotovaTechnicalMenu", "refreshBotovaRecent",
    "return ({" + menu.slice(popupStart, popupEnd + 4) + "}).onPopup;")(
    api.syncBotovaTechnicalMenu, () => {}
);
const actionStart = source.indexOf('["vcl/Action", ("toetsen-aangepast-sikb")');
const actionEnd = source.indexOf('["vcl/Action", ("prepare-botova-sikb")', actionStart);
const actionSource = source.slice(actionStart, actionEnd);
const handlerStart = actionSource.indexOf("on(evt) {");
const handlerEnd = actionSource.indexOf("\n\t\t}\n\t}],", handlerStart);
assert(handlerStart >= 0 && handlerEnd > handlerStart);
const custom = new Function("isAltEvent", "openBotovaTestingResults", "promptBotovaToetsingen",
    "rememberBotovaRecent", "botovaRecentDocumentUri", "toetsBotovaSikb",
    "return ({" + actionSource.slice(handlerStart, handlerEnd + 5) + "}).on;")(
    () => false, () => { throw Error("unexpected Alt action"); }, api.promptBotovaToetsingen,
    api.rememberBotovaRecent, component => component.ownerNode.vars("resource").uri,
    (target, codes) => runs.push({ action: target, codes })
);
const tree = { selected: [], getSelection() { return this.selected; } };
function node(uri) { return { getTree: () => tree, vars: name => name === "resource" ? { uri } : null }; }
const a = node("veldoffice://onderzoek/document/a.xml"), b = node("veldoffice://onderzoek/document/b.xml");
const c = node("veldoffice://onderzoek/document/c.xml");
const uri = document => document.vars("resource").uri;
const globalKey = "sikb/botova/recent";
const localKey = document => globalKey + "/" + encodeURIComponent(uri(document));
function control(owner) {
    const state = {};
    return { ownerNode: owner, visible: false, vars(key, value) {
        if(arguments.length > 1) state[key] = value;
        return state[key];
    }, setContent(value) { this.content = value; }, setVisible(value) { this.visible = value; } };
}
const action = { id: "custom", ownerNode: a, app: () => ({ alert: message => alerts.push(message) }) };
const alerts = [];
function popup(owner) {
    const p = control(owner);
    p.items = {};
    ["before", "after", "0", "1", "2", "3"].forEach(name => { p.items[name] = control(owner); });
    p.ud = selector => p.items[selector.replace("#botova-recent-", "")];
    Object.values(p.items).forEach(item => { item.ud = () => action; });
    return p;
}
async function run() {
    tree.selected = [a];
    const pa = popup(a);
    await api.refreshBotovaRecent(pa);
    assert.equal(pa.items.before.visible, false);
    assert.equal(pa.items.after.visible, false);
    const technical = { "#botova-technical-separator": control(a), "#botova-technical-input": control(a) };
    const opener = { _botovaMenuAlt: false };
    const technicalPopup = { ud(name) { return name === "#toetsen-sikb" ? opener : technical[name]; } };
    for(const [alt, expected] of [[false, false], [true, true], [false, false]]) {
        opener._botovaMenuAlt = alt;
        openPopup.call(technicalPopup);
        assert.equal(technical["#botova-technical-separator"].visible, expected);
        assert.equal(technical["#botova-technical-input"].visible, expected);
        assert.equal(opener._botovaMenuAlt, false);
    }
    assert.match(menu, /opener\._botovaMenuAlt = false/, "each popup opening consumes its modifier state");
    for(input of [null, "  ", "T, T"]) assert.equal(custom.call(action, {}), undefined);
    assert.equal(docs.size, 0, "cancelled or empty inputs are not saved");
    await api.rememberBotovaRecent(uri(a), "T101, ongeldig");
    assert.equal(docs.size, 0, "an invalid combination is not stored");
    input = "T12, T13";
    const choice = api.promptBotovaToetsingen(action);
    assert.deepEqual(choice.toetsingen, ["12", "13"]);
    custom.call(action, {});
    assert.deepEqual(runs.shift(), { action, codes: ["12", "13"] },
        "custom input reaches the same testing and progress handler");
    await Promise.all([
        api.rememberBotovaRecent(a.vars("resource").uri, "T101"),
        api.rememberBotovaRecent(a.vars("resource").uri, "T130"),
        api.rememberBotovaRecent(a.vars("resource").uri, "T104")]);
    assert.deepEqual(await api.loadBotovaRecent(uri(a)), ["T104", "T130", "T101", "T12, T13"]);
    assert.deepEqual((await db.get(globalKey)).values, ["T104", "T130", "T101", "T12, T13"]);
    await api.rememberBotovaRecent(a.vars("resource").uri, "t130");
    assert.deepEqual(await api.loadBotovaRecent(uri(a)), ["t130", "T104", "T101", "T12, T13"]);
    const anotherTab = makeApi();
    assert.deepEqual(await anotherTab.loadBotovaRecent(uri(a)), ["t130", "T104", "T101", "T12, T13"],
        "a new controller reads the persisted choices for the same resource URI");
    await Promise.all([api.rememberBotovaRecent(a.vars("resource").uri, "T201"),
        anotherTab.rememberBotovaRecent(a.vars("resource").uri, "T202")]);
    for(const id of [localKey(a), globalKey]) {
        assert.deepEqual(new Set((await db.get(id)).values), new Set(["T201", "T202", "t130", "T104"]),
            "overlapping controllers retry a Pouch revision conflict without losing either choice");
    }
    await api.rememberBotovaRecent(a.vars("resource").uri, "T101");
    await api.rememberBotovaRecent(a.vars("resource").uri, "T104");
    await api.rememberBotovaRecent(a.vars("resource").uri, "t130");
    tree.selected = [b];
    await api.rememberBotovaRecent(uri(b), "T12 T13");
    await api.rememberBotovaRecent(b.vars("resource").uri, "T13");
    await anotherTab.rememberBotovaRecent(uri(c), "T13,  T12");
    await anotherTab.rememberBotovaRecent(uri(c), "T117");
    const pb = popup(b);
    await api.refreshBotovaRecent(pb);
    assert.equal(pb.items[0].content, "T13...");
    assert.equal(pb.items[1].content, "T12 T13...", "the local spelling takes precedence over the reordered combination");
    assert.equal(pb.items[2].content, "T117...", "recent choices from another editor are available after opening");
    assert.equal(pb.items[3].content, "t130...");
    assert.equal(pb.items.before.visible, true);
    assert.equal(pb.items.after.visible, true);
    api.runRecentBotova(pb.items[0]);
    assert.deepEqual(runs, [{ action, codes: ["13"] }]);
    assert.equal((await api.loadBotovaRecent(uri(c))).includes("T13"), true);
    tree.selected = [a];
    api.runRecentBotova(pb.items[0]);
    assert.equal(runs.length, 1, "a stale button cannot run in another document");
    const reopened = popup(a);
    await api.refreshBotovaRecent(reopened);
    assert.equal(reopened.items[0].content, "t130...", "another form for the same URI restores the list");
    assert.equal(reopened.items[2].content, "T101...");
    api.runRecentBotova(reopened.items[2]);
    assert.deepEqual(runs.at(-1), { action, codes: ["101"] }, "recent input uses the normal testing handler");
    assert.equal((await api.loadBotovaRecent(uri(a)))[0], "T101");
    assert.deepEqual((await db.get(localKey(a))).values.slice(0, 3), ["T101", "t130", "T104"]);
    let release;
    const get = db.get.bind(db);
    db.get = id => id.includes(encodeURIComponent(a.vars("resource").uri)) ?
        new Promise(resolve => { release = () => get(id).then(resolve); }) : get(id);
    const pending = api.refreshBotovaRecent(pa);
    while(!release) await Promise.resolve();
    tree.selected = [b]; pa.ownerNode = b;
    const fresh = api.refreshBotovaRecent(pa);
    await fresh; release(); await pending;
    assert.equal(pa.items[0].content, "T13...", "a late read cannot replace the new document's menu");
    console.log("BoToVa recent choices: persistence, MRU, cancellation and document isolation passed");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
