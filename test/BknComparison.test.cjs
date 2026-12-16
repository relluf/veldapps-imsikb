"use strict";
const assert = require("assert");
const path = require("path");
const fs = require("fs");
const vm = require("vm");
const parserRoot = path.resolve(__dirname, "../../veldapps-bxv-parser");
const { createHarness } = require(path.join(parserRoot, "test/ParserHarness"));
const { loadAmd } = require(path.join(parserRoot, "test/amd"));
const harness = createHarness();
const parser = loadAmd(path.join(parserRoot, "src/xlsx/Document.js"));
const Bkn = loadAmd(path.resolve(__dirname, "../src/xlsx/BknComparison.js"), { "bxv/xlsx/Document": parser });
const bytes = new Uint8Array([0x50,0x4B,0x03,0x04]);
const parsedSheets = sheets => parser.parse(bytes, {
	xlsx: { utils: {}, read: () => ({ SheetNames: Object.keys(sheets), Sheets: sheets }) }
});
const addresses = (a,b,opts) => Array.from(parser.compare(a,b,opts)[0].differences, cell=>cell.address);
// Optional soil descriptions require one matching, complete header group on both sheets.
const textCell = value => ({ t: "s", v: value });
const soilHeaders = { I1: textCell("Grondsoort"), J1: textCell("Toevoeging 1"),
	K1: textCell("Toevoeging 2"), L1: textCell("Toevoeging 3"), M1: textCell("Bzb 1") };
const soilBook = cells => parsedSheets({ AnyWorksheet: Object.assign({}, soilHeaders, cells) });
const splitSoil = soilBook({ I3: textCell("Zand"), J3: textCell("sterk siltig") });
const joinedSoil = soilBook({ I3: textCell("Zs3 (Zand sterk siltig) (urn:3)") });
assert.deepEqual(addresses(splitSoil, joinedSoil), ["I3", "J3"], "soil comparison is initially off");
assert.deepEqual(addresses(splitSoil, joinedSoil, { textComparisons: [Bkn.prepare] }), [], "split and composed descriptions are equivalent");
assert.deepEqual(addresses(joinedSoil, splitSoil, { textComparisons: [Bkn.prepare] }), [], "composition works in either direction");
const extraColour = soilBook({ I3: textCell("Zs3 (Zand sterk siltig) (urn:3)"), J3: textCell("grijs (urn:2)") });
const colourChanges = parser.compare(splitSoil, extraColour, { textComparisons: [Bkn.prepare] })[0].differences;
assert.deepEqual(Array.from(colourChanges, item => item.address), ["I3", "J3"], "an extra colour prevents whole-group equivalence");
assert.equal(colourChanges[1].current.value, "sterk siltig");
assert.equal(colourChanges[1].reference.value, "grijs (urn:2)", "the actual mismatch retains its original value and address");
const clay = soilBook({ I2: textCell("Klei"), J2: textCell("sterk siltig"), K2: textCell("matig humeus"), L2: textCell("zwak grindig") });
const wrongClay = soilBook({ I2: textCell("Ks3 (Klei sterk siltig) (urn:8)"), J2: textCell("bruin (urn:10)"), K2: textCell("neutraal (urn:3)") });
assert.deepEqual(addresses(clay, wrongClay, { textComparisons: [Bkn.prepare] }), ["I2", "J2", "K2", "L2"]);

