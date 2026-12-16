define(function(require) {
	const Xml = require("veldapps-xml/index");
	const Parser = require("bxv/Parser");
	const profileId = "veldapps-imsikb/terraindex";
	const facetUri = "Tabs<Document.ti>";

	function rootOf(xml) {
		return xml && (xml.VeldData || xml.dsFieldProject);
	}

	function tablesOf(xml) {
		const root = rootOf(xml);
		const tables = Object.create(null);
		Object.keys(root || {}).filter(name => /^tbl[A-Z]/.test(name)).forEach(name => {
			tables[name] = [].concat(root[name]).filter(row => row && typeof row === "object");
		});
		return tables;
	}

	function viewOf(tables) {
		return Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name.slice(3), rows]));
	}

	const profile = {
		id: profileId,
		types: ["ti"],
		match(text) {
			const head = Xml.skipPrologue(text).trimStart();
			return /^<(?:VeldData|dsFieldProject)(?=[\s>])[^>]*>\s*<tblProjects(?=[\s>])/.test(head) ||
				/^<(?:VeldData|dsFieldProject)(?=[\s>])[^>]*>/.test(head) && /<tblProjects(?=[\s>])/.test(head);
		},
		options() {
			return { parseNodeValue: false };
		},
		interpret(ctx, xml, done) {
			const tables = tablesOf(xml);
			const projects = tables.tblProjects || [];
			if(!projects.some(row => Xml.textOf(row.PrID).trim() && Xml.textOf(row.PrCode || row.PrName).trim())) {
				done({ type: "xml", root: xml, xml: xml, view: xml });
				return;
			}
			const metadata = (tables.tblMetaData || [])[0] || {};
			done({
				type: "ti",
				version: Xml.textOf(metadata.Version) || null,
				root: xml,
				view: viewOf(tables),
				capabilities: { ti: true, xml: true, view: true }
			});
		}
	};

	const archive = {
		async process(context) {
			if(context.type !== "zip") return null;
			const resource = context.root.vars(["resource"]) || {};
			const doc = context.doc || {};
			const name = doc.naam || resource.name || resource.uri || "";
			if(!/\.ti(?:$|[?#])/i.test(name)) return null;

			const entries = context.entries.filter(entry => !entry.dir &&
				!/(^|\/)__MACOSX\//.test(context.entryName(entry)) &&
				/\.xml$/i.test(context.entryName(entry)));
			if(entries.length !== 1) return null;
			const entry = entries[0];
			const text = await context.readText(entry);
			if(!profile.match(text)) return null;
			const result = await Parser.run({
				resource: { name: context.entryName(entry), text: text },
				format: "xml"
			});
			if(!result.capabilities.ti) return null;
			return Object.assign({}, result, {
				facetUri: facetUri,
				sourceEntry: context.entryName(entry)
			});
		}
	};

	return { profile: profile, archive: archive, tablesOf: tablesOf, viewOf: viewOf };
});
