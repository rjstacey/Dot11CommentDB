import { z } from "zod";
import { groupIdSchema } from "./groups.js";

export const oAuthAccountTypeSchema = z.enum(["webex", "calendar"]);

export const oAuthAccountCreateSchema = z.object({
	name: z.string(),
	type: oAuthAccountTypeSchema,
	groupId: groupIdSchema
});
export type OAuthAccountCreate = z.infer<typeof oAuthAccountCreateSchema>;

export const oAuthAccountSchema = oAuthAccountCreateSchema.extend({
	id: z.number(),
	authUserId: z.number().nullable(),
	authDate: z.string().nullable(),
	authParams: z.record(z.string(), z.any()).nullable()
});
export type OAuthAccount = z.infer<typeof oAuthAccountSchema>;

export const oAuthAccountsQuerySchema = z
	.object({
		id: z.union([z.number(), z.number().array()]),
		name: z.union([z.string(), z.string().array()]),
		type: z.union([oAuthAccountTypeSchema, oAuthAccountTypeSchema.array()]),
		groupId: z.union([groupIdSchema, groupIdSchema.array()])
	})
	.partial();
export type OAuthAccountsQuery = z.infer<typeof oAuthAccountsQuerySchema>;

export const oAuthAccountChangeSchema = oAuthAccountCreateSchema.partial();
export type OAuthAccountChange = z.infer<typeof oAuthAccountChangeSchema>;

export const oAuthParamsSchema = oAuthAccountSchema.pick({
	id: true,
	authParams: true
});
export type OAuthParams = z.infer<typeof oAuthParamsSchema>;