for(const [label, left, right] of [
	["other degree", { I3: textCell("Zand"), J3: textCell("sterk siltig") }, { I3: textCell("Zs1 (Zand zwak siltig) (urn:1)") }],
	["other soil", { I3: textCell("Zand"), J3: textCell("sterk siltig") }, { I3: textCell("Ks3 (Klei sterk siltig) (urn:8)") }],
	["missing modifier", { I3: textCell("Zand"), J3: textCell("sterk siltig"), K3: textCell("matig humeus") }, { I3: textCell("Zs3 (Zand sterk siltig) (urn:3)") }],
	["extra modifier", { I3: textCell("Zand"), J3: textCell("sterk siltig") }, { I3: textCell("Zand sterk siltig zwak grindig") }],
	["modifier multiplicity", { I3: textCell("Zand"), J3: textCell("matig humeus"), K3: textCell("matig humeus") }, { I3: textCell("Zand matig humeus") }],
	["a word is not a code prefix", { I3: textCell("Zand") }, { I3: textCell("geen (Zand)") }],
	["unknown description", { I3: textCell("Zand fijn") }, { I3: textCell("Zf (Zand fijn) (urn:3)") }],
	["numeric modifier", { I3: textCell("Zand"), J3: { t: "n", v: 0 } }, { I3: textCell("Z (Zand) (urn:3)"), J3: textCell("") }],
	["formula result", { I3: Object.assign(textCell("Zand"), { f: '"Zand"' }), J3: textCell("sterk siltig") }, { I3: textCell("Zs3 (Zand sterk siltig) (urn:3)") }]
]) {
	const leftBook = soilBook(left), rightBook = soilBook(right);
	assert.deepEqual(addresses(leftBook, rightBook, { textComparisons: [Bkn.prepare] }), addresses(leftBook, rightBook), label + " remains traceable without hiding any group changes");
}
const normalizedSoil = soilBook({ I3: textCell("  ZAND  "), J3: textCell(" MATIG   humeus "), K3: textCell("Sterk Siltig") });
const reorderedSoil = soilBook({ I3: textCell("Zs3 (Zand sterk siltig matig humeus) (urn:3)") });
assert.deepEqual(addresses(normalizedSoil, reorderedSoil, { textComparisons: [Bkn.prepare] }), [], "case, whitespace and modifier order may differ");
const unrelated = soilBook({ I3: textCell("Zs3 (Zand sterk siltig) (urn:3)"), M3: textCell("bruin (urn:10)"), S3: textCell("report.pdf") });
assert.deepEqual(addresses(splitSoil, unrelated, { textComparisons: [Bkn.prepare] }), ["M3", "S3"], "Bzb and other columns remain outside the group");
const explicitEmpty = soilBook({ I3: textCell("Zand"), J3: textCell("sterk siltig"), K3: textCell("") });
assert.deepEqual(addresses(explicitEmpty, joinedSoil, { textComparisons: [Bkn.prepare] }), ["K3"], "bare empty/missing differences keep their independent setting");
assert.deepEqual(addresses(explicitEmpty, joinedSoil, { textComparisons: [Bkn.prepare], emptyEqualsMissing: true }), []);

const movedHeaders = { B4: textCell("Grondsoort"), D4: textCell("Toevoeging 1"), F4: textCell("Toevoeging 2"), H4: textCell("Toevoeging 3") };
const movedLeft = parsedSheets({ Ordinary: Object.assign({}, movedHeaders, { B5: textCell("Zand"), D5: textCell("sterk siltig") }) });
const movedRight = parsedSheets({ Ordinary: Object.assign({}, movedHeaders, { B5: textCell("Zs3 (Zand sterk siltig) (urn:3)") }) });
assert.deepEqual(addresses(movedLeft, movedRight, { textComparisons: [Bkn.prepare] }), [], "column and header-row locations are discovered from labels");
const noHeadersLeft = parsedSheets({ Data: { I3: textCell("Zand"), J3: textCell("sterk siltig") } });
const noHeadersRight = parsedSheets({ Data: { I3: textCell("Zs3 (Zand sterk siltig) (urn:3)") } });
assert.deepEqual(addresses(noHeadersLeft, noHeadersRight, { textComparisons: [Bkn.prepare] }), ["I3", "J3"], "unrecognized tables stay exact");
const ambiguousHeaders = { I6: textCell("Grondsoort"), J6: textCell("Toevoeging 1"), K6: textCell("Toevoeging 2"), L6: textCell("Toevoeging 3") };
assert.deepEqual(addresses(soilBook(Object.assign({}, ambiguousHeaders, { I3: textCell("Zand"), J3: textCell("sterk siltig") })),
	soilBook(Object.assign({}, ambiguousHeaders, { I3: textCell("Zs3 (Zand sterk siltig) (urn:3)") })), { textComparisons: [Bkn.prepare] }),
	["I3", "J3"], "multiple header groups are left exact");

