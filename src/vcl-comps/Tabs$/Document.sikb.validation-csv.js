function documentNode(root) {
	return root.up("vcl/ui/Node-closeable");
}
function resourceName(node) {
	const resource = node && node.vars(["resource"]);
	return String(resource && (resource.name || resource.uri) || "").split(/[\\/]/).pop();
}
function sourceNodeFor(root) {
	const embedded = root.vars(["document.validationSource"]);
	if(embedded && embedded.node) return embedded.node;
	const node = documentNode(root);
	const parent = node && node._parent;
	if(!parent) return null;
	const siblings = (parent._controls || []).filter(sibling => {
		if(sibling === node || !/\.xml$/i.test(resourceName(sibling))) return false;
		const control = sibling.vars(["control"]);
		const form = control && control.getForm();
		const parsed = form && form.vars(["parser-document-result"]);
		return !parsed || parsed.capabilities && parsed.capabilities.sikb === true;
	});
	const stem = resourceName(node).replace(/\.csv$/i, "").toLowerCase();
	const matching = siblings.filter(sibling => resourceName(sibling).replace(/\.xml$/i, "").toLowerCase() === stem);
	return matching.length === 1 ? matching[0] : siblings.length === 1 ? siblings[0] : null;
}
function validationTone(value) {
	const type = String(value || "").trim().toLowerCase();
	return type === "error" || type === "fout" || type === "fatal" ? "error" :
		type === "warning" || type === "waarschuwing" ? "warning" :
		type === "info" || type === "information" || type === "informatie" ? "info" : "other";
}
function escapeValidationMessage(value) {
	return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
		.replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function validationMessageLinks(text) {
	const pattern = /((?:regel|line)\s*:?[ \t]*)(\d+)(\s*,\s*(?:positie|position|kolom|column)\s*:?[ \t]*)(\d+)|_?([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/ig;
	const links = [];
	let match;
	while((match = pattern.exec(text))) {
		links.push({ index: match.index, text: match[0], search: match[5] || "",
			line: Number(match[2]) || 0, column: Number(match[4]) || 0 });
	}
	return links;
}
function validationMessageHtml(message) {
	const text = String(message || "");
	let html = "";
	let offset = 0;
	validationMessageLinks(text).forEach(link => {
		html += escapeValidationMessage(text.slice(offset, link.index));
		html += "<a class='sikb-validation-csv-source-link' href='#' data-search='" +
			link.search + "' data-line='" + link.line + "' data-column='" + link.column +
			"' style='color:#1769c2;text-decoration:underline;cursor:pointer'>" +
			escapeValidationMessage(link.text) + "</a>";
		offset = link.index + link.text.length;
	});
	return html + escapeValidationMessage(text.slice(offset));
}
function toastValidationMessage(root, message) {
	const toast = root.app().toast({
		content: "<button type='button' aria-label='Sluiten' class='sikb-validation-toast-close' " +
			"style='float:right;margin:0 0 4px 12px;cursor:pointer'>×</button>" +
			"<div style='overflow-wrap:anywhere;white-space:normal'>" +
			validationMessageHtml(message) + "</div>",
		timeout: false,
		classes: "fade glassy"
	});
	const node = toast.element.getNode();
	node.style.maxWidth = "350px";
	node.style.boxSizing = "border-box";
	toast.element.on("click", evt => {
		let target = evt.target;
		while(target && target !== node && !(target.classList &&
			(target.classList.contains("sikb-validation-toast-close") ||
				target.classList.contains("sikb-validation-csv-source-link")))) {
			target = target.parentNode;
		}
		if(!target || target === node) return;
		if(target.classList.contains("sikb-validation-toast-close")) return toast.close();
		evt.preventDefault();
		openValidationSource(root, target.dataset.search || null, undefined,
			target.dataset.line, target.dataset.column);
	});
	return toast;
}
function renderValidationType(cell, value, column) {
	const label = String(value === null || value === undefined ? "" : value);
	const badge = cell.ownerDocument.createElement("span");
	badge.className = "sikb-validation-csv-type " + validationTone(label);
	badge.textContent = label;
	cell.textContent = "";
	cell.appendChild(badge);
	cell.title = label;
	column.autoWidth(label + "  ", cell);
}
function renderValidationLink(cell, value, kind) {
	const text = String(value === null || value === undefined ? "" : value);
	const links = kind === "group" ? (text ? [{ index: 0, text: text }] : []) : validationMessageLinks(text);
	let offset = 0;
	cell.textContent = "";
	links.forEach(target => {
		cell.appendChild(cell.ownerDocument.createTextNode(text.slice(offset, target.index)));
		const link = cell.ownerDocument.createElement("a");
		link.className = "sikb-validation-csv-source-link";
		link.href = "#";
		link.textContent = target.text;
		if(kind === "group") link.dataset.group = target.text;
		else {
			link.dataset.search = target.search;
			link.dataset.line = String(target.line);
			link.dataset.column = String(target.column);
			link.dataset.message = text;
		}
		cell.appendChild(link);
		offset = target.index + target.text.length;
	});
	cell.appendChild(cell.ownerDocument.createTextNode(text.slice(offset)));
	cell.title = text;
}
function selectValidationGroup(sourceForm, group) {
	const data = sourceForm && sourceForm.qs && sourceForm.qs("#tab-data");
	if(!data) return false;
	data.setSelected(true);
	const entity = String(group || "").trim().split(":").pop();
	if(!entity || entity === "xml-bestand") return true;
	const alphaview = sourceForm.qs("#alphaview");
	const tabs = alphaview && alphaview.qs && alphaview.qs("#tabs");
	const tab = tabs && (tabs._controls || []).find(candidate =>
		String(candidate.vars("key") || "").toLowerCase() === entity.toLowerCase());
	if(!tab) return false;
	tab.setSelected(true);
	return true;
}
function openValidationSource(root, search, group, line, column) {
	const sourceNode = sourceNodeFor(root);
	if(!sourceNode) return false;
	let parent = sourceNode._parent;
	while(parent) {
		if(parent.setExpanded instanceof Function) parent.setExpanded(true);
		parent = parent._parent;
	}
	sourceNode.makeVisible && sourceNode.makeVisible();
	const tree = sourceNode.getTree && sourceNode.getTree();
	if(tree && tree.setSelection) tree.setSelection([sourceNode]);
	const sourceControl = sourceNode.vars("control") ||
		sourceNode.apply("vcl/ui/Node.getControl", [sourceNode.scope()]);
	const context = {
		vars(path) {
			return path[0] === "sikb.validation.sourceNode" ? sourceNode : sourceControl.getForm();
		}
	};
	const loadedForm = sourceControl.getForm();
	if(!(loadedForm && (group !== undefined ||
		loadedForm.vars(["sikb.validation.openSource"])))) sourceControl.forceLoad();
	const navigate = attempts => {
		const sourceForm = sourceControl.getForm();
		if(group !== undefined && selectValidationGroup(sourceForm, group)) return true;
		const open = sourceForm && sourceForm.vars(["sikb.validation.openSource"]);
		if(group === undefined && open instanceof Function) return open(context, Number(line) || 0, Number(column) || 0, search);
		if(attempts <= 0) return false;
		window.setTimeout(() => navigate(attempts - 1), 50);
		return true;
	};
	return navigate(200);
}
function openValidationLink(root, evt) {
	let target = evt && evt.target;
	while(target && !(target.classList && target.classList.contains("sikb-validation-csv-source-link"))) {
		target = target.parentNode;
	}
	if(!target) return false;
	if(!sourceNodeFor(root)) return false;
	evt.preventDefault();
	if(target.dataset.search || target.dataset.line) toastValidationMessage(root, target.dataset.message);
	return openValidationSource(root, target.dataset.search || null, target.dataset.group,
		target.dataset.line, target.dataset.column);
}
function enhanceValidationCsvData(root) {
	const alphaview = root.qs("#alphaview");
	if(!alphaview) return;
	const attach = container => {
		const list = container.qs("#list");
		if(!list || list.vars(["sikb.validationCsv.enhanced"])) return;
		list.vars("sikb.validationCsv.enhanced", true);
		list.chain("onColumnRenderCell", function(cell, value, column, row, source, original) {
			const attribute = column.getAttribute();
			const result = this.inherited(arguments);
			const text = original !== undefined ? original : value;
			if(attribute === "Melding" && !this.vars(["sikb.validationCsv.rowsRefreshed"])) {
				this.vars("sikb.validationCsv.rowsRefreshed", true);
				// Reproduce the List refresh triggered by a hide/show after its first paint.
				const nextFrame = callback => window.requestAnimationFrame ?
					window.requestAnimationFrame(callback) : window.setTimeout(callback, 16);
				nextFrame(() => nextFrame(() => {
					if(this._node && this._node.clientWidth) this._body.rowHeightChanged();
				}));
			}
			if(attribute === "Type") {
				renderValidationType(cell, text, column);
				return false;
			}
			if(sourceNodeFor(root) && attribute === "Groep" && String(text).trim().toUpperCase() !== "XSD") {
				renderValidationLink(cell, text, "group");
				return false;
			}
			if(sourceNodeFor(root) && attribute === "Melding") {
				renderValidationLink(cell, text, "message");
				return false;
			}
			return result;
		});
		list.chain("onClick", function(evt) {
			return openValidationLink(root, evt) ? false : this.inherited(arguments);
		});
		list.chain("onDblClick", function(evt) {
			return openValidationLink(root, evt) ? false : this.inherited(arguments);
		});
		if(list.render_ instanceof Function) list.render_(true);
	};
	if(alphaview.qs("#list")) attach(alphaview);
	else alphaview.once("container-ready", attach);
}
function activateValidationCsvFacet(action) {
	const root = action.up("Tabs<Document>:root") || action.up(":root");
	root.vars("document.facet", "sikb/validatieresultaat/csv");
	root.vars("document.getSpecificFacet", null);
	root.vars("document.applySpecificFacet", null);
}

[["./Tabs<Document.csv>"], {
	vars: {
		document: {
			"activate-facet": activateValidationCsvFacet,
			activateParsed: enhanceValidationCsvData
		}
	},
	css: {
		"#alphaview .sikb-validation-csv-type": "display:inline-block;padding:1px 8px;border-radius:999px;color:white;font-size:11px;font-weight:700;line-height:1.5;white-space:nowrap;",
		"#alphaview .sikb-validation-csv-type.error": "background:#b42318;",
		"#alphaview .sikb-validation-csv-type.warning": "background:#c56b09;",
		"#alphaview .sikb-validation-csv-type.info": "background:#1769c2;",
		"#alphaview .sikb-validation-csv-type.other": "background:#64748b;",
		"#alphaview .sikb-validation-csv-source-link": "color:#1769c2;text-decoration:underline;text-underline-offset:2px;cursor:pointer;",
		"#alphaview .{ListRow}.selected .sikb-validation-csv-source-link": "color:white;"
	}
}];
