import { defineConfig } from "orval";

export default defineConfig({
  api: {
    input: `http://localhost:8000/api-spec-json`,
    output: {
      mode: "tags-operations",
      target: "./src/generated",
      schemas: {
        path: "./src/generated/models",
        splitByTags: true,
        mode: "split",
      },
      schemaFileExtension: ".type.ts",
      client: "react-query",
      httpClient: "axios",
      formatter: "prettier",
      clean: true,
      override: {
        mutator: {
          path: "./src/lib/axios.ts",
          name: "customInstance",
        },
      },
    },
  },
});
