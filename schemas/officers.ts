import { z } from "zod";
import { groupIdSchema } from "./groups.js";

const officerIdSchema = z.uuid();
export type OfficerId = z.infer<typeof officerIdSchema>;

export const officerSchema = z.object({
	id: officerIdSchema,
	group_id: groupIdSchema,
	sapin: z.number(),
	position: z.string()
});
export type Officer = z.infer<typeof officerSchema>;
export const officersSchema = officerSchema.array();

export const officerQuerySchema = z
	.object({
		parentGroupId: z.uuid().optional(),
		id: z.union([officerIdSchema, z.array(officerIdSchema)]),
		group_id: z.union([groupIdSchema, z.array(groupIdSchema)]),
		sapin: z.union([z.number(), z.array(z.number())]),
		position: z.union([z.string(), z.array(z.string())])
	})
	.partial();
export type OfficerQuery = z.infer<typeof officerQuerySchema>;

export const officerCreateSchema = officerSchema
	.omit({ id: true })
	.extend(officerSchema.pick({ id: true }).partial().shape);
export type OfficerCreate = z.infer<typeof officerCreateSchema>;
export const officerCreatesSchema = z.array(officerCreateSchema);

export const officerUpdateSchema = z.object({
	id: officerIdSchema,
	changes: officerSchema.partial()
});
export type OfficerUpdate = z.infer<typeof officerUpdateSchema>;
export const officerUpdatesSchema = z.array(officerUpdateSchema);

export const officerIdsSchema = z.array(officerIdSchema);
