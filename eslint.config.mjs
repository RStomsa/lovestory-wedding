import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  // Ignore build artifacts, standalone scripts, Rust/Tauri crates, and Astro sub-app build files
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "apps/guest-viewer/.astro/**",
    "apps/guest-viewer/dist/**",
    "scripts/**",
    "scratch/**",
    "tools/**",
    "src-tauri/**",
  ]),
]);

export default eslintConfig;
