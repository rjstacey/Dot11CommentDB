import { Outlet, Link } from "react-router";
import { Container } from "react-bootstrap";
import { ErrorModal, ConfirmModal } from "@802tools/common";
import Header from "./Header";

function Layout() {
	return (
		<>
			<Header />
			<Container as="main" className="p-0">
				<Outlet />
			</Container>
			<Container as="footer" className="d-flex justify-content-around">
				<a href="https://www.ieee.org/about/help/site-terms-conditions" target="_blank" rel="noreferrer">
					Terms of Service
				</a>
				<Link to="privacy">Privacy Policy</Link>
			</Container>
			<ErrorModal />
			<ConfirmModal />
		</>
	);
}

export default Layout;
