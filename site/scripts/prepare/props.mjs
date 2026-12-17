// Reads the props of every exported React component in lib/aura (the copied registry items)
// with react-docgen-typescript: name, type, default and the JSDoc description. Props a
// component only inherits from React's DOM types are left out; the page says they pass through.
import docgen from "react-docgen-typescript";
import { join } from "node:path";

const OPTIONS = {
  savePropValueAsString: true,
  shouldExtractLiteralValuesFromEnum: false,
  shouldRemoveUndefinedFromOptional: true,
  propFilter: (prop) => !prop.parent?.fileName.includes("node_modules"),
};

/** "Defaults to `20`." (or "Defaults to the largest value.") when docgen found no default in the code. */
const fromDescription = (text) => /Defaults to (`[^`]+`|[^.]+)/.exec(text)?.[1]?.replaceAll("`", "").trim() ?? null;

export function readProps(tsconfig, dir, files) {
  const parser = docgen.withCustomConfig(tsconfig, OPTIONS);
  const out = {};
  for (const doc of parser.parse(files.map((file) => join(dir, file)))) {
    const props = Object.values(doc.props)
      .map((prop) => ({
        name: prop.name,
        type: prop.type.raw ?? prop.type.name,
        default: prop.defaultValue?.value ?? fromDescription(prop.description),
        required: prop.required,
        description: prop.description,
      }))
      .sort((a, b) => Number(b.required) - Number(a.required));
    out[doc.displayName] = { description: doc.description, file: doc.filePath.split("/").pop(), props };
  }
  return out;
}
