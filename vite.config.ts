import { oxfmt } from "@iivanpopov/oxfmt"
import { defineConfig } from "vite-plus"

import { oxlint } from "./src/index"

export default defineConfig({
  pack: {
    entry: ["src/index.ts", "src/plugin.ts"],
    format: "esm",
    dts: true,
    deps: {
      alwaysBundle: ["oxlint"],
      onlyBundle: ["oxlint"],
    },
    clean: true,
    platform: "neutral",
    fixedExtension: false,
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
  fmt: oxfmt(),
  lint: oxlint({
    vitePlus: true,
    vitest: true,
    overrides: [
      {
        files: ["src/index.ts", "src/plugin.ts"],
        rules: {
          "import/no-default-export": "off",
        },
      },
    ],
  }),
})
