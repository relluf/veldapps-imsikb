function renderLogType(cell, value, column) {
	const label = value === null || value === undefined ? "" : String(value);
	if(!label) return;
	const severity = label.trim().toUpperCase();
	const color = severity === "ATTENTION" ? "attention" :
		severity === "ERROR" ? "error" :
		severity === "SUCCESS" ? "success" : "other";
	const pill = document.createElement("span");
	pill.className = "sikb-log-type-pill " + color;
	pill.textContent = label;
	cell.textContent = "";
	cell.appendChild(pill);
	cell.title = label;
	column.autoWidth(label + "  ", cell);
	return false;
}

function enhanceLogData(root) {
	const alphaview = root.qs("#alphaview");
	if(!alphaview) return;
	const enhanceList = list => {
		if(!list || list.vars(["sikb.log.enhanced"])) return;
		list.vars("sikb.log.enhanced", true);
		list.override("getFrozenColumnWidth", function(column) {
			if(column._node) {
				const measured = column._node.getBoundingClientRect().width;
				if(measured) return measured;
			}
			return (typeof column.getWidth === "function" && column.getWidth()) ||
				parseFloat(column._rule && column._rule.style.width) || 0;
		});
		const onColumnInit = list.vars(["autoColumns.onColumnInit"]);
		list.vars("autoColumns.onColumnInit", function(column) {
			if(typeof onColumnInit === "function") onColumnInit.call(this, column);
			if(column.getAttribute() === "LogType") {
				column.setIndex(0);
				this.setFrozenColumns(1);
			}
		});
		const logTypeColumn = list.getColumns().find(column => column.getAttribute() === "LogType");
		if(logTypeColumn) {
			if(logTypeColumn.getIndex() !== 0) logTypeColumn.setIndex(0);
			list.setFrozenColumns(1);
		}
		list.chain("onColumnRenderCell", function(cell, value, column) {
			if(column.getAttribute() !== "LogType") return this.inherited(arguments);
			return renderLogType(cell, value, column) === false ? false : this.inherited(arguments);
		});
		if(list.render_ instanceof Function) list.render_(true);
	};
	const attach = container => {
		if(container.vars(["sikb.log.containerEnhanced"])) return;
		container.vars("sikb.log.containerEnhanced", true);
		// Drill-down creates fresh Lists owned by the same Alphaview container.
		container.override("insertComponent", function(component) {
			const result = this.inherited(arguments);
			if(typeof component.getColumns === "function") {
				Promise.resolve().then(() => {
					if(component._owner === container) enhanceList(component);
				});
			}
			return result;
		});
		container.qsa("vcl/ui/List").forEach(enhanceList);
	};
	const list = alphaview.qs("#list");
	if(list) attach(list.getOwner());
	else alphaview.once("container-ready", attach);
}

[["./Tabs<Document.xml>"], {
	vars: {
		document: {
			activateParsed: enhanceLogData
		}
	},
	css: {
		"#alphaview .sikb-log-type-pill": "display:inline-block;padding:1px 8px;border-radius:999px;color:#fff;font-size:11px;font-weight:700;line-height:1.5;white-space:nowrap;vertical-align:middle;",
		"#alphaview .sikb-log-type-pill.attention": "background:#c56b09;",
		"#alphaview .sikb-log-type-pill.error": "background:#b42318;",
		"#alphaview .sikb-log-type-pill.success": "background:#238636;",
		"#alphaview .sikb-log-type-pill.other": "background:#64748b;"
	}
}];