// Records are identified from headers and explicit depth units, independently of row order.
const sampleHeaders = ["Boornaam", "Mengmonster", "Van_cm_mv", "Tot_cm_mv", "Matrix", "Value"];
function recordBook(rows, headers = sampleHeaders) {
	const cells = {};
	const add = (value, column, row) => {
		if(value === null || value === undefined) return;
		cells[parser.columnName(column) + row] = typeof value === "object" ? value :
			{ t: typeof value === "number" ? "n" : "s", v: value };
	};
	headers.forEach((value, column) => add(value, column, 1));
	rows.forEach((row, index) => row.forEach((value, column) => add(value, column, index + 2)));
	return parsedSheets({ Data: cells });
}
const compareRecords = (left, right, options = {}) => Bkn.compareRecords(left, right, options, parser)[0];
// The shared empty option also applies to linked content, while identities and one-sided records survive.
for(const leftValue of [null,"","-","??"]) {
	for(const rightValue of [null,"","-","??"]) {
		const left=recordBook([["B01","MM1",0,50,"Grond",leftValue]]);
		const right=recordBook([["B01","MM1",0,50,"Grond",rightValue]]);
		const before=JSON.stringify([left,right]);
		assert.equal(compareRecords(left,right).differences.length,leftValue===rightValue?0:1);
		for(const enabled of [true,false,true]) {
			const result=compareRecords(left,right,{emptyEqualsMissing:enabled});
			assert.equal(result.differences.length,enabled||leftValue===rightValue?0:1);
			const view=parser.comparisonDocument(left,right,[result]);
			assert.equal(Object.keys(view.spreadsheet.worksheets[0].comparison.cells).length,result.differences.length);
		}
		assert.equal(JSON.stringify([left,right]),before);
	}
}
for(const cell of [{t:"s",v:"?"},{t:"s",v:"???"},{t:"s",v:"text??"},{t:"s",v:" ?? "},{t:"s",v:"–"},{t:"s",v:"—"},{t:"s",v:" "},{t:"s",v:" - "},
	{t:"n",v:0},{t:"s",v:"0"},{t:"b",v:false},{t:"e",v:0,w:"-"},{t:"s",v:"",f:'""'},{t:"s",v:"-",f:'"-"'},{t:"s",v:"??",f:'"??"'}]) {
	for(const empty of [null,"","-","??"]) {
		const a=recordBook([["B01","MM1",0,50,"Grond",cell]]),b=recordBook([["B01","MM1",0,50,"Grond",empty]]);
		for(const [left,right] of [[a,b],[b,a]]) {
			assert.deepEqual(Array.from(compareRecords(left,right,{emptyEqualsMissing:true}).differences,item=>item.address),["F2"]);
		}
	}
}
const dashIdentity=recordBook([["-","MM1",0,50,"","-"]]);
const otherIdentity=recordBook([["Other","MM1",0,50,"",""]]);
for(const [left,right] of [[dashIdentity,otherIdentity],[otherIdentity,dashIdentity]]) {
	const result=compareRecords(left,right,{emptyEqualsMissing:true});
	assert.deepEqual(Array.from(new Set(result.differences.map(item=>item.record.status))).sort(),["only-current","only-reference"],"a hyphen identity is not normalized or linked to a different record");
	assert.equal(result.alignment.rows.length,3,"both one-sided records remain present");
}
const questionIdentity=recordBook([["??","MM1",0,50,"","??"]]);
for(const [left,right] of [[questionIdentity,otherIdentity],[otherIdentity,questionIdentity]]) {
	const result=compareRecords(left,right,{emptyEqualsMissing:true});
	assert.deepEqual(Array.from(new Set(result.differences.map(item=>item.record.status))).sort(),["only-current","only-reference"],"the new empty placeholder does not normalize record identity");
	assert.equal(result.alignment.rows.length,3);
}
const noRecords=recordBook([]);
for(const [left,right,status] of [[dashIdentity,noRecords,"only-current"],[noRecords,dashIdentity,"only-reference"],[questionIdentity,noRecords,"only-current"],[noRecords,questionIdentity,"only-reference"]]) {
	const result=compareRecords(left,right,{emptyEqualsMissing:true});
	assert(result.differences.length>0);
	assert(result.differences.every(item=>item.record.status===status));
	assert.equal(result.alignment.rows.length,2);
}
// Renamed numbered worksheets use the shared pairing before the BKN record/schema checks.
const renamedRecords=recordBook([["B01","MM1",0,50,"Grond",10],["B02","MM2",50,100,"Grond",20]]);
const renamedExport=recordBook([["B02","MM2",50,100,"Grond",20],["B01","MM1",0,50,"Grond",11]]);
renamedRecords.spreadsheet.worksheets[0].name="1002_Landbodem";
renamedExport.spreadsheet.worksheets[0].name="1002_Boskalis_landbodem_geoweb";
for(const [left,right] of [[renamedRecords,renamedExport],[renamedExport,renamedRecords]]) {
	const compared=Bkn.compareRecords(left,right,{precision:"exact"},parser);
	assert.equal(compared.length,1);
	assert.equal(compared[0].missing,null);
	assert.equal(compared[0].matchedBy,"number");
	assert.equal(compared[0].differences.length,1,"row order does not create extra differences when worksheet names differ");
	assert.deepEqual([compared[0].differences[0].currentAddress,compared[0].differences[0].referenceAddress],
		left===renamedRecords?["F2","F3"]:["F3","F2"]);
	const view=parser.comparisonDocument(left,right,compared);
	assert.equal(view.spreadsheet.worksheets.length,1);
	assert.equal(Object.keys(view.spreadsheet.worksheets[0].comparison.cells).length,1);
}
const renamedSoil=parsedSheets({"1001_Veldonderzoek":Object.assign({},soilHeaders,{I2:textCell("Zand")})});
const renamedSoilExport=parsedSheets({"1001_Lagen":Object.assign({},soilHeaders,{I2:textCell("Zand")})});
renamedSoilExport.spreadsheet.info[0].name="Export-BKN_template-v202612.xlsx";
assert(Bkn.available(renamedSoil,renamedSoilExport),"the soil option remains available on a numbered sheet pair");
const renamedCoordinateHeaders=["Boornaam","Mengmonster","Van_cm_mv","Tot_cm_mv","X","Y"];
const renamedCoordinates=recordBook([["B01","MM1",0,50,161604.25,423305.82]],renamedCoordinateHeaders);
const renamedCoordinatesExport=recordBook([["B01","MM1",0,50,161604.249,423305.829]],renamedCoordinateHeaders);
renamedCoordinates.spreadsheet.worksheets[0].name="1002_Landbodem";
renamedCoordinatesExport.spreadsheet.worksheets[0].name="1002_Boskalis_landbodem";
renamedCoordinatesExport.spreadsheet.info[0].name="Export-BKN_template-v202612.xlsx";
assert(Bkn.coordinatesAvailable(renamedCoordinates,renamedCoordinatesExport));
assert.equal(Bkn.compareRecords(renamedCoordinates,renamedCoordinatesExport,{numericTolerances:[Bkn.prepareCoordinateTolerance]},parser)[0].differences.length,0);

