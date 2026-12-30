import { readFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { URL } from "node:url";
import { build } from "esbuild";

const packageJson = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

await rm("dist", { recursive: true, force: true });

await build({
  entryPoints: ["src/server.ts"],
  outfile: "dist/server.js",
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  sourcemap: true,
  // Bundle workspace TypeScript; installed runtime dependencies stay external.
  external: Object.keys(packageJson.dependencies).filter((name) => name !== "schemas-types"),
});
