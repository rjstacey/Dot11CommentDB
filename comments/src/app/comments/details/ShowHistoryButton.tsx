import { Button } from "react-bootstrap";
import { useAppSelector } from "@/store/hooks";
import { selectIsOnline } from "@/store/offline";

export function ShowHistoryButton({
	showHistory,
	setShowHistory
}: {
	showHistory: boolean;
	setShowHistory: (show: boolean) => void;
}) {
	const isOnline = useAppSelector(selectIsOnline);

	return (
		<Button
			variant="outline-warning"
			title={showHistory ? "Hide history" : "Show history"}
			aria-label={showHistory ? "Hide history" : "Show history"}
			aria-pressed={showHistory}
			onClick={() => setShowHistory(!showHistory)}
			active={showHistory}
			disabled={!isOnline}
		>
			<i className="bi-clock-history" />
		</Button>
	);
}
