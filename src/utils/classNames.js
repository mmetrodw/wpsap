const classNames = (baseClass, conditions = {}) => {
	const base = Array.isArray(baseClass)
		? baseClass.filter(Boolean)
		: typeof baseClass === 'string'
			? [baseClass]
			: [];

	const extra = Object.keys(conditions).filter(
		key => Boolean(conditions[key])
	);

	return [...base, ...extra].join(' ');
};

export default classNames;
