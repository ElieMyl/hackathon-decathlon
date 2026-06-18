import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // expose sur le réseau local (accès depuis le téléphone)
    port: 5173,
    open: true,
    allowedHosts: true, // autorise les domaines de tunnel (cloudflared, localtunnel…)
  },
});
