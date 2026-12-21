import type { RouteObject } from "react-router";
import { indexLoader, resultsLoader } from "./loader";
import { AppErrorPage } from "../errorPage";
import { ResultsLayout } from "./layout";
import { ResultsMain } from "./main";

const route: RouteObject = {
	element: <ResultsLayout />,
	children: [
		{
			index: true,
			loader: indexLoader,
			element: null
		},
		{
			path: ":ballotLabel",
			loader: resultsLoader,
			element: <ResultsMain />,
			errorElement: <AppErrorPage />
		}
	]
};

export default route;
