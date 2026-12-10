import { fetcher } from "@802tools/common";

import type { AppThunk } from ".";
import { setError } from ".";
import type {
	Destination,
	Content,
	Body,
	Message,
	Email,
} from "@802tools/schemas/email";
export type { Destination, Content, Body, Message, Email };

export const sendEmails =
	(groupName: string, emails: Email[]): AppThunk =>
	async (dispatch) => {
		const url = `/api/${groupName}/email/sendMany`;
		try {
			await fetcher.post(url, emails);
		} catch (error) {
			dispatch(setError("Unable to send emails: ", error));
		}
	};
