// Turns `<Example demo="agent/sizes" />` (also <Stage> and <Playground>) into the same element
// with the demo rendered inside it:
//
//   import Demo0 from "<site>/demos/agent/sizes.tsx"
//   <Example demo="agent/sizes"><Demo0 /></Example>
//
// The kit component reads the same file's text for its Code tab, so the preview and the code
// shown are one file and cannot drift. A missing demo fails the build with its path.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DEMOS = fileURLToPath(new URL("../../demos/", import.meta.url));
const HOSTS = new Set(["Stage", "Example", "Playground"]);

const importNode = (name, path) => ({
  type: "mdxjsEsm",
  value: `import ${name} from ${JSON.stringify(path)}`,
  data: {
    estree: {
      type: "Program",
      sourceType: "module",
      body: [
        {
          type: "ImportDeclaration",
          specifiers: [{ type: "ImportDefaultSpecifier", local: { type: "Identifier", name } }],
          source: { type: "Literal", value: path, raw: JSON.stringify(path) },
        },
      ],
    },
  },
});

function visit(node, found) {
  if ((node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") && HOSTS.has(node.name)) {
    const demo = node.attributes.find((a) => a.type === "mdxJsxAttribute" && a.name === "demo");
    if (demo && typeof demo.value === "string") found.push({ node, demo: demo.value });
  }
  for (const child of node.children ?? []) visit(child, found);
}

export default function remarkDemos() {
  return (tree, file) => {
    const found = [];
    visit(tree, found);
    found.forEach(({ node, demo }, i) => {
      const path = `${DEMOS}${demo}.tsx`;
      if (!existsSync(path)) throw new Error(`${file.path}: <${node.name} demo="${demo}"> has no file at demos/${demo}.tsx`);
      const name = `AuraDemo${i}`;
      tree.children.unshift(importNode(name, path));
      node.children = [{ type: "mdxJsxFlowElement", name, attributes: [], children: [] }];
    });
  };
}
