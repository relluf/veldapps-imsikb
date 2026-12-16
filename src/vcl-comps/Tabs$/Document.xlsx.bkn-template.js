"use veldapps-imsikb/xlsx/BknComparison";

const BknComparison = require("veldapps-imsikb/xlsx/BknComparison");
const L = window.locale.prefixed("BknSpreadsheetComparison");

[["./Tabs<Document.xlsx>"], {
	vars: {
		document: {
			xlsx: {
				comparisonMethods: [{
					id: "bkn-records",
					label: L("-method-records"),
					available: BknComparison.namedPair,
					compare: BknComparison.compareRecords,
					notice: code => L("-" + code)
				}],
				comparisonExtensions: [{
					id: BknComparison.id,
					label: L("-soil-descriptions"),
					hint: L("-soil-descriptions-help"),
					available: BknComparison.available,
					prepare: BknComparison.prepare
				}, {
					id: "bkn-coordinate-centimeters",
					label: L("-coordinate-centimeters"),
					hint: L("-coordinate-centimeters-help"),
					available: BknComparison.coordinatesAvailable,
					numericTolerance: BknComparison.prepareCoordinateTolerance
				}]
			}
		}
	}
}];
