"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = fs.readFileSync("src/vcl-comps/Tabs$/Document.sikb.js", "utf8");
const start = source.indexOf("async function recreateSikbBotovaInput(");
const end = source.indexOf('[["Tabs<Document.xml>"', start);
assert(start >= 0 && end > start);

async function run() {
    const calls = [];
    const prepared = { xml: "<sikb>prepared source</sikb>" };
    const onderzoek = { id: 42 };
    const action = { vars: key => {
        assert.deepEqual(key, ["veldoffice/Onderzoek"]);
        return onderzoek;
    } };
    const root = { down: selector => {
        assert.equal(selector, "#prepare-botova-sikb");
        return action;
    } };
    const node = {};
    const expiredNode = {};
    let preparation = prepared, uploadFails = false;
    const hash = "sha256:" + "a".repeat(64);
    const recreate = new Function("prepareBotovaSikb", "DocumentContentReuse", "BotovaTemporaryDocument",
        "uploadOnderzoekDocument", "openPreparedBotovaSikb", "associateBotovaInputDocument",
        source.slice(start, end) + "; return recreateSikbBotovaInput;")(
        current => { assert.equal(current, action); return preparation; },
        { hashText: async xml => { assert.equal(xml, prepared.xml); return hash; } },
        { ensure: async (current, xml, digest, upload) => {
            assert.equal(current, onderzoek);
            assert.equal(digest, hash);
            calls.push("ensure");
            await upload(xml, { onderzoekId: 42 });
            return 900;
        } },
        async (endpoint, xml, fields) => {
            assert.equal(endpoint, "documenten/upload");
            assert.equal(xml, prepared.xml);
            assert.equal(fields.onderzoekId, 42);
            if(uploadFails) throw new Error("upload failed");
        },
        async (current, input, options) => {
            assert.equal(current, action);
            assert.equal(input, prepared);
            assert.equal(options.hash, hash);
            assert.equal(options.select, false, "background recovery preserves the user's document choice");
            assert.equal(options.excludeNode, expiredNode, "the failed node must not be reused by hash");
            calls.push("open");
            return node;
        },
        (current, id, digest) => {
            assert.equal(current, node);
            assert.equal(id, 900);
            assert.equal(digest, hash);
            calls.push("associate");
            return "new input URI";
        }
    );
    assert.deepEqual(await recreate(root, expiredNode), { node, uri: "new input URI" });
    assert.deepEqual(calls, ["ensure", "open", "associate"], "the server document is ready before opening its replacement");
    calls.length = 0;
    uploadFails = true;
    await assert.rejects(recreate(root), /upload failed/);
    assert.deepEqual(calls, ["ensure"], "a failed upload does not introduce a replacement node");
    preparation = null;
    await assert.rejects(recreate(root), /kon niet worden voorbereid/);
    await assert.rejects(recreate(null), /kan niet worden voorbereid/);
    console.log("Expired BoToVa input is prepared from its source and uploaded before background opening.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