// General text options apply to linked record content, never to record identity.
const accentedContent = recordBook([["B01", "MM1", 0, 50, "Grond", "sterk kleiïg"]]);
const plainContent = recordBook([["B01", "MM1", 0, 50, "Grond", "sterk kleiig"]]);
assert.equal(compareRecords(accentedContent, plainContent, { ignoreDiacritics: true }).differences.length, 0);
assert.equal(compareRecords(accentedContent, plainContent, { ignoreDiacritics: false }).differences.length, 1);
const distinctIdentity = compareRecords(recordBook([["Bö01", "MM1", 0, 50, "Grond", "sterk kleiïg"]]),
	plainContent, { ignoreDiacritics: true }).differences;
assert(distinctIdentity.some(item => item.record.status === "only-current"));
assert(distinctIdentity.some(item => item.record.status === "only-reference"), "accented record identities remain separate records");

// Centimetres apply only to the BKN X/Y pair; other fields keep their selected generic rule.
const coordinateHeaders = ["Boornaam","Mengmonster","Van_cm_mv","Tot_cm_mv","X","Y","Maaiveld","Value"];
const coordinateLeft = recordBook([["B01","MM1",0,50,161604.249,423305.82,4.761,20.344]], coordinateHeaders);
const coordinateRight = recordBook([["B01","MM1",0,50,161604.24,423305.829,4.76,20.34]], coordinateHeaders);
const coordinateOptions = { numericTolerances: [Bkn.prepareCoordinateTolerance] };
const coordinateSource = JSON.stringify([coordinateLeft, coordinateRight]);
for(const precision of ["current","reference","exact"]) {
	const ordinary = compareRecords(coordinateLeft,coordinateRight,{precision}).differences;
	const tolerated = compareRecords(coordinateLeft,coordinateRight,Object.assign({precision},coordinateOptions)).differences;
	assert.deepEqual(Array.from(tolerated,item=>item.address), Array.from(ordinary,item=>item.address).filter(address=>address!=="E2"&&address!=="F2"));
}
assert.equal(JSON.stringify([coordinateLeft, coordinateRight]),coordinateSource);
assert.deepEqual(Array.from(compareRecords(coordinateRight,coordinateLeft,Object.assign({precision:"exact"},coordinateOptions)).differences,item=>item.address),["G2","H2"]);
assert.deepEqual(Array.from(compareRecords(coordinateLeft,coordinateRight,{precision:"exact"}).differences,item=>item.address),["E2","F2","G2","H2"],"coordinate override is off unless requested");
const coordinateFormula = recordBook([["B01","MM1",0,50,{t:"n",v:161604.25,f:"161604+0.25"},423322.84,4.76,20.34]],coordinateHeaders);
assert(compareRecords(coordinateLeft,coordinateFormula,coordinateOptions).differences.some(item=>item.address==="E2"));
const coordinateType = recordBook([["B01","MM1",0,50,"161604.25",423322.84,4.76,20.34]],coordinateHeaders);
assert(compareRecords(coordinateLeft,coordinateType,coordinateOptions).differences.some(item=>item.address==="E2"));
const unknownCoordinates = parsedSheets({ Data: { A1:textCell("X"),B1:textCell("Y"),A2:{t:"n",v:1.005} } });
assert.equal(Bkn.prepareCoordinateTolerance(unknownCoordinates.spreadsheet.worksheets[0],unknownCoordinates.spreadsheet.worksheets[0]),null,"unproven X/Y column units stay exact");
coordinateLeft.spreadsheet.info[0].name="Source.xlsx";
coordinateRight.spreadsheet.info[0].name="Export-BKN_template-v202610.xlsx";
assert(Bkn.coordinatesAvailable(coordinateLeft,coordinateRight));
assert(Bkn.coordinatesAvailable(coordinateRight,coordinateLeft));
const coordinateVisual=parser.comparisonDocument(coordinateLeft,coordinateRight,[compareRecords(coordinateLeft,coordinateRight,Object.assign({precision:"exact"},coordinateOptions))]);
assert.deepEqual(Object.keys(coordinateVisual.spreadsheet.worksheets[0].comparison.cells),["G2","H2"],"coordinate settings feed the same visual markers");

