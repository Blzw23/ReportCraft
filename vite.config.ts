import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import type { ProxyOptions } from "vite";

const PROVIDER_ENDPOINTS = ["chat/completions", "messages", "images/generations", "images/edits"];

function buildProviderProxy(env: Record<string, string>): Record<string, ProxyOptions> {
  const providerIndices = new Set<number>();

  Object.keys(env).forEach((key) => {
    const match = key.match(/^(?:VITE_)?PROVIDER_(\d+)_BASE_URL$/);
    if (match) {
      providerIndices.add(Number(match[1]));
    }
  });

  return Array.from(providerIndices).sort((a, b) => a - b).reduce<Record<string, ProxyOptions>>((proxy, index) => {
    const providerBaseUrl =
      env[`PROVIDER_${index}_BASE_URL`]?.trim() ?? env[`VITE_PROVIDER_${index}_BASE_URL`]?.trim();
    const providerApiKey =
      env[`PROVIDER_${index}_API_KEY`]?.trim() ?? env[`VITE_PROVIDER_${index}_API_KEY`]?.trim();

    if (!providerBaseUrl || !providerApiKey) {
      return proxy;
    }

    try {
      const parsedUrl = new URL(providerBaseUrl);
      const target = `${parsedUrl.protocol}//${parsedUrl.host}`;
      const upstreamBasePath = parsedUrl.pathname === "/" ? "" : parsedUrl.pathname.replace(/\/$/, "");

      PROVIDER_ENDPOINTS.forEach((endpoint) => {
        proxy[`/api/provider-${index}/${endpoint}`] = {
          target,
          changeOrigin: true,
          rewrite: () => `${upstreamBasePath}/${endpoint}`,
          configure: (proxyServer) => {
            proxyServer.on("proxyReq", (proxyReq) => {
              proxyReq.setHeader("Authorization", `Bearer ${providerApiKey}`);
            });
          }
        };
      });
    } catch {
      return proxy;
    }

    return proxy;
  }, {});
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: process.env.GITHUB_ACTIONS ? "/ReportCraft/" : "/",
    plugins: [react()],
    server: {
      proxy: buildProviderProxy(env)
    },
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: "./src/test-setup.ts"
    }
  };
});
