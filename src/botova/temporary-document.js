define(function(require) {
    const VO = require("veldoffice/VO");
    const JSZip = require("jszip");
    const pending = new Map();
    const MAX_ZIP_BYTES = 19 * 1024 * 1024;

    function checkZipSize(bytes) {
        if(!Number.isSafeInteger(bytes) || bytes < 0 || bytes > MAX_ZIP_BYTES) {
            throw new Error("De gecomprimeerde BoToVa-invoer is te groot voor documentupload (maximaal 19 MiB).");
        }
        return bytes;
    }

    function zipXml(xml) {
        const archive = new JSZip();
        archive.file("BoToVa-heen.xml", xml);
        return archive.generateAsync({ type: "blob", mimeType: "application/zip",
            compression: "DEFLATE", compressionOptions: { level: 6 } })
            .then(blob => {
                checkZipSize(blob.size);
                return blob;
            });
    }

    function nameForHash(hash) {
        if(!/^sha256:[0-9a-f]{64}$/.test(hash)) {
            throw new TypeError("Een SHA-256-hash van de BoToVa-invoer is vereist.");
        }
        return "BoToVa-heen-" + hash.slice(7) + ".zip";
    }

    function resourceUri(documentId, hash) {
        const id = Number(documentId);
        if(!Number.isSafeInteger(id) || id <= 0) {
            throw new TypeError("Een tijdelijk Veldoffice-document-ID is vereist.");
        }
        return "veldoffice://onderzoek/document/" + id + "/" +
            nameForHash(hash) + "/BoToVa-heen.xml";
    }

    function find(onderzoekId, name) {
        return VO.em.query("Document:onderzoek/" + onderzoekId + "/document", {
            where: ["equals", "naam", name]
        });
    }

    function documentId(documents, name) {
        const document = documents && documents[0];
        const id = document && Number(document.id);
        if(!Number.isSafeInteger(id) || id <= 0) {
            throw new Error("Tijdelijk BoToVa-document niet gevonden: " + name);
        }
        return id;
    }

    function ensure(onderzoek, xml, hash, upload) {
        if(!onderzoek || !Number.isSafeInteger(Number(onderzoek.id)) || Number(onderzoek.id) <= 0 ||
            typeof xml !== "string" || !xml ||
            typeof upload !== "function") {
            throw new TypeError("Onderzoek, XML en uploadfunctie zijn vereist.");
        }
        const name = nameForHash(hash);
        const key = onderzoek.id + ":" + name;
        if(pending.has(key)) return pending.get(key);

        const request = find(onderzoek.id, name).then(documents => {
            if(documents && documents.length) return documentId(documents, name);
            return zipXml(xml).then(blob => upload(blob, {
                onderzoekId: onderzoek.id,
                name: name,
                omschrijving: "Tijdelijke BoToVa-invoer",
                autoRemove: true
            })).then(() => find(onderzoek.id, name))
                .then(documents => documentId(documents, name));
        }).finally(() => pending.delete(key));
        pending.set(key, request);
        return request;
    }

    return { nameForHash: nameForHash, resourceUri: resourceUri, ensure: ensure,
        zipXml: zipXml, checkZipSize: checkZipSize };
});
