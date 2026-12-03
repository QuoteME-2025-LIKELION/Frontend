import path from "node:path";
import { Readable } from "node:stream";

import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

import { handleRecommendation } from "./api/recommend";

function localRecommendation(): Plugin {
  return {
    name: "quoteme-local-recommendation",
    configureServer(server) {
      const root = server.config.root;
      const prefixes = [
        "GEMINI_API_KEY",
        "UPSTASH_REDIS_REST_",
        "KV_REST_API_",
      ];
      const env = {
        ...loadEnv("development", path.join(root, ".vercel"), prefixes),
        ...loadEnv("development", root, prefixes),
      };

      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        if (url.pathname !== "/api/recommend") return next();
        if (
          !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
            req.socket.remoteAddress ?? ""
          )
        ) {
          res.writeHead(403);
          res.end();
          return;
        }

        const method = req.method ?? "GET";
        const options: RequestInit & { duplex?: "half" } = {
          method,
          headers: {
            "content-type": req.headers["content-type"] ?? "",
            "sec-fetch-site":
              typeof req.headers["sec-fetch-site"] === "string"
                ? req.headers["sec-fetch-site"]
                : "",
          },
          ...(method === "POST" && {
            body: Readable.toWeb(req),
            duplex: "half",
          }),
        };
        void handleRecommendation(new Request(url, options), env, true)
          .then(async (response) => {
            res.statusCode = response.status;
            response.headers.forEach((value, name) =>
              res.setHeader(name, value)
            );
            res.end(await response.text());
          })
          .catch(next);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => ({
  plugins: [
    react(),
    ...(command === "serve" && mode === "portfolio"
      ? [localRecommendation()]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
