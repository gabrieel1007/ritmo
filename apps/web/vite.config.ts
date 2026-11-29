import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { z } from "zod";

const devEnvSchema = z.object({
  API_PROXY_TARGET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.url().default("http://localhost:3333"),
  ),
});

const parseDevEnv = (values: Record<string, string>) => {
  const parsed = devEnvSchema.safeParse(values);
  if (parsed.success) return parsed.data;

  const issues = z.flattenError(parsed.error).fieldErrors;
  throw new Error(`Invalid environment variables: ${JSON.stringify(issues)}`);
};

export default defineConfig(({ mode }) => {
  const env = parseDevEnv(loadEnv(mode, process.cwd(), ""));

  return {
    plugins: [react(), tailwindcss()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "react",
                test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/,
                priority: 3,
              },
              {
                name: "forms",
                test: /node_modules[\\/](zod|react-hook-form|@hookform)[\\/]/,
                priority: 2,
              },
              {
                name: "vendor",
                test: /node_modules[\\/]/,
                priority: 1,
              },
            ],
          },
        },
      },
    },
    server: {
      proxy: {
        "/api": {
          target: env.API_PROXY_TARGET,
          changeOrigin: true,
        },
      },
    },
  };
});
