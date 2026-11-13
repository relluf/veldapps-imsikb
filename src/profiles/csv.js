define(function(require) {
	const Csv = require("bxv/services/csv");
	const FACET_URI = "veldapps-imsikb/Tabs<Document.sikb.validation-csv>";

	function header(value) {
		return String(value || "").replace(/^\ufeff/, "").trim().toLowerCase();
	}

	return [{
		id: "veldapps-imsikb/profiles/csv/validatieresultaat",
		papa: {
			header: true,
			dynamicTyping: false,
			skipEmptyLines: true,
			transformHeader(value) {
				return ({ type: "Type", groep: "Groep", melding: "Melding" })[header(value)] || String(value).trim();
			}
		},
		sniffRows: 1,
		match(input, done, fail) {
			Csv.sniffFirstRows(input, this.sniffRows, rows => {
				const columns = (rows[0] || []).map(header);
				done(columns.length === 3 && columns.join(",") === "type,groep,melding");
			}, fail);
		},
		interpret(ctx, csv, done) {
			done({
				type: "sikb/validatieresultaat/csv",
				csv: csv,
				root: Csv.getRoot(csv),
				facetUri: FACET_URI,
				capabilities: { csv: true, rows: true, validation: true, sikb: true, view: true }
			});
		}
	}];
});