for(const [leftX,rightX,equal] of [[423305.82,423305.829,true],[423305.829,423305.830,true],
	[161604.249,161604.250,true],[423305.82,423305.83,true],[423305.82,423305.8301,false],
	[-423305.82,-423305.83,true],[-423305.82,-423305.8301,false],
	[423305.829,423305.839,true],[423305.829,423305.83900000001,false]]) {
	const a=recordBook([["B01","MM1",0,50,leftX,10,4.761,20.344]],coordinateHeaders);
	const b=recordBook([["B01","MM1",0,50,rightX,10,4.76,20.34]],coordinateHeaders);
	for(const [left,right] of [[a,b],[b,a]]) {
		for(const compare of [compareRecords,(left,right,options)=>parser.compare(left,right,options)[0]]) {
			const options=Object.assign({precision:"exact"},coordinateOptions);
			const differences=compare(left,right,options).differences;
			assert.equal(differences.some(item=>item.address==="E2"),!equal,"BKN coordinates include exactly 1 cm in either method");
			assert(differences.some(item=>item.address==="G2"),"height is not a coordinate");
			assert(differences.some(item=>item.address==="H2"),"other numerical content is not a coordinate");
		}
	}
}
// The inclusive distance is authoritative even when ordinary source precision would hide an excess.
const zeroCoordinate=recordBook([["B01","MM1",0,50,0,0,1,1]],coordinateHeaders);
const oneCentimeter=recordBook([["B01","MM1",0,50,0.01,0,1,1]],coordinateHeaders);
const overCentimeter=recordBook([["B01","MM1",0,50,0.0101,0,1,1]],coordinateHeaders);
assert.equal(compareRecords(zeroCoordinate,oneCentimeter,Object.assign({precision:"exact"},coordinateOptions)).differences.length,0);
assert.equal(compareRecords(zeroCoordinate,overCentimeter,{precision:"current"}).differences.length,0);
assert.equal(compareRecords(zeroCoordinate,overCentimeter,Object.assign({precision:"current"},coordinateOptions)).differences.length,1);

