/**
 * Replaces `import.meta.env` with a plain object while running Jest.
 *
 * Vite injects `import.meta.env` at build time, but Babel leaves the syntax
 * untouched. That is invalid inside CommonJS test bundles, so the shared
 * Babel config swaps it for an object containing the env vars tests care
 * about (only `VITE_BROWSER` is read by the app).
 */
module.exports = function importMetaEnvPlugin({ types: t }) {
  const env = {
    VITE_BROWSER: process.env.VITE_BROWSER || 'chrome',
  };

  const envProperties = Object.entries(env).map(([key, value]) =>
    t.objectProperty(t.stringLiteral(key), t.stringLiteral(String(value)))
  );

  return {
    name: 'tabquest-import-meta-env',
    visitor: {
      MemberExpression(path) {
        const { node } = path;
        if (
          node.computed ||
          node.object.type !== 'MetaProperty' ||
          node.object.meta.name !== 'import' ||
          node.object.property.name !== 'meta' ||
          node.property.type !== 'Identifier' ||
          node.property.name !== 'env'
        ) {
          return;
        }

        path.replaceWith(t.objectExpression(envProperties.map((prop) => t.cloneNode(prop))));
      },
    },
  };
};
