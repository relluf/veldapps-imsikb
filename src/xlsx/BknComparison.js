define(function(require) {
	const XlsxDocument = require("bxv/xlsx/Document");
	const facetUri = "veldapps-imsikb/Tabs<Document.xlsx.bkn-template>";
	const profileId = "veldapps-imsikb/profiles/xlsx/bkn-template";
	function matchesName(name) {
		const marker = /-BKN_template-v?[0-9]+(?:\s*\([0-9]+\))?\.(?:xlsx|xlsm|xls)$/i;
		return marker.test(String(name || "").split(/[?#]/)[0]);
	}
	function matchesUri(uri) {
		const parts = String(uri || "").split(/[?#]/)[0].split("/").map(part => {
			try { return decodeURIComponent(part); } catch(error) { return part; }
		});
		const name = parts.pop() || "";
		return /\.(?:xlsx|xlsm|xls)$/i.test(name) && parts.some(part =>
			/(?:^|[-_. ])BKN[_-]template$/i.test(part));
	}
	function matchesDocument(document, context) {
		const info = document && document.spreadsheet && document.spreadsheet.info;
		return !!(info && (matchesName(info[0] && info[0].name) || document.profile === profileId ||
			matchesUri(context && context.resource && context.resource.uri)));
	}
	function soilColumnGroup(sheet) {
		if(!sheet) return null;
		const matches = [];
		sheet.rows.forEach(row => {
			const columns = [[], [], [], []];
			for(let index = 0; index < row.cells.length; index += 5) {
				if(row.cells[index + 1] !== "s" || row.cells[index + 4] != null) continue;
				const header = String(row.cells[index + 2]).toLowerCase().replace(/[\s_]+/g, "");
				const role = header === "grondsoort" ? 0 : /^toevoeging[123]$/.test(header) ? Number(header.slice(-1)) : -1;
				if(role !== -1) columns[role].push(row.cells[index]);
			}
			if(columns.every(items => items.length === 1)) {
				matches.push({ header: row.index, columns: columns.map(items => items[0]) });
			}
		});
		return matches.length === 1 ? matches[0] : null;
	}
	function soilText(value) {
		let text = value.toLowerCase().trim().replace(/\s+/g, " ")
			.replace(/(?:\s*\(urn:[^()\s]+\))+$/i, "").trim();
		const coded = /^([a-z][a-z0-9.+-]{0,15})\s+\(([^()]+)\)$/.exec(text);
		if(coded && (coded[1].length === 1 || /[0-9]/.test(coded[1]))) text = coded[2].trim();
		return text;
	}
	function soilDescription(row, indices) {
		const ground = indices[0];
		if(ground === -1) return null;
		const parts = soilText(row.cells[ground + 2]).split(" ");
		const soil = parts.shift();
		if(!/^(zand|klei|leem|veen|grind|silt|löss)$/.test(soil)) return null;
		for(let role = 1; role < indices.length; role++) {
			if(indices[role] !== -1) {
				const text = soilText(row.cells[indices[role] + 2]);
				if(text) parts.push(...text.split(" "));
			}
		}
		const modifiers = [];
		for(let index = 0; index < parts.length; index += 2) {
			if(!/^(uiterst|sterk|matig|zwak)$/.test(parts[index]) ||
					!/^(siltig|zandig|kleiig|grindig|humeus|venig)$/.test(parts[index + 1])) return null;
			modifiers.push(parts[index] + " " + parts[index + 1]);
		}
		return soil + "|" + modifiers.sort().join("|");
	}
	function sameSoilDescription(left, right, group) {
		const indices = row => group.columns.map(column => {
			for(let index = 0; index < row.cells.length; index += 5) {
				if(row.cells[index] === column) return index;
			}
			return -1;
		});
		const leftIndices = indices(left), rightIndices = indices(right);
		for(let role = 0; role < group.columns.length; role++) {
			const a = leftIndices[role], b = rightIndices[role];
			if(a !== -1 && (left.cells[a + 1] !== "s" || typeof left.cells[a + 2] !== "string" || left.cells[a + 4] != null)) return false;
			if(b !== -1 && (right.cells[b + 1] !== "s" || typeof right.cells[b + 2] !== "string" || right.cells[b + 4] != null)) return false;
		}
		const a = soilDescription(left, leftIndices), b = soilDescription(right, rightIndices);
		return a !== null && a === b;
	}
	function prepare(current, reference) {
		const a = soilColumnGroup(current), b = soilColumnGroup(reference);
		if(!a || !b || a.header !== b.header || !a.columns.every((column, index) => column === b.columns[index])) return null;
		return (left, right, index) => index > a.header && sameSoilDescription(left, right, a) ? a.columns : [];
	}
	function available(current, reference) {
		if(!namedPair(current, reference)) return false;
		return XlsxDocument.worksheetPairs(current, reference).some(pair => soilColumnGroup(pair.current) && soilColumnGroup(pair.reference));
	}
	function namedPair(current, reference) {
		return matchesDocument(current) || matchesDocument(reference);
	}
	function cellIndex(row, column) {
		for(let index = 0; index < row.cells.length; index += 5) if(row.cells[index] === column) return index;
		return -1;
	}
	function schema(sheet) {
		if(!sheet) return null;
		const candidates = [];
		sheet.rows.forEach(row => {
			const headers = [];
			for(let index = 0; index < row.cells.length; index += 5) {
				if(row.cells[index + 1] !== "s" || row.cells[index + 4] != null) continue;
				const label = row.cells[index + 2];
				if(typeof label !== "string" || !label.trim()) continue;
				const key = label.toLowerCase().replace(/[\s_]+/g, "");
				const depth = /^(van|tot)(cm|m)mv(wl)?$/.exec(key);
				headers.push({ column: row.cells[index], label, key,
					role: depth ? depth[1] : /^(boornaam|meetpunt|meetpuntnaam)$/.test(key) ? "point" : key,
					scale: depth && depth[2] === "cm" ? 100 : 1, basis: depth ? (depth[3] ? "mv-wl" : "mv") : null });
			}
			const one = role => {
				const found = headers.filter(header => header.role === role);
				return found.length === 1 ? found[0] : null;
			};
			const point = one("point"), from = one("van"), to = one("tot");
			const sample = one("mengmonster") || one("deelmonster");
			if(!point || !from || !to || from.basis !== to.basis || (!sample && !one("grondsoort"))) return;
			if(new Set(headers.map(header => header.key)).size !== headers.length) return;
			candidates.push({ header: row.index, headers, point, from, to,
				mengmonster: one("mengmonster"), deelmonster: one("deelmonster"), kind: sample ? "sample" : "field" });
		});
		return candidates.length === 1 ? candidates[0] : null;
	}
	function coordinateColumns(sheet) {
		const structure = schema(sheet);
		if(!structure) return null;
		// BKN X/Y are projected coordinates in metres, distinct from depth and height fields.
		const x = structure.headers.find(header => header.key === "x");
		const y = structure.headers.find(header => header.key === "y");
		return x && y ? { header: structure.header, columns: [x.column, y.column] } : null;
	}
	function coordinatesAvailable(current, reference) {
		if(!namedPair(current, reference)) return false;
		return XlsxDocument.worksheetPairs(current, reference).some(pair => coordinateColumns(pair.current) && coordinateColumns(pair.reference));
	}
	function prepareCoordinateTolerance(current, reference) {
		const a = coordinateColumns(current), b = coordinateColumns(reference);
		if(!a || !b || a.header !== b.header || !a.columns.every((column, index) => column === b.columns[index])) return null;
		return (column, row) => row > a.header && a.columns.includes(column) ? 0.01 : null;
	}
	function identityValue(row, field, numeric) {
		const index = cellIndex(row, field.column);
		if(index === -1) return null;
		const type = row.cells[index + 1], value = row.cells[index + 2];
		if(numeric) {
			if(type === "n" && Number.isFinite(value)) return value / field.scale;
			if(type === "s" && typeof value === "string" && /^-?(?:[0-9]+(?:[.,][0-9]+)?|[.,][0-9]+)$/.test(value.trim())) {
				return Number(value.trim().replace(",", ".")) / field.scale;
			}
			return null;
		}
		if(type === "s" && typeof value === "string" && value.trim()) return value.trim();
		return type === "n" && Number.isFinite(value) ? String(value) : null;
	}
	function records(sheet, structure, sampleRoles) {
		const result = new Map();
		for(const row of sheet.rows) {
			if(row.index <= structure.header) continue;
			let populated = false;
			for(let index = 0; index < row.cells.length; index += 5) {
				if(row.cells[index + 4] != null || (row.cells[index + 2] !== "" && row.cells[index + 2] != null)) populated = true;
			}
			if(!populated) continue;
			const point = identityValue(row, structure.point, false);
			const from = identityValue(row, structure.from, true), to = identityValue(row, structure.to, true);
			let sample = "", role = "";
			if(structure.kind === "sample") {
				role = sampleRoles.find(name => identityValue(row, structure[name], false) !== null);
				sample = role ? identityValue(row, structure[role], false) : null;
			}
			if(point === null || from === null || to === null || sample === null) return null;
			const key = JSON.stringify([point, role, sample, structure.from.basis, from, to]);
			const label = point + (sample ? " · " + sample : "") + " · " + from + "–" + to + " m";
			if(!result.has(key)) result.set(key, { key, label, rows: [] });
			result.get(key).rows.push(row);
		}
		return result;
	}
	function compareRecords(current, reference, options, api) {
		const baseline = api.compare(current, reference, options);
		const currentSheets = new Map(current.spreadsheet.worksheets.map(sheet => [sheet.name, sheet]));
		const referenceSheets = new Map(reference.spreadsheet.worksheets.map(sheet => [sheet.name, sheet]));
		return baseline.map(result => {
			const left = currentSheets.get(result.currentName === undefined ? result.name : result.currentName);
			const right = referenceSheets.get(result.referenceName === undefined ? result.name : result.referenceName);
			if(!left || !right) return result;
			const a = schema(left), b = schema(right);
			const fallback = code => Object.assign({}, result, { notices: [code] });
			if(!a || !b || a.header !== b.header || a.kind !== b.kind) return fallback("records-unknown-structure");
			if(a.from.basis !== b.from.basis) return fallback("records-incompatible-depth");
			const sampleRoles = ["mengmonster", "deelmonster"].filter(role => a[role] && b[role]);
			if(a.kind === "sample" && !sampleRoles.length) return fallback("records-incomplete-identity");
			const leftRecords = records(left, a, sampleRoles), rightRecords = records(right, b, sampleRoles);
			if(!leftRecords || !rightRecords) return fallback("records-incomplete-identity");
			const columnKey = header => header.role === "point" ? "@point" :
				header.role === "van" || header.role === "tot" ? "@" + header.role : header.key;
			const columns = new Map();
			a.headers.forEach(header => columns.set(columnKey(header), { left: header, right: null }));
			b.headers.forEach(header => {
				const key = columnKey(header);
				if(columns.has(key)) columns.get(key).right = header;
				else columns.set(key, { left: null, right: header });
			});
			const fields = Array.from(columns.values());
			const supportedColumns = (sheet, structure) => sheet.rows.every(row => row.index <= structure.header ||
				row.cells.every((value, index) => index % 5 || structure.headers.some(header => header.column === value)));
			if(!supportedColumns(left, a) || !supportedColumns(right, b)) return fallback("records-unknown-structure");
			const pairs = [];
			const keys = new Set([...leftRecords.keys(), ...rightRecords.keys()]);
			keys.forEach(key => {
				const x = leftRecords.get(key), y = rightRecords.get(key);
				const currentRows = x ? x.rows : [], referenceRows = y ? y.rows : [];
				const ambiguous = currentRows.length > 1 || referenceRows.length > 1;
				const record = { id: key, label: (x || y).label,
					status: ambiguous ? "ambiguous" : !x ? "only-reference" : !y ? "only-current" : "matched",
					currentRows: currentRows.map(row => row.index + 1), referenceRows: referenceRows.map(row => row.index + 1) };
				if(ambiguous) {
					currentRows.forEach(row => pairs.push({ left: row, right: null, record }));
					referenceRows.forEach(row => pairs.push({ left: null, right: row, record }));
				} else pairs.push({ left: currentRows[0], right: referenceRows[0], record });
			});
			const aligned = side => {
				const header = { index: 0, cells: [] };
				fields.forEach((field, column) => header.cells.push(column, "s", (field.left || field.right).label, undefined, undefined));
				const rows = [header].concat(pairs.map((pair, index) => {
					const row = { index: index + 1, cells: [] }, source = pair[side];
					if(!source) return row;
					fields.forEach((field, column) => {
						const descriptor = field[side];
						if(!descriptor) return;
						const offset = cellIndex(source, descriptor.column);
						if(offset === -1) return;
						row.cells.push(column, source.cells[offset + 1], source.cells[offset + 2], source.cells[offset + 3], source.cells[offset + 4]);
						if(source.numberFormats && source.numberFormats[descriptor.column]) {
							if(!row.numberFormats) row.numberFormats = {};
							row.numberFormats[column] = source.numberFormats[descriptor.column];
						}
					});
					return row;
				}));
				return { spreadsheet: { worksheets: [{ name: result.name, visibility: "visible", rows }] } };
			};
			const differences = api.compare(aligned("left"), aligned("right"), options)[0].differences.map(item => {
				const address = /^([A-Z]+)([0-9]+)$/.exec(item.address);
				let column = 0;
				for(const letter of address[1]) column = column * 26 + letter.charCodeAt(0) - 64;
				const pair = pairs[Number(address[2]) - 2], field = fields[column - 1];
				const currentAddress = pair.left && field.left ? api.columnName(field.left.column) + (pair.left.index + 1) : null;
				const referenceAddress = pair.right && field.right ? api.columnName(field.right.column) + (pair.right.index + 1) : null;
				// Equal physical depth identity may use different explicit units; keep type/formula differences.
				if(pair.left && pair.right && field.left && field.right && field.left.basis && field.right.basis &&
						item.current && item.reference && item.current.type === "n" && item.reference.type === "n" &&
						field.left.scale !== field.right.scale && item.current.formula === item.reference.formula &&
						identityValue(pair.left, field.left, true) === identityValue(pair.right, field.right, true)) return null;
				return Object.assign({}, item, { address: currentAddress || referenceAddress, currentAddress, referenceAddress, record: pair.record });
			}).filter(Boolean);
			const prefix = result.differences.filter(item => Number(item.address.match(/[0-9]+$/)[0]) <= a.header + 1);
			return Object.assign({}, result, { differences: prefix.concat(differences), notices: [],
				alignment: {
					rows: Array.from({ length: a.header + 1 }, (_, index) => ({ current: index, reference: index })).concat(
						pairs.map(pair => ({ current: pair.left ? pair.left.index : null, reference: pair.right ? pair.right.index : null, record: pair.record }))),
					columns: fields.map(field => ({ current: field.left ? field.left.column : null, reference: field.right ? field.right.column : null }))
				}
			});
		});
	}
	return {
		id: "bkn-soil-descriptions",
		matchesName, available, prepare, namedPair, compareRecords, coordinatesAvailable, prepareCoordinateTolerance,
		profile: {
			id: profileId,
			match(parsed, context) { return matchesDocument(parsed, context); },
			interpret() { return { facetUri }; }
		}
	};
});
