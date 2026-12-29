import { z } from "zod";

export const datetimeSchema = z.iso.datetime({ offset: true });

/** Extract boolean from query parameters, e.g., ?q=true or ?q=1 */
export const queryBooleanSchema = z
	.enum(["true", "false", "1", "0"])
	.transform((value) => value === "true" || value === "1");
