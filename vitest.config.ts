import { defineConfig } from "vitest/config";

// The server has its own tests, which run on Node's test runner.
export default defineConfig({ test: { include: ["test/**/*.test.ts"] } });
