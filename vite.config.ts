import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import pages from "@hono/vite-cloudflare-pages";

export default defineConfig(({ mode }) => {
  if (mode === "client") {
    return {
      plugins: [react()],
      build: {
        rollupOptions: {
          input: "./src/client/main.tsx",
          output: {
            entryFileNames: "static/client.js",
            chunkFileNames: "static/[name]-[hash].js",
            assetFileNames: "static/[name]-[hash][extname]",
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
