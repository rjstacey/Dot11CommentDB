import { Link } from "react-router";
import { getBallotLabel, type Ballot } from "@/store/ballots";

export function BallotComments({ ballot }: { ballot: Ballot }) {
	const comments = ballot.Comments;
	const str =
		comments && comments.Count > 0
			? `${comments.CommentIDMin}-${comments.CommentIDMax} (${comments.Count})`
			: "None";
	const path = `../comments/${encodeURIComponent(getBallotLabel(ballot))}`;
	return <Link to={`../comments/${getBallotLabel(ballot)}`}>{str}</Link>;
}
