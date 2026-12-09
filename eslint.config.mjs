import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  {
    rules: {
      // Plain <img> on purpose. The images here are the brand SVGs and
      // user-supplied external URLs (uploads on jsDelivr, client logos on
      // their own sites); next/image would send every one of them through
      // Vercel's image optimizer, which is metered — and the site is kept to
      // free usage only.
      "@next/next/no-img-element": "off",
      // A Pages Router rule (it wants fonts in pages/_document.js). Here the
      // font <link> sits in the App Router's root layout, which every page
      // shares — exactly what the rule is asking for.
      "@next/next/no-page-custom-font": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // the Prompt Lab is plain browser script concatenated into one page by
    // prompt-lab/build.mjs, not part of the Next app's module graph
    "prompt-lab/src/**",
    "lib/promptLab.generated.js",
    // agent worktrees made while working on the site
    ".claude/**",
  ]),
]);

export default eslintConfig;
