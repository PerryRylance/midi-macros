import { copyFileSync } from "node:fs";
import { defineConfig } from "vite";
import { dts } from "rolldown-plugin-dts";

// NB: The build runs in two passes (see "build" in package.json), rolldown-plugin-dts can only bundle
// declarations alongside ESM output. The default pass emits index.mjs + index.d.mts, then the
// "cjs" pass adds index.cjs and copies the declarations to index.d.cts.
export default defineConfig(({ mode }) => {
    const cjs = mode === "cjs";

    return {
        plugins: cjs
            ? [{
                name: "copy-cts-declarations",
                closeBundle: () => copyFileSync("dist/index.d.mts", "dist/index.d.cts")
            }]
            : [dts()],
        // NB: Stops Vite's own transform from mangling the generated declarations (see rolldown-plugin-dts README)
        oxc: {
            exclude: [/\.js$/, /\.d\.[cm]?ts$/]
        },
        build: {
            emptyOutDir: !cjs,
            lib: {
                entry: "src/index.ts",
                formats: [cjs ? "cjs" : "es"],
                fileName: (_format, entryName) => `${entryName}.${cjs ? "cjs" : "mjs"}`
            },
            minify: false,
            sourcemap: true,
            rolldownOptions: {
                external: ["@perry-rylance/midi"]
            }
        }
    };
});
