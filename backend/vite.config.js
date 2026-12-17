
import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
    configLoader: "bundle",
    root: resolve(process.cwd(), ".."),
    build: {
        rollupOptions: {
            input: {
                main: resolve(process.cwd(), "../index.html"),
                portal: resolve(process.cwd(), "../portal.html")
            }
        },
        outDir: resolve(process.cwd(), "dist-frontend"),
        emptyOutDir: true
    }
});
