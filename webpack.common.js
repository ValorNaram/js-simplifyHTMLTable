import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
	module: {
		rules: [
			{
				test: /\.tsx?$/,
				use: "ts-loader",
				exclude: /node_modules/,
				resolve: {
					fullySpecified: false,
				},
			},
			{
				test: /\.m?js$/,
				resolve: {
					fullySpecified: false,
				},
			},
		],
	},
	resolve: {
		extensions: [".ts", ".js"],
		fullySpecified: false,
	},
	devServer: {
		host: "0.0.0.0",
		// port: 8080,
		allowedHosts: "auto",
	},
	output: {
		filename: "jssimplifyhtmltable-bundle.js",
		path: path.resolve(__dirname, "dist_browser"),
		globalObject: "this",
		publicPath: "/",
		library: {
			name: "SimplifyHTMLTable",
			type: "umd",
			//export: "default",
		},
		clean: true,
	},
	entry: "./src/index.ts",
};
