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
		<div className="reports-layout">
			<Form.Select
				className="reports-nav-select"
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
			<Nav className="reports-nav-panel" variant="underline" aria-label="Reports">
				<h3>Select a report</h3>
				{reports.map((r) => (
					<Nav.Link key={r} as={NavLink} to={r} active={r === report}>
						{commentReports[r].label}
					</Nav.Link>
				))}
			</Nav>
			<Outlet />
		</div>
	);
}
