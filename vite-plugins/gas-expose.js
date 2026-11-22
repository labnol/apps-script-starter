/**
 * Author: Amit Agarwal (amit@labnol.org)
 * Append top-level function declarations so Apps Script can call the IIFE exports.
 * @returns {import('vite').Plugin}
 */
const viteExposeGasFunctions = () => {
  let globalName;

  return {
    name: 'vite-expose-gas-functions',
    apply: 'build',
    configResolved(config) {
      const { lib } = config.build;
      const formats = lib?.formats ?? [];
      if (!formats.includes('iife') || !lib?.name) {
        this.error('Set build.lib.name and include "iife" in build.lib.formats.');
      }
      globalName = lib.name;
    },
    generateBundle(_options, bundle) {
      const entry = Object.values(bundle).find((chunk) => chunk.type === 'chunk' && chunk.isEntry);
      if (!entry) return;

      const names = [];
      for (const name of entry.exports) {
        if (/^[A-Za-z_$][\w$]*$/.test(name) && name !== 'default') names.push(name);
        else this.warn(`Skipped "${name}" because it cannot be a global function.`);
      }

      if (names.length === 0) {
        this.warn('The bundle has no functions for Apps Script to call.');
        return;
      }

      const wrappers = names
        .map((name) => `function ${name}(...args) { return ${globalName}.${name}(...args); }`)
        .join('\n');
      entry.code += `\n\n${wrappers}`;
    },
  };
};

export default viteExposeGasFunctions;
