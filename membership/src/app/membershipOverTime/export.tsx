import { Button } from "react-bootstrap";
import { useAppDispatch } from "@/store/hooks";
import { exportMembershipOverTime } from "@/store/membershipOverTime";

export function MembershipOverTimeExport() {
	const dispatch = useAppDispatch();

	async function handleExport() {
		await dispatch(exportMembershipOverTime());
	}

	return (
		<Button
			className="bi-download"
			variant="outline-secondary"
			title="Export membership over time"
			aria-label="Export membership over time"
			onClick={handleExport}
		>
			<span className="d-none-narrow">{" Export"}</span>
		</Button>
	);
}
