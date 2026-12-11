import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import type { IncomingMessage } from "http";

function readNodeRequestBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer | string) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

/**
 * Dev-only middleware so `npm run dev` routes `/api/contact` and
 * `/.netlify/functions/contact` to `netlify/functions/contact.ts` in Node.
 * Never included in `vite build`; under `netlify dev`, Netlify's edge proxy
 * on port 8888 handles `/api/contact` directly via `netlify.toml`.
 */
function localNetlifyContactFunctionPlugin(mode: string): Plugin {
  return {
    name: "wsi-local-netlify-contact-fn",
    apply: "serve",
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), "");
      for (const [key, val] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = val;
        }
      }

      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split("?")[0];
        if (
          pathname !== "/api/contact" &&
          pathname !== "/.netlify/functions/contact"
        ) {
          return next();
        }

        try {
          const rawBody = await readNodeRequestBody(req);
          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (Array.isArray(value)) {
              headers.set(key, value.join(", "));
            } else if (typeof value === "string") {
              headers.set(key, value);
            }
          }

          const method = req.method || "GET";
          const webReq = new Request(
            `http://${req.headers.host || "localhost:3000"}${req.url}`,
            {
              method,
              headers,
              body:
                method !== "GET" && method !== "HEAD"
                  ? new Uint8Array(rawBody)
                  : undefined,
            },
          );

          const mod = await server.ssrLoadModule(
            "/netlify/functions/contact.ts",
          );
          const webRes: Response = await mod.default(webReq, {
            ip: req.socket.remoteAddress || "127.0.0.1",
          });

          res.statusCode = webRes.status;
          webRes.headers.forEach((v, k) => res.setHeader(k, v));
          const responseBuffer = Buffer.from(await webRes.arrayBuffer());
          res.end(responseBuffer);
        } catch (err) {
          console.error("[vite-contact-fn] Unhandled error:", err);
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(
            JSON.stringify({
              ok: false,
              error: "Internal error executing local contact function.",
            }),
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    localNetlifyContactFunctionPlugin(mode),
  ],
  resolve: {
    extensions: [".js", ".jsx", ".ts", ".tsx", ".json"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "esnext",
    outDir: "build",
  },
  server: {
    port: 3000,
    open: false,
  },
}));
