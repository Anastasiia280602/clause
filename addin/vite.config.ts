import basicSsl from "@vitejs/plugin-basic-ssl";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
	base: command === "build" ? "/addin/" : "/",
	plugins: [react(), basicSsl()],
	server: {
		port: 5173,
		https: {},
		proxy: {
			"/api": {
				target: "http://localhost:3001",
				changeOrigin: true,
			},
		},
	},
}));
