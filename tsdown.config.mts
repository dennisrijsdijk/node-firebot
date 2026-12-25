import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    "node-firebot": "./src/index.ts",
  },
  outDir: "./dist",
  platform: "node",
  format: [ 'esm', 'cjs' ],
  // Emit a `.js` file (Firebot expects a plain `.js` plugin file).
  outExtensions: (ctx) => ({js: ctx.format === "es" ? ".mjs" : ".cjs", dts: ".d.ts"}),
  clean: true,
  // Keep the bundle as one file.
  unbundle: false,
  // Minify, but preserve identifier names. The Firebot plugin loader relies on
  // the exported plugin object's function names (e.g. `onLoad`) staying intact.
  minify: {
    mangle: true,
    compress: true,
  },
  // Fixes `Could not resolve '../twurple-private-types'`
  deps: {
    neverBundle: ["@crowbartools/firebot-types"],
  },
  outputOptions: {
    banner: `/**!
 * @author Dennis Rijsdijk <hello@dennis.gg>
 * @module @dennisrijsdijk/node-firebot
 * @license MIT
 * @copyright Copyright (c) 2026 Dennis Rijsdijk
 */`
  },
  dts: true,
  sourcemap: true
});
