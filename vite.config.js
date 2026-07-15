import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        product: resolve(import.meta.dirname, "product.html"),
        cart: resolve(import.meta.dirname, "cart.html"),
        about: resolve(import.meta.dirname, "about.html"),
        admin: resolve(import.meta.dirname, "admin.html"),
      },
    },
  },
});
