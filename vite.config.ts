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

/**
 * Injects `<link rel="preload">` tags for the 3 self-hosted Latin WOFF2 font
 * files (Anton, DM Sans Variable, JetBrains Mono Variable) and the initial hero
 * AVIF still during production builds to eliminate font layout shift (CLS = 0)
 * and accelerate LCP.
 */
function preloadCriticalAssetsPlugin(): Plugin {
  const CRITICAL_FONT_RE =
    /^(assets\/)?(anton-latin-400-normal|dm-sans-latin-wght-normal|jetbrains-mono-latin-wght-normal)-.*\.woff2$/;

  return {
    name: "wsi-preload-critical-assets",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, ctx) {
        const tags: Array<{
          tag: string;
          attrs: Record<string, string | boolean>;
          injectTo: "head";
        }> = [
          {
            tag: "link",
            attrs: {
              rel: "preload",
              as: "image",
              type: "image/avif",
              href: "/assets/avif/lankasur.avif",
              fetchpriority: "high",
            },
            injectTo: "head",
          },
        ];

        const bundle = ctx.bundle;
        if (bundle) {
          for (const fileName of Object.keys(bundle)) {
            if (CRITICAL_FONT_RE.test(fileName)) {
              tags.push({
                tag: "link",
                attrs: {
                  rel: "preload",
                  as: "font",
                  type: "font/woff2",
                  href: `/${fileName.replace(/^\//, "")}`,
                  crossorigin: "anonymous",
                },
                injectTo: "head",
              });
            }
          }
        }

        return tags;
      },
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    localNetlifyContactFunctionPlugin(mode),
    preloadCriticalAssetsPlugin(),
  ],
  resolve: {
    extensions: [".js", ".jsx", ".ts", ".tsx", ".json"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "es2020",
    outDir: "build",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("react-dom") || id.includes("react-router")) {
            return "vendor-react";
          }
          if (id.includes("gsap") || id.includes("lenis")) {
            return "vendor-motion-scroll";
          }
          if (id.includes("motion") || id.includes("framer-motion")) {
            return "vendor-motion-ui";
          }
          if (id.includes("@supabase")) {
            return "vendor-supabase";
          }
          if (id.includes("@radix-ui")) {
            return "vendor-radix";
          }
        },
      },
    },
  },
  server: {
    port: 3000,
    open: false,
  },
}));
