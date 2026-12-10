import { Outlet } from "react-router";
import { ErrorModal, ConfirmModal } from "@802tools/common";
import Header from "./header";

export function AppLayout() {
	return (
		<>
			<Header />
			<main className="body">
				<Outlet />
			</main>
			<ErrorModal />
			<ConfirmModal />
		</>
	);
}
