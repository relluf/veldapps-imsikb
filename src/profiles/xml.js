define(["module", "veldapps-xml/index", "../Document", "../classifiers/log-toetsingsresultaat"], function(module, Xml, Document, LogToetsingsresultaat) {

	return [{
		id: module.id + "/log-toetsingsresultaat",
		types: ["sikb/log-toetsingsresultaat"],
		match: LogToetsingsresultaat.matches,
		version() { return "1.0"; },
		interpret(ctx, root, done) {
			const result = Document.interpret(root, {
				type: "sikb/log-toetsingsresultaat",
				version: "1.0"
			});
			const collection = root.ArrayOfLogRecord;
			const records = collection && collection.LogRecord;
			result.view = {
				LogRecord: records instanceof Array ? records : records === undefined ? [] : [records],
				ArrayOfLogRecord: [collection]
			};
			result.facetUri = "veldapps-imsikb/Tabs<Document.sikb.log>";
			done(result);
		}
	}, {
		id: module.id,
		types: ["sikb"],
		match(text) {
			text = Xml.skipPrologue(text);
			return /<[^>]*xmlns.*="http:\/\/www\.sikb\.nl\/.*"/s.test(text) ||
				/<metainformatie.*versie="([^"]*)"/s.test(text) ||
				/^<labresultaat\s/s.test(text) || /^<bodeminformatie\s/s.test(text);
		},
		version(text) {
			return (text.match(/<[^>]*version>(.*)<[^>]*version>/s) || [])[1] ||
				(text.match(/www\.sikb\.nl\/(?:imsikb0101|immetingen)\/([0-9]+(?:\.[0-9]+){1,2})/s) || [])[1] ||
				(text.match(/<metainformatie.*versie="([^"]*)"/s) || [])[1] ||
				(text.match(/<labresultaat.*versie="([^"]*)"/s) || [])[1] || "1.0";
		},
		options(text, version) {
			return (version || this.version(text)) === "9.1.0" ? { comments: "kvp" } : {};
		},
		interpret(ctx, root, done) {
			const version = ctx.version || this.version(ctx.resource && ctx.resource.text || "");
			done(Document.interpret(root, {
				type: ctx.type || "sikb/" + version,
				version: version
			}));
		}
	}];
});