const r1 = ["B01", "MM1", 0, 50, "Grond", 10.12];
const r2 = ["B02", "MM2", 50, 100, "Grond", 20.34];
const firstOrder = recordBook([r1, r2]), reverseOrder = recordBook([r2, r1]);
assert.equal(compareRecords(firstOrder, reverseOrder).differences.length, 0);
assert.equal(compareRecords(reverseOrder, firstOrder).differences.length, 0);
const reorderedVisual = parser.comparisonDocument(firstOrder, reverseOrder, [compareRecords(firstOrder, reverseOrder)]);
assert.equal(Object.keys(reorderedVisual.spreadsheet.worksheets[0].comparison.cells).length, 0);
assert.equal(parser.page(reorderedVisual,0,{preview:true}).data[1][0], "B01", "the visual workbook uses the same record alignment as the difference table");
assert.equal(parser.page(reorderedVisual,0,{preview:true}).data[2][0], "B02");
const extraRecord = recordBook([["B03", "EXTRA", 0, 10, "Grond", 0], r2, r1]);
const extraChanges = compareRecords(firstOrder, extraRecord).differences;
assert(extraChanges.length > 0 && extraChanges.every(item => item.record.status === "only-reference"));
assert.equal(new Set(extraChanges.map(item => item.record.id)).size, 1, "one extra record does not shift later comparisons");
assert(extraChanges.every(item => item.currentAddress === null && item.referenceAddress.endsWith("2")));
const reversedExtra = compareRecords(extraRecord, firstOrder).differences;
assert(reversedExtra.every(item => item.record.status === "only-current" && item.referenceAddress === null));
const extraVisual = parser.comparisonDocument(firstOrder, extraRecord, [compareRecords(firstOrder, extraRecord)]);
const extraSheet = extraVisual.spreadsheet.worksheets[0];
assert.equal(extraSheet.rowCount,4);
assert(Object.values(extraSheet.comparison.cells).every(item=>item.status==="added" && item.referenceAddress.endsWith("2")));
assert.equal(parser.page(extraVisual,0,{preview:true}).data[3][0], "B03");
assert.equal(Object.values(extraSheet.comparison.cells).filter(item=>item.currentAddress).length,0);
const missing = compareRecords(firstOrder, recordBook([r1])).differences;
assert(missing.every(item => item.record.label.includes("MM2") && item.record.status === "only-current"));
const changed = recordBook([["B02", "MM2", 50, 100, "Grond", 20.344], r1]);
const changedCells = compareRecords(firstOrder, changed).differences;
assert.equal(changedCells.length, 1);
assert.equal(changedCells[0].currentAddress, "F3");
assert.equal(changedCells[0].referenceAddress, "F2");
assert.equal(changedCells[0].current.value, 20.34);
assert.equal(changedCells[0].reference.value, 20.344);
assert.equal(compareRecords(firstOrder, changed, { precision: "current" }).differences.length, 0);
assert.equal(compareRecords(firstOrder, changed, { precision: "reference" }).differences.length, 1);
const formula = recordBook([["B02", "MM2", 50, 100, "Grond", { t:"n",v:20.34,f:"20+0.34" }], r1]);
assert.equal(compareRecords(firstOrder, formula, { precision:"current" }).differences[0].reference.formula,"20+0.34");
const wrongMatrix = recordBook([["B02", "MM2", 50, 100, "Water", 20.34], r1]);
assert.equal(compareRecords(firstOrder, wrongMatrix).differences[0].currentAddress,"E3");
assert.equal(compareRecords(firstOrder, wrongMatrix).differences[0].reference.value,"Water");
const duplicate = compareRecords(recordBook([r1,r1,r2]), firstOrder).differences;
assert(duplicate.length > 0 && duplicate.every(item => item.record.status === "ambiguous"));
assert.deepEqual(Array.from(duplicate[0].record.currentRows), [2,3]);
assert.deepEqual(Array.from(duplicate[0].record.referenceRows), [2]);
assert(duplicate.some(item=>item.currentAddress && item.currentAddress.endsWith("3")));
assert(duplicate.some(item=>item.referenceAddress && !item.currentAddress));
const duplicateBook=recordBook([r1,r1,r2]);
const duplicateVisual=parser.comparisonDocument(duplicateBook,firstOrder,[compareRecords(duplicateBook,firstOrder)]);
assert.equal(duplicateVisual.spreadsheet.worksheets[0].rowCount,5,"all ambiguous records remain separately present");
const duplicateMarkers=Object.values(duplicateVisual.spreadsheet.worksheets[0].comparison.cells);
assert(duplicateMarkers.some(item=>item.currentAddress==="A2"));
assert(duplicateMarkers.some(item=>item.currentAddress==="A3"));
assert(duplicateMarkers.some(item=>item.referenceAddress==="A2" && item.currentAddress===null));
assert(compareRecords(firstOrder,recordBook([r1,r1,r2])).differences.every(item=>item.record.status==="ambiguous"));
const unknown = compareRecords(noHeadersLeft,noHeadersRight);
assert.equal(unknown.notices[0],"records-unknown-structure");
assert.deepEqual(Array.from(unknown.differences,item=>item.address),addresses(noHeadersLeft,noHeadersRight));
const incomplete = compareRecords(firstOrder,recordBook([["B01","",0,50,"Grond",10.12],r2]));
assert.equal(incomplete.notices[0],"records-incomplete-identity");
const meters = recordBook([["B02","MM2",0.5,1,"Grond",20.34],["B01","MM1",0,0.5,"Grond",10.12]],
	["Boornaam","Mengmonster","Van_m_mv","Tot_m_mv","Matrix","Value"]);
const unitChanges=compareRecords(firstOrder,meters).differences;
assert(unitChanges.length === 2 && unitChanges.every(item=>item.address.endsWith("1")), "physical depth identity supports explicit cm/m while preserving changed headers");
const reorderedColumns=recordBook([[10.12,"Grond","B01",50,0,"MM1"],[20.34,"Grond","B02",100,50,"MM2"]],
	["Value","Matrix","Boornaam","Tot_cm_mv","Van_cm_mv","Mengmonster"]);
