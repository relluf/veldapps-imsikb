define(function() {

	function matches(text, ctx) {
		const resource = ctx && ctx.resource || {};
		const name = resource.name || resource.naam || resource.uri || resource.id ||
			ctx && ctx.meta && ctx.meta.name || "";
		const filename = String(name).split(/[?#]/, 1)[0].split(/[\\/]/).pop();
		if(!/-log-/i.test(filename) || !/\.xml$/i.test(filename)) return false;

		return /^\uFEFF?\s*(?:<\?xml\b[\s\S]*?\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<ArrayOfLogRecord(?:\s[^>]*)?>\s*<LogRecord(?:\s|>|\/>)/.test(String(text || ""));
	}

	return { matches: matches };
});
