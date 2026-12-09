import { Nav } from "react-bootstrap";
import { Link, useLocation } from "react-router";

export function BallotsSubmenu() {
	const location = useLocation();
	const epollsShown = /epolls$/.test(location.pathname);

	return (
		<Nav variant="underline">
			<Nav.Link as={Link} to="../ballots" active={!epollsShown}>
				Ballots
			</Nav.Link>
			<Nav.Link as={Link} to="../epolls" active={epollsShown}>
				ePolls
			</Nav.Link>
		</Nav>
	);
}
