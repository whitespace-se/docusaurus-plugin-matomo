import { defineConfig } from "vitest/config";
import { VitestReporter } from "tdd-guard-vitest";

export default defineConfig({
  test: {
    environment: 'jsdom',
    reporters: [
      "default",
      new VitestReporter(import.meta.dirname),
    ],
  },
});
