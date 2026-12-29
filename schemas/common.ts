import { z } from "zod";

export const datetimeSchema = z.iso.datetime({ offset: true });

export const queryBooleanSchema = z
	.enum(["true", "false", "1", "0"])
	.transform((value) => value === "true" || value === "1");
