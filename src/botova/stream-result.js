define(function(require) {
	const Xml = require("veldapps-xml/index");
	const featureKinds = {
		CalculatedAnalysis: "calculated",
		TestingConclusion: "conclusion",
		ExecutedTesting: "execution"
	};
	const elementNames = {
		relatedObservation: "om:relatedObservation",
		ObservationContext: "om:ObservationContext",
		role: "om:role",
		result: "om:result",
        numericValue: "immetingen:numericValue",
        alphanumericValue: "immetingen:alphanumericValue",
        AnalyticResult: "immetingen:AnalyticResult",
        limitSymbol: "immetingen:limitSymbol",
        dateTimeTesting: "imsikb0101:dateTimeTesting",
		featureOfInterest: "om:featureOfInterest",
		physicalProperty: "immetingen:physicalProperty",
		PhysicalProperty: "immetingen:PhysicalProperty",
		parameter: "immetingen:parameter",
		identification: "immetingen:identification",
		classifiedResult: "immetingen:classifiedResult",
		testing: "imsikb0101:testing",
		ExecutedTesting: "imsikb0101:ExecutedTesting",
		testingType: "imsikb0101:testingType",
		botovaAdditions: "imsikb0101:botovaAdditions",
		BoToVaSpecific: "imsikb0101:BoToVaSpecific",
		testingMessageCode: "imsikb0101:testingMessageCode"
	};
	const attributeNames = {
		id: "gml:id",
		href: "xlink:href",
		type: "xsi:type"
	};

	function tagEnd(text, start) {
		let quote = "";
		for(let index = start; index < text.length; index++) {
			const character = text[index];
			if(quote) {
				if(character === quote) quote = "";
			} else if(character === "'" || character === '"') {
				quote = character;
			} else if(character === ">") {
				return index;
			}
		}
		throw new Error("Onvolledige XML-tag in BoToVa-resultaat");
	}

	function canonicalKey(key) {
		if(key === "#text") return key;
		const attribute = /^@_?/.test(key);
		const bare = key.replace(/^@_?/, "");
		const local = bare.split(":").pop();
		const name = attribute ? attributeNames[local] : elementNames[local];
		return name ? (attribute ? "@_" : "") + name : key;
	}

	function canonicalize(value) {
		if(Array.isArray(value)) return value.map(canonicalize);
		if(!value || typeof value !== "object") return value;
		const result = {};
		Object.keys(value).forEach(key => {
			const canonical = canonicalKey(key);
			result[canonical] = canonicalize(value[key]);
		});
		return result;
	}

	function minimalFeature(feature, kind) {
		const source = canonicalize(feature);
		const result = {};
		if(kind === "execution") {
			["@_gml:id", "imsikb0101:testingType", "imsikb0101:dateTimeTesting"].forEach(key => {
				if(source[key] !== undefined) result[key] = source[key];
			});
			return result;
		}
		["@_gml:id", "om:relatedObservation", "om:result", "om:featureOfInterest"].forEach(key => {
			if(source[key] !== undefined) result[key] = source[key];
		});
		if(kind === "calculated") {
			["immetingen:physicalProperty", "immetingen:identification"].forEach(key => {
				if(source[key] !== undefined) result[key] = source[key];
			});
		} else {
			["imsikb0101:testing", "imsikb0101:botovaAdditions"].forEach(key => {
				if(source[key] !== undefined) result[key] = source[key];
			});
		}
		return result;
	}

	function collect(text, parse) {
		parse = parse || Xml.parse;
		const calculatedAnalyses = [];
		const conclusions = [];
		const executions = [];
		const features = { calculated: calculatedAnalyses, conclusion: conclusions, execution: executions };
		let capture = null;
		let position = 0;
		while(position < text.length) {
			const start = text.indexOf("<", position);
			if(start === -1) break;
			if(text.startsWith("<!--", start)) {
				const end = text.indexOf("-->", start + 4);
				if(end === -1) throw new Error("Onvolledig XML-commentaar in BoToVa-resultaat");
				position = end + 3;
				continue;
			}
			if(text.startsWith("<![CDATA[", start)) {
				const end = text.indexOf("]]>", start + 9);
				if(end === -1) throw new Error("Onvolledige CDATA in BoToVa-resultaat");
				position = end + 3;
				continue;
			}
			if(text.startsWith("<!DOCTYPE", start)) {
				throw new Error("DOCTYPE is niet toegestaan in BoToVa-resultaten");
			}
			const end = tagEnd(text, start + 1);
			const tag = text.slice(start + 1, end).trim();
			position = end + 1;
			if(!tag || tag[0] === "?" || tag[0] === "!") continue;
			const closing = tag[0] === "/";
			const match = (closing ? tag.slice(1) : tag).match(/^[^\s/>]+/);
			if(!match) continue;
			const name = match[0];
			const local = name.split(":").pop();
			const selfClosing = !closing && /\/\s*$/.test(tag);
			if(capture) {
				if(closing) {
					capture.depth--;
					if(capture.depth === 0) {
						if(name !== capture.name) {
							throw new Error("Ongeldige XML-nesting in BoToVa-resultaat");
						}
						const parsed = parse(text.slice(capture.start, end + 1));
						const feature = parsed[capture.name];
						if(!feature) throw new Error("BoToVa-fragment kon niet worden gelezen: " + capture.name);
						features[capture.kind].push(minimalFeature(feature, capture.kind));
						capture = null;
					}
				} else if(!selfClosing) {
					capture.depth++;
				}
			} else if(!closing && featureKinds[local] && !selfClosing) {
				capture = { start: start, name: name, kind: featureKinds[local], depth: 1 };
			}
		}
		if(capture) throw new Error("Onvolledig BoToVa-resultaat: " + capture.name);
		return {
			xml: {
				"immetingen:CalculatedAnalysis": calculatedAnalyses,
				"imsikb0101:TestingConclusion": conclusions,
				"imsikb0101:ExecutedTesting": executions
			},
			stats: { calculatedAnalyses: calculatedAnalyses.length, conclusions: conclusions.length }
		};
	}

	function hasInformativeClassification(text, isInformative) {
		let position = 0;
		let conclusionDepth = 0;
		let valueStart = -1;
		while(position < text.length) {
			const start = text.indexOf("<", position);
			if(start === -1) break;
			if(text.startsWith("<!--", start)) {
				const end = text.indexOf("-->", start + 4);
				if(end === -1) throw new Error("Onvolledig XML-commentaar in BoToVa-resultaat");
				position = end + 3;
				continue;
			}
			if(text.startsWith("<![CDATA[", start)) {
				const end = text.indexOf("]]>", start + 9);
				if(end === -1) throw new Error("Onvolledige CDATA in BoToVa-resultaat");
				position = end + 3;
				continue;
			}
			if(text.startsWith("<!DOCTYPE", start)) {
				throw new Error("DOCTYPE is niet toegestaan in BoToVa-resultaten");
			}
			const end = tagEnd(text, start + 1);
			const tag = text.slice(start + 1, end).trim();
			position = end + 1;
			if(!tag || tag[0] === "?" || tag[0] === "!") continue;
			const closing = tag[0] === "/";
			const match = (closing ? tag.slice(1) : tag).match(/^[^\s/>]+/);
			if(!match) continue;
			const local = match[0].split(":").pop();
			const selfClosing = !closing && /\/\s*$/.test(tag);
			if(conclusionDepth && closing && local === "classifiedResult" && valueStart !== -1) {
				if(isInformative(text.slice(valueStart, start).trim())) return true;
				valueStart = -1;
			}
			if(!closing && local === "TestingConclusion" && !conclusionDepth && !selfClosing) {
				conclusionDepth = 1;
			} else if(conclusionDepth && !closing && !selfClosing) {
				conclusionDepth++;
			} else if(conclusionDepth && closing) {
				conclusionDepth--;
			}
			if(conclusionDepth && !closing && local === "classifiedResult" && !selfClosing) {
				valueStart = end + 1;
		}
		}
		if(conclusionDepth) throw new Error("Onvolledig BoToVa-resultaat: TestingConclusion");
		return false;
	}

	return { collect: collect, hasInformativeClassification: hasInformativeClassification };
});
