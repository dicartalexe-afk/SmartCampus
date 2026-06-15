import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    base: "./",
    plugins: [react()],
    server: {
        host: true,
        port: 5173,
        strictPort: true,
    },
    preview: {
        host: true,
        port: 4173,
        strictPort: false,
    },
    build: {
        // MIT App Inventor WebViewer uses Android System WebView (older Chromium on some devices).
        target: ["es2020", "chrome80"],
    },
});
