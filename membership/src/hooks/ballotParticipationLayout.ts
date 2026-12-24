import { ballotParticipationActions, ballotParticipationSelectors } from "@/store/ballotParticipation";
import { useBasicLayout } from "./useBasicLayout";

export function useBallotParticipationLayout() {
	return useBasicLayout({
		setUiProperties: ballotParticipationActions.setUiProperties,
		selectUiProperties: ballotParticipationSelectors.selectUiProperties
	});
}
