import { defineConfig, loadEnv, type UserConfig } from "vite";
import react from "@vitejs/plugin-react";
import { ProxyAgent } from "proxy-agent";
import { sharedVendorPlugin } from "../vendor/shared-plugin.js";

export default defineConfig(({ command, mode }) => {
	const __dirname = process.cwd();
	const env = { ...loadEnv(mode, __dirname, "") };
	if (command === "build" && !env.BUILD_PATH) throw Error("BUILD_PATH not set");
	let target = "http://localhost:8080";
	let agent: ProxyAgent | undefined;
	if (mode === "remote") {
		if (!env.REMOTE_SERVER) throw Error("REMOTE_SERVER not set");
		target = env.REMOTE_SERVER;
		agent = new ProxyAgent();
	}
	if (!env.BASE_URL) throw Error("BASE_URL not set");
	if (!env.PORT) throw Error("PORT not set");
	const port = Number(env.PORT);
	if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error("PORT must be an integer between 1 and 65535");
	return {
		base: env.BASE_URL,
		build: {
			outDir: env.BUILD_PATH
		},
		plugins: [react(), sharedVendorPlugin()],
		resolve: {
			alias: {
				"@": "/src"
			}
		},
		server: {
			host: true,
			port,
			strictPort: true,
			proxy: {
				"^(/api|/auth/login|/oauth2|/logout|/vendor|/home)|^/$": {
					target,
					changeOrigin: true,
					agent
				},
				"/socket.io": {
					target,
					changeOrigin: true,
					ws: true,
					agent
				}
			}
		}
	} satisfies UserConfig;
});
