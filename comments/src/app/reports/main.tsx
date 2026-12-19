import { Outlet, useParams, NavLink, useNavigate } from "react-router";
import { Form, Nav, Container } from "react-bootstrap";
import { commentReports } from "./reportData";

import "./reports.css";

const reports = Object.keys(commentReports) as (keyof typeof commentReports)[];

export function ReportsMainLayout() {
	const { report } = useParams();
	const navigate = useNavigate();
	const selectedReport = reports.find((r) => r === report) ?? "";

	return (
		<Container fluid className="reports-layout d-flex flex-grow overflow-hidden">
			<Form.Select
				className="reports-navigation-select"
				aria-label="Select a report"
				value={selectedReport}
				onChange={(event) => navigate(event.target.value)}
			>
				<option value="" disabled>
					Select a report
				</option>
				{reports.map((r) => (
					<option key={r} value={r}>
						{commentReports[r].label}
					</option>
				))}
			</Form.Select>
			<Nav variant="underline" aria-label="Reports" className="reports-desktop-nav flex-column me-3">
				<h3>Select a report:</h3>
				{reports.map((r) => (
					<Nav.Link key={r} as={NavLink} to={r} active={r === report}>
						{commentReports[r].label}
					</Nav.Link>
				))}
			</Nav>
			<Outlet />
		</Container>
	);
}
