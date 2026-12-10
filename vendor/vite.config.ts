import { createLogger, defineConfig, loadEnv, type UserConfig } from "vite";
import { VENDOR_SPECIFIERS, vendorEntryName } from "./specifiers.js";
import path from "node:path";

// Builds every shared vendor package as its own ES module entry, plus a
// manifest.json that maps each package specifier to its built, hashed file.
// Apps read that manifest (see ../build-tools/vendorPlugin.ts) to build an
// import map and mark these specifiers as external in their own build.
export default defineConfig(({ mode }) => {
	const __dirname = process.cwd();
	const env = { ...loadEnv(mode, __dirname, "") };
	const buildPath = env.BUILD_PATH || "../build/vendor";

	const input: Record<string, string> = {};
	for (const specifier of VENDOR_SPECIFIERS) {
		input[vendorEntryName(specifier)] = specifier;
	}
	input.react = "./entries/react.ts";
	input["react-dom"] = "./entries/react-dom.ts";
	input["react-dom_client"] = "./entries/react-dom_client.ts";

	const logger = createLogger();
	const warn = logger.warn;
	const warnOnce = logger.warnOnce;
	const suppressUseClientWarning = (msg: string) =>
		msg.includes("MODULE_LEVEL_DIRECTIVE") &&
		msg.includes('"use client"') &&
		(
			msg.includes("react-bootstrap") ||
			msg.includes("react-router") ||
			msg.includes("react-window")
		);
	logger.warn = (msg, options) => {
		if (!suppressUseClientWarning(msg)) warn(msg, options);
	};
	logger.warnOnce = (msg, options) => {
		if (!suppressUseClientWarning(msg)) warnOnce(msg, options);
	};

	return {
		customLogger: logger,
		base: "/vendor/",
		publicDir: path.resolve(
			__dirname,
			"../node_modules/bootstrap-icons/font",
		),
		build: {
			outDir: buildPath,
			manifest: true,
			target: "esnext",
			rollupOptions: {
				input,
				// Without this, entries with no local consumer (e.g. zod, uuid,
				// redux-persist re-export barrels) get tree-shaken to nothing,
				// since nothing in this build imports named bindings from them.
				preserveEntrySignatures: "strict",
				output: {
					entryFileNames: "[name]-[hash].js",
					chunkFileNames: "chunks/[name]-[hash].js",
					assetFileNames: "assets/[name]-[hash][extname]",
				},
			},
		},
	} satisfies UserConfig;
});
