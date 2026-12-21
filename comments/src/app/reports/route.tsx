import { RouteObject } from "react-router";
import { indexLoader, ballotLabelLoader } from "../comments/loader";
import { AppErrorPage } from "../errorPage";
import { ReportsRootLayout } from "./layout";
import { ReportsMainLayout } from "./main";
import { Report } from "./Report";

const route: RouteObject = {
	element: <ReportsRootLayout />,
	children: [
		{
			index: true,
			loader: indexLoader,
			element: null
		},
		{
			path: ":ballotLabel",
			loader: ballotLabelLoader,
			element: <ReportsMainLayout />,
			errorElement: <AppErrorPage />,
			children: [
				{
					path: ":report",
					element: <Report />
				}
			]
		}
	]
};

export default route;
