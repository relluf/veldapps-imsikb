define(function() {
	const IMSIKB = "http://www.sikb.nl/imsikb0101";
	const IMMETINGEN = "http://www.sikb.nl/immetingen";
	const OM = "http://www.opengis.net/om/2.0";
	const SAM = "http://www.opengis.net/sampling/2.0";
	const GML = "http://www.opengis.net/gml/3.2";
	const XLINK = "http://www.w3.org/1999/xlink";
	const XSI = "http://www.w3.org/2001/XMLSchema-instance";

	function directChild(parent, namespace, name) {
		return Array.prototype.find.call(parent.childNodes, node =>
			node.nodeType === 1 && node.namespaceURI === namespace && node.localName === name) || null;
	}

	function descendants(parent, namespace, name) {
		return Array.prototype.slice.call(parent.getElementsByTagNameNS(namespace, name));
	}

	function analyticResultType(result) {
		const type = result.getAttributeNS(XSI, "type") || "";
		const separator = type.indexOf(":");
		const prefix = separator === -1 ? null : type.slice(0, separator);
		const name = separator === -1 ? type : type.slice(separator + 1);
		return result.lookupNamespaceURI(prefix) === IMMETINGEN && name === "AnalyticResultType";
	}

	function addOptional(result, name, beforeNames) {
		if(directChild(result, IMMETINGEN, name)) return false;
		const next = Array.prototype.find.call(result.childNodes, node =>
			node.nodeType === 1 && node.namespaceURI === IMMETINGEN && beforeNames.indexOf(node.localName) !== -1);
		result.insertBefore(result.ownerDocument.createElementNS(IMMETINGEN, "immetingen:" + name), next || null);
		return true;
	}

	function prepare(xml, parser, serializer) {
		parser = parser || new DOMParser();
		serializer = serializer || new XMLSerializer();
		const document = parser.parseFromString(xml, "application/xml");
		const root = document.documentElement;
		if(!root || root.namespaceURI !== IMSIKB || root.localName !== "FeatureCollectionIMSIKB0101" ||
			document.getElementsByTagName("parsererror").length ||
			descendants(document, "http://www.mozilla.org/newlayout/xml/parsererror.xml", "parsererror").length) {
			throw new Error("De BoToVa-invoer is geen geldige SIKB FeatureCollection XML.");
		}

		const metadata = directChild(root, IMSIKB, "metaData");
		const version = metadata && directChild(metadata, IMSIKB, "version");
		const versionText = version && version.textContent.trim();
		if(!/^(?:13\.[0-5]|14\.[3-9])\.0$/.test(versionText || "")) {
			throw new Error("BoToVa ondersteunt deze SIKB-versie niet: " + (versionText || "onbekend") + ".");
		}

		const stats = { removedOtherFeatures: 0, removedAnalyses: 0, removedInvalidAnalyses: 0,
			removedDanglingReferences: 0, addedLimitSymbols: 0, addedAlphanumericValues: 0 };
		const originalFeatureIds = Object.create(null);
		Array.prototype.slice.call(root.childNodes).forEach(member => {
			if(member.nodeType !== 1 || member.namespaceURI !== IMSIKB || member.localName !== "featureMember") return;
			const feature = Array.prototype.find.call(member.childNodes, node => node.nodeType === 1);
			const id = feature && feature.getAttributeNS(GML, "id");
			if(id) originalFeatureIds[id] = true;
		});
		Array.prototype.slice.call(root.childNodes).forEach(member => {
			if(member.nodeType !== 1 || member.namespaceURI !== IMSIKB || member.localName !== "featureMember") return;
			const feature = Array.prototype.find.call(member.childNodes, node => node.nodeType === 1);
			const keep = feature && ((feature.namespaceURI === IMSIKB &&
				(feature.localName === "Project" || feature.localName === "Sample")) ||
				(feature.namespaceURI === IMMETINGEN &&
				(feature.localName === "Sample" || feature.localName === "Analysis")));
			if(!keep) {
				root.removeChild(member);
				stats.removedOtherFeatures++;
			}
		});

		const samples = descendants(document, IMSIKB, "Sample").concat(descendants(document, IMMETINGEN, "Sample"));
		if(!samples.length) throw new Error("Geen analysemonsters (Sample) gevonden voor BoToVa.");
		const sampleAnalysisIds = Object.create(null);
		const referencesById = Object.create(null);
		samples.forEach(sample => descendants(sample, SAM, "relatedObservation").forEach(observation => {
			const href = observation.getAttributeNS(XLINK, "href");
			if(href && href.charAt(0) === "#") {
				const id = href.slice(1);
				sampleAnalysisIds[id] = true;
				(referencesById[id] || (referencesById[id] = [])).push(observation);
			}
		}));

		const omissions = [];
		let testableAnalyses = 0;
		descendants(document, IMMETINGEN, "Analysis").forEach(analysis => {
			const id = analysis.getAttributeNS(GML, "id");
			const member = analysis.parentNode;
			if(!member || member.namespaceURI !== IMSIKB || member.localName !== "featureMember") {
				throw new Error("Analyse " + (id || "zonder ID") + " staat niet in een SIKB featureMember.");
			}
			function omit(reason) {
				member.parentNode.removeChild(member);
				stats.removedAnalyses++;
				if(reason) {
					stats.removedInvalidAnalyses++;
					(referencesById[id] || []).forEach(reference => reference.parentNode.removeChild(reference));
				}
				omissions.push({ id: id || "zonder ID", reason: reason || "niet gekoppeld aan een Sample" });
			}
			if(!sampleAnalysisIds[id]) {
				omit();
				return;
			}

			const result = directChild(analysis, OM, "result");
			if(!result) { omit("geen resultaat"); return; }
			let valueParent = result;
			if(versionText.indexOf("14.") === 0) {
				if(!analyticResultType(result)) {
					omit("geen AnalyticResultType voor BoToVa");
					return;
				}
			} else {
				valueParent = directChild(result, IMMETINGEN, "AnalyticResult");
				// De 13.x-converter leest alleen AnalyticResult; MeasureResult bevat hier geen toetswaarde.
				if(!valueParent) return;
			}

			const numeric = directChild(valueParent, IMMETINGEN, "numericValue");
			if(!numeric || !numeric.textContent.trim()) {
				omit("geen numerieke meetwaarde");
				return;
			}
			const unit = numeric.getAttribute("uom") || "";
			if(!/^urn:immetingen:eenheid:id:[0-9]+$/i.test(unit)) {
				omit("ongeldige eenheid-URN: " + (unit || "leeg"));
				return;
			}
			testableAnalyses++;
			if(versionText.indexOf("14.") === 0) {
				if(addOptional(result, "limitSymbol", ["alphanumericValue", "uncertainty", "limits"])) stats.addedLimitSymbols++;
				if(addOptional(result, "alphanumericValue", ["uncertainty", "limits"])) stats.addedAlphanumericValues++;
			}
		});
		if(!testableAnalyses) throw new Error("Geen toetsbare analyses zijn aan analysemonsters gekoppeld.");
		const retainedFeatureIds = Object.create(null);
		Array.prototype.slice.call(root.childNodes).forEach(member => {
			if(member.nodeType !== 1 || member.namespaceURI !== IMSIKB || member.localName !== "featureMember") return;
			const feature = Array.prototype.find.call(member.childNodes, node => node.nodeType === 1);
			const id = feature && feature.getAttributeNS(GML, "id");
			if(id) retainedFeatureIds[id] = true;
		});
		Array.prototype.slice.call(root.getElementsByTagName("*")).forEach(element => {
			const href = element.getAttributeNS(XLINK, "href");
			if(!href || href.charAt(0) !== "#" || !originalFeatureIds[href.slice(1)] || retainedFeatureIds[href.slice(1)]) return;
			let relation = element;
			if(element.namespaceURI === SAM && element.localName === "relatedSamplingFeature" &&
				element.parentNode && element.parentNode.namespaceURI === SAM &&
				element.parentNode.localName === "SamplingFeatureComplex") {
				relation = element.parentNode.parentNode;
			}
			if(relation.parentNode) {
				relation.parentNode.removeChild(relation);
				stats.removedDanglingReferences++;
			}
		});

		const changed = stats.removedOtherFeatures + stats.removedAnalyses +
			stats.removedDanglingReferences + stats.addedLimitSymbols + stats.addedAlphanumericValues;
		return { xml: changed ? serializer.serializeToString(document) : xml, version: versionText, stats, omissions };
	}

	return { prepare };
});
