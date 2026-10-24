import { defineConfig } from "orval";

const openApiSpecFilePath = "http://localhost:8000/api-spec-json";

// new module = add one string here, nothing else.
const modules = ["Task", "Goal", "Storage"] as const;

const sharedOutput = {
  client: "react-query" as const,
  httpClient: "axios" as const,
  formatter: "prettier" as const,
  clean: true, // wipes stale files each run — no leftovers when a route is renamed/moved
  override: {
    mutator: { path: "./src/lib/axios.ts", name: "customInstance" },
  },
  schemaFileExtension: ".type.ts",
};

export default defineConfig(
  Object.fromEntries(
    modules.map((mod) => [
      mod,
      {
        input: {
          target: openApiSpecFilePath,
          filters: { tags: [mod] },
        },
        output: {
          ...sharedOutput,
          mode: "tags-operations",
          target: `./src/modules/${mod.toLowerCase()}/generated`,
          schemas: {
            path: `./src/modules/${mod.toLowerCase()}/generated`,
            routes: { default: "types", enum: "enums" },
          },
        },
      },
    ]),
  ),
);
