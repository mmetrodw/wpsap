export function generateCssVariables(obj, prefix = '') {
  const result = {};
  for (const key in obj) {
    const value = obj[key];
    const varName = prefix ? `--${prefix}-${key}` : `--${key}`;
    if (typeof value === 'object') {
      Object.assign(result, generateCssVariables(value, prefix ? `${prefix}-${key}` : key));
    } else {
      result[varName] = value;
    }
  }
  return result;
};

export default generateCssVariables;