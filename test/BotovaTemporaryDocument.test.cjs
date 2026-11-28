"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const JSZip = require(path.resolve(__dirname,
    "../../../veldoffice.nl/veldoffice-vcl-comps/lib/node_modules/jszip/dist/jszip.min.js"));

const source = fs.readFileSync(path.resolve(__dirname,
    "../src/botova/temporary-document.js"), "utf8");
const records = new Map();
const queries = [];
let uploaded = 0;
let nextId = 700;
let rejectUpload = false;
const VO = { em: { query(path, options) {
    queries.push({ path, options });
    const onderzoekId = Number(path.match(/Document:onderzoek\/(\d+)\/document/)[1]);
    return Promise.resolve(records.get(onderzoekId + ":" + options.where[2]) || []);
} } };
let api;
new Function("define", source)(factory => { api = factory(name => {
    if(name === "veldoffice/VO") return VO;
    assert.equal(name, "jszip");
    return JSZip;
}); });
const hash = text => "sha256:" + crypto.createHash("sha256").update(text).digest("hex");
const uploadedXml = [];
const upload = async (blob, fields) => {
    uploaded++;
    if(rejectUpload) return Promise.reject(new Error("Upload mislukt"));
    assert(blob instanceof Blob);
    assert.equal(blob.type, "application/zip");
    assert.equal(fields.onderzoekId, 42);
    assert.equal(fields.autoRemove, true);
    assert.match(fields.name, /^BoToVa-heen-[0-9a-f]{64}\.zip$/);
    assert.equal(fields.omschrijving, "Tijdelijke BoToVa-invoer");
    const archive = await JSZip.loadAsync(await blob.arrayBuffer());
    assert.deepEqual(Object.keys(archive.files), ["BoToVa-heen.xml"]);
    uploadedXml.push(await archive.file("BoToVa-heen.xml").async("string"));
    records.set(fields.onderzoekId + ":" + fields.name, [{ id: ++nextId }]);
    return "";
};

async function run() {
    const xml = "<BoToVa/>";
    const contentHash = hash(xml);
    const first = api.ensure({ id: 42 }, xml, contentHash, upload);
    const simultaneous = api.ensure({ id: 42 }, xml, contentHash, upload);
    assert.strictEqual(first, simultaneous, "parallel actions share the lookup and upload");
    assert.equal(await first, 701);
    assert.equal(api.resourceUri(701, contentHash),
        "veldoffice://onderzoek/document/701/" + api.nameForHash(contentHash) + "/BoToVa-heen.xml");
    assert.equal(uploaded, 1);
    assert.equal(uploadedXml[0], xml, "the ZIP contains exactly the original UTF-8 XML");
    assert.equal(queries.length, 2, "lookup is repeated after the empty upload response");
    assert.equal(queries[0].path, "Document:onderzoek/42/document");
    assert.deepEqual(queries[0].options.where,
        ["equals", "naam", api.nameForHash(contentHash)]);

    assert.equal(await api.ensure({ id: 42 }, xml, contentHash, upload), 701);
    assert.equal(uploaded, 1, "existing document is reused without uploading");
    assert.equal(await api.ensure({ id: 42 }, "<changed/>", hash("<changed/>"), upload), 702);
    assert.equal(uploaded, 2, "different content gets a different temporary document");

    const utf8Xml = "<root>µ €</root>";
    const utf8Zip = await api.zipXml(utf8Xml);
    const decoded = await JSZip.loadAsync(await utf8Zip.arrayBuffer());
    assert.deepEqual(Object.keys(decoded.files), ["BoToVa-heen.xml"]);
    assert.equal(await decoded.file("BoToVa-heen.xml").async("string"), utf8Xml);
    const compressibleXml = "<root>" + "<Sample>1234567890</Sample>".repeat(12000) + "</root>";
    const compressed = await api.zipXml(compressibleXml);
    assert(compressed.size < new Blob([compressibleXml]).size / 5,
        "repetitive XML is actually compressed");
    assert.equal(api.checkZipSize(19 * 1024 * 1024), 19 * 1024 * 1024);
    assert.throws(() => api.checkZipSize(19 * 1024 * 1024 + 1), /te groot/);

    const facetSource = fs.readFileSync(path.resolve(__dirname,
        "../src/vcl-comps/Tabs$/Document.sikb.js"), "utf8");
    const uploadStart = facetSource.indexOf("function uploadOnderzoekDocument(");
    const uploadEnd = facetSource.indexOf("function importSikbOnderzoek(", uploadStart);
    assert(uploadStart >= 0 && uploadEnd > uploadStart);
    let formData;
    class TestFormData {
        constructor() { this.entries = []; }
        append(...entry) { this.entries.push(entry); }
    }
    class TestRequest {
        open(method, url) { this.method = method; this.url = url; }
        addEventListener(name, listener) { this.listener = listener; }
        send(data) {
            formData = data;
            this.readyState = 4;
            this.status = 200;
            this.responseText = "";
            queueMicrotask(() => this.listener({ target: this }));
        }
    }
    const uploadRequest = new Function("FormData", "XMLHttpRequest", "Blob",
        facetSource.slice(uploadStart, uploadEnd) + "; return uploadOnderzoekDocument;")(
        TestFormData, TestRequest, Blob);
    await uploadRequest("documenten/upload", compressed, {
        name: "BoToVa-heen-test.zip", onderzoekId: 42
    });
    assert.strictEqual(formData.entries[0][1], compressed,
        "the ZIP Blob is uploaded unchanged");
    assert.equal(formData.entries[0][1].type, "application/zip");
    assert.equal(formData.entries[0][2], "BoToVa-heen-test.zip");

    rejectUpload = true;
    await assert.rejects(api.ensure({ id: 42 }, "<failing/>", hash("<failing/>"), upload),
        /Upload mislukt/);
    rejectUpload = false;
    assert.equal(await api.ensure({ id: 42 }, "<failing/>", hash("<failing/>"), upload), 703,
        "failed uploads do not poison a later retry");

    records.set("42:" + api.nameForHash(hash("<invalid/>")), [{ id: "not-a-number" }]);
    await assert.rejects(api.ensure({ id: 42 }, "<invalid/>", hash("<invalid/>"), upload),
        /Tijdelijk BoToVa-document niet gevonden/);
    assert.throws(() => api.nameForHash("md5:bad"), /SHA-256/);

}

run().catch(error => { console.error(error); process.exitCode = 1; });
