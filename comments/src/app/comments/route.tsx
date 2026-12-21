import type { RouteObject } from "react-router";

import { AppErrorPage } from "../errorPage";
import { CommentsLayout } from "./layout";
import { CommentsMain } from "./main";
import { indexLoader, commentsLoader } from "./loader";

const route: RouteObject = {
	element: <CommentsLayout />,
	children: [
		{
			index: true,
			loader: indexLoader,
			element: null
		},
		{
			path: ":ballotLabel",
			loader: commentsLoader,
			element: <CommentsMain />,
			errorElement: <AppErrorPage />
		}
	]
};

export default route;