assert(compareRecords(firstOrder,reorderedColumns).differences.every(item=>item.address.endsWith("1")), "column roles follow labels while header structure stays visible");
const movedHeaderResult=compareRecords(firstOrder,reorderedColumns);
const movedHeaderVisual=parser.comparisonDocument(firstOrder,reorderedColumns,[movedHeaderResult]);
const headerMarkers=Object.values(movedHeaderVisual.spreadsheet.worksheets[0].comparison.cells).flatMap(marker=>marker.changes||[marker]);
assert(movedHeaderResult.differences.every(change=>headerMarkers.some(marker=>marker.currentAddress===change.address&&marker.referenceAddress===change.address&&
	marker.current.value===change.current.value&&marker.reference.value===change.reference.value)),"all original header differences remain traceable when aligned columns share visual cells");
const partRows=recordBook([["B01","P1",0,50,"Grond",1]],["Boornaam","Deelmonster","Van_cm_mv","Tot_cm_mv","Matrix","Value"]);
assert.equal(compareRecords(partRows,partRows).differences.length,0,"Deelmonster can supply sample identity");
const fieldHeaders=["Boornaam","Van_cm_mv_wl","Tot_cm_mv_wl","Grondsoort","Toevoeging 1","Toevoeging 2","Toevoeging 3","X"];
const fieldLeft=recordBook([["B01",0,50,"Zand","sterk siltig","","zwak grindig",1.23]],fieldHeaders);
const fieldRight=recordBook([["B01",0,50,"Zs3 (Zand sterk siltig) (urn:3)","zwak grindig","","",1.234]],fieldHeaders);
assert.equal(compareRecords(fieldLeft,fieldRight,{precision:"current",emptyEqualsMissing:true,textComparisons:[Bkn.prepare]}).differences.length,0);
assert(compareRecords(fieldLeft,fieldRight,{precision:"current",emptyEqualsMissing:true}).differences.length>0,"soil comparison remains separately optional in record mode");
const fieldMoved=recordBook([["zwak grindig","B01",50,1.234,"","Zs3 (Zand sterk siltig) (urn:3)",0,""]],
	["Toevoeging 1","Boornaam","Tot_cm_mv_wl","X","Toevoeging 2","Grondsoort","Van_cm_mv_wl","Toevoeging 3"]);
fieldMoved.spreadsheet.info[0].name="project-BKN_template-v202610.xlsx";
assert(Bkn.available(fieldLeft,fieldMoved),"recognized soil groups remain available when their physical columns differ");
assert(Bkn.available(fieldMoved,fieldLeft));
assert(compareRecords(fieldLeft,fieldMoved,{precision:"current",emptyEqualsMissing:true,textComparisons:[Bkn.prepare]}).differences.every(item=>item.address.endsWith("1")),
	"record alignment applies soil equivalence through header roles while retaining changed headers");
assert(compareRecords(fieldMoved,fieldLeft,{precision:"reference",emptyEqualsMissing:true,textComparisons:[Bkn.prepare]}).differences.every(item=>item.address.endsWith("1")));
const fieldLoss=recordBook([["B01",0,50,"Zs3 (Zand sterk siltig) (urn:3)","","","",1.23]],fieldHeaders);
assert(compareRecords(fieldLeft,fieldLoss,{emptyEqualsMissing:true,textComparisons:[Bkn.prepare]}).differences.some(item=>item.current.value==="zwak grindig"));
const emptyField=recordBook([["B01","MM1",0,50,"Grond",""]]), absentField=recordBook([["B01","MM1",0,50,"Grond",null]]);
assert.equal(compareRecords(emptyField,absentField,{emptyEqualsMissing:true}).differences.length,0);
assert.equal(compareRecords(emptyField,absentField,{emptyEqualsMissing:false}).differences.length,1);

