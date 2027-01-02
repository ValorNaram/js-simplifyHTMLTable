import { merge } from "webpack-merge"
import common from "./webpack.common.js"

import HtmlWebpackPlugin from "html-webpack-plugin";


export default merge(common, {
	mode: "development",
	devtool: "inline-source-map",
	devServer: {
		static: "./assets",
		historyApiFallback: {
			disableDotRule: true,
		},
	allowedHosts: ["*"]
	},
	plugins: [
			new HtmlWebpackPlugin({
				title: "Simplify a HTML Table",
				template: "./demos/app.html",
				scriptLoading: "blocking",
				inject: "head",
			}),
			new HtmlWebpackPlugin({
				title: "SimplifyTable Demo",
				template: "./demos/conceptual.html",
				scriptLoading: "blocking",
				inject: "head",
				filename: "conceptual"
			}),
			new HtmlWebpackPlugin({
				title: "Fairy Safari Table Demo",
				template: "./demos/fairy-safari-table.html",
				scriptLoading: "blocking",
				inject: "head",
				filename: "fairy-safari-table",
			}),
			new HtmlWebpackPlugin({
				title: "Fairy City Ranking Table Demo",
				template: "./demos/fairy-city-ranking.html",
				scriptLoading: "blocking",
				inject: "head",
				filename: "fairy-city-ranking",
			}),
			new HtmlWebpackPlugin({
				title: "Fairy City Ranking Table Demo",
				template: "./demos/fairy-city-ranking-semantic.html",
				scriptLoading: "blocking",
				inject: "head",
				filename: "fairy-city-ranking-semantic",
			}),
		],
});
