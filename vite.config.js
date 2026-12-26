import { defineConfig } from "vite";

// Keep the stable model library cacheable separately from the lesson text.
// Both Three.js chunks are only needed for the interactive cell.
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: "curriculum", test: /\/src\/course\/[^/]+\.json$/ },
            { name: "scenarios", test: /\/src\/scenarios\/[^/]+\.json$/ },
            { name: "three-core", test: /\/three\/build\/three\.core\.js$/ },
            {
              name: "three-renderer",
              test: /\/three\/build\/three\.module\.js$/,
            },
          ],
        },
      },
    },
  },
});
