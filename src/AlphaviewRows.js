define(function() {

	const RESOLVED = "@_xlink:href-resolved";
	const HREF_KEYS = ["@_xlink:href", "@xlink:href", "xlink:href"];
	const RESOLVED_KEYS = [RESOLVED, "@xlink:href-resolved", "xlink:href-resolved"];
	const object = value => value && typeof value === "object" && !Array.isArray(value) &&
		!(value instanceof Date);
	const firstValue = (value, keys) => {
		for(const key of keys) {
			if(Object.prototype.hasOwnProperty.call(value, key)) {
				const item = value[key];
				if(item != null) return item;
			}
		}
	};
	const create = resolve => {
		const references = new WeakMap();
		const rows = new WeakMap();
		const arrays = new WeakMap();
		const targets = new Map();
		const reference = value => {
			if(!object(value)) return value;
			if(references.has(value)) return references.get(value);

			let target = firstValue(value, RESOLVED_KEYS);
			const href = firstValue(value, HREF_KEYS);
			if(!target && typeof href === "string" && href.charAt(0) === "#") {
				if(!targets.has(href)) targets.set(href, resolve(href) || null);
				target = targets.get(href);
			}
			let result = value;
			if(target && (!Object.prototype.propertyIsEnumerable.call(value, RESOLVED) ||
					value[RESOLVED] !== target)) {
				result = Object.assign({}, value);
				result[RESOLVED] = target;
			}
			references.set(value, result);
			references.set(result, result);
			return result;
		};
		const row = value => {
			if(!object(value)) return value;
			if(rows.has(value)) return rows.get(value);

			let result = reference(value);
			// Only immediate cell values are prepared; deeper objects wait for their own table.
			Object.keys(value).forEach(key => {
				if(key === "_" || RESOLVED_KEYS.includes(key)) return;
				const cell = reference(value[key]);
				if(cell !== value[key]) {
					if(result === value) result = Object.assign({}, value);
					result[key] = cell;
				}
			});
			rows.set(value, result);
			rows.set(result, result);
			return result;
		};
		return values => {
			if(!Array.isArray(values) || !values.length) return values;
			const cached = arrays.get(values);
			if(cached && cached.source.length === values.length &&
					cached.source.every((value, index) => value === values[index])) return cached.result;
			const mapped = values.map(row);
			const result = mapped.some((value, index) => value !== values[index]) ? mapped : values;
			arrays.set(values, { source: values.slice(), result: result });
			if(result !== values) arrays.set(result, { source: result.slice(), result: result });
			return result;
		};
	};

	return { create: create };
});
