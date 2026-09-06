import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import pages from "@hono/vite-cloudflare-pages";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  if (mode === "client") {
    return {
      plugins: [react(), tailwindcss()],
      build: {
        rollupOptions: {
          input: "./src/client/main.tsx",
          output: {
            entryFileNames: "static/client.js",
            chunkFileNames: "static/[name]-[hash].js",
            // Fixed CSS filename so index.tsx can reference it reliably
            assetFileNames: (info) => {
              if (info.name?.endsWith(".css")) return "static/client.css";
              return "static/[name]-[hash][extname]";
            },
          },
        },
        outDir: "dist",
        emptyOutDir: false,
      },
    };
  }

  return {
    plugins: [pages()],
    build: {
      outDir: "dist",
    },
  };
});