for(const name of ["project-BKN_template-v202610.xlsx", "project-bkn_TEMPLATE-V203099 (12).XLSX", "project-BKN_template-12.xlsm"]) assert(Bkn.matchesName(name),name);
for(const name of ["Data-export20251039.xlsm","project-BKN_template (8).xlsx","project-BKN_template-v202610-extra.xlsx","project-BKN_template-v202610.xml"]) assert(!Bkn.matchesName(name),name);
splitSoil.spreadsheet.info[0].name = "Data-export20251039.xlsm";
joinedSoil.spreadsheet.info[0].name = "project-BKN_template-v202610 (1).xlsx";
assert(Bkn.available(splitSoil,joinedSoil),"the selected BKN workbook supplies the profile for an ordinary current workbook");
assert(Bkn.available(joinedSoil,splitSoil));
joinedSoil.spreadsheet.info[0].name = "ordinary.xlsx";
assert(!Bkn.available(splitSoil,joinedSoil),"two ordinary workbooks retain generic comparison only");
(async () => {
	const Integration = harness.loadAmd(path.resolve(__dirname, "../src/bxv.js"), {
		"bxv/Profiles": harness.Profiles, "./profiles/xml": [], "./profiles/csv": [],
		"./terraindex/Document": { profile: { id: "terraindex-test" } },
		"./terraindex/Analysis": {}, "./terraindex/SikbPreview": {}, "./xlsx/BknComparison": Bkn
	});
	Integration.install(); Integration.install();
	assert.equal(harness.Profiles.list("xlsx").filter(profile => profile.id === Bkn.profile.id).length, 1);
	const parse = (name, uri, sheet = { A1: textCell("value") }) => harness.Parser.run({
		resource: { name, uri, content: bytes }, format: "xlsx",
		xlsx: { utils: {}, read: () => ({ SheetNames: ["Data"], Sheets: { Data: Object.assign({}, sheet) } }) } });
	const named = await parse("Research-BKN_template-v202610 (1).xlsx");
	assert.equal(named.facetUri, "veldapps-imsikb/Tabs<Document.xlsx.bkn-template>");
	assert.equal(named.profile, Bkn.profile.id);
	assert.equal(named.format, "bxv/formats/xlsx");
	assert(named.capabilities.spreadsheet && named.root !== named);
	assert.doesNotThrow(() => JSON.stringify(named));
	const ordinary = await parse("Data-export20251039.xlsm");
	assert.equal(ordinary.facetUri, "Tabs<Document.xlsx>");
	assert.notEqual(ordinary.profile, Bkn.profile.id);
	const headers = ["Boornaam", "Van_m_mv_wl", "Tot_m_mv_wl", "Grondsoort", "Toevoeging 1", "Toevoeging 2", "Toevoeging 3", "X", "Y"];
	const fieldSheet = Object.fromEntries(headers.map((value, index) => [parser.columnName(index) + "1", textCell(value)]));
	const uri = "/Downloads/20251039-SIKB_14_9_0.xml-BKN_template/v202612.xlsx";
	const uriNamed = await parse("v202612.xlsx", uri, fieldSheet);
	const genericField = await parse("ordinary.xlsx", "/Downloads/ordinary.xlsx", fieldSheet);
	assert.equal(uriNamed.profile, Bkn.profile.id, "the marker in the parent resource URI selects the BKN profile");
	assert.equal(uriNamed.facetUri, "veldapps-imsikb/Tabs<Document.xlsx.bkn-template>");
	assert.equal(uriNamed.spreadsheet.info[0].name, "v202612.xlsx", "the original visible resource name is unchanged");
	for(const [left, right] of [[uriNamed, genericField], [genericField, uriNamed]]) {
		assert(Bkn.namedPair(left, right), "the BKN record method is available with either comparison direction");
		assert(Bkn.available(left, right), "the soil option is available when both headers are recognized");
		assert(Bkn.coordinatesAvailable(left, right), "the coordinate option is available when both schemas are recognized");
	}
	assert(!Bkn.available(uriNamed, ordinary), "a BKN profile does not bypass soil schema checks");
	assert(!Bkn.coordinatesAvailable(uriNamed, ordinary), "a BKN profile does not bypass coordinate schema checks");
	assert(!Bkn.namedPair(genericField, ordinary), "ordinary workbooks retain generic comparison");
	for(const path of ["/export%20map/BKN%5Ftemplate/v202612.xlsx", "/x/project-bkn-template/v1.XLSM?download=1"]) {
		assert.equal((await parse("v202612.xlsx", path)).profile, Bkn.profile.id, path);
	}
	for(const path of ["/x/other/v202612.xlsx?folder=BKN_template", "/x/notBKN_template/v202612.xlsx",
		"/x/BKN_template-extra/v202612.xlsx", "/x/BKN_template.xlsx/v202612.xlsx", "/x/BKN_template/report.xml"]) {
		assert.notEqual((await parse("v202612.xlsx", path)).profile, Bkn.profile.id, path);
	}
	await assert.rejects(harness.Parser.run({ resource: { name: "Broken-BKN_template-v1.xlsx", content: new Uint8Array([1,2]) }, format: "xlsx",
		xlsx: { utils: {}, read() { throw Error("invalid workbook"); } } }));
	console.log("BKN comparison: named facet routing, generic fallback, idempotent install, soil equivalence and conservative differences passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
