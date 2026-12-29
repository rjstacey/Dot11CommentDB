import { z } from "zod";
import { groupIdSchema } from "./groups.js";

export const affiliationMapIdsSchema = z.number().array();

export const affiliationMapSchema = z.object({
	id: z.number(),
	groupId: groupIdSchema,
	match: z.string(),
	shortAffiliation: z.string()
});
export type AffiliationMap = z.infer<typeof affiliationMapSchema>;
export const affiliationMapsSchema = affiliationMapSchema.array();

const affiliationMapCreateSchema = affiliationMapSchema.omit({
	id: true,
	groupId: true
});
export type AffiliationMapCreate = z.infer<typeof affiliationMapCreateSchema>;
export const affiliationMapCreatesSchema = affiliationMapCreateSchema.array();

const affiliationMapChangeSchema = affiliationMapCreateSchema.partial();

const affiliationMapUpdateSchema = z.object({
	id: z.number(),
	changes: affiliationMapChangeSchema
});
export type AffiliationMapUpdate = z.infer<typeof affiliationMapUpdateSchema>;
export const affiliationMapUpdatesSchema = affiliationMapUpdateSchema.array();
