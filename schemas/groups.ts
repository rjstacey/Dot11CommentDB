import { z } from "zod";

export const groupIdSchema = z.uuid();

/** Ordered list of group types */
export const groupTypesOrdered = [
	"r", // Root
	"c", // Standards committee
	"wg", // Working group
	"tg", // Task group
	"sg", // Study group
	"sc", // Standing committee
	"ah", // Ad-hoc group
	"ti" // Topic interest group
] as const;

export const groupTypeSchema = z.enum(groupTypesOrdered);
export type GroupType = z.infer<typeof groupTypeSchema>;

export const groupSchema = z.object({
	id: groupIdSchema,
	parent_id: groupIdSchema.nullable(),
	name: z.string(),
	type: groupTypeSchema.nullable(),
	status: z.number(),
	color: z.string().nullable(),
	symbol: z.string().nullable(),
	project: z.string().nullable(),
	permissions: z.record(z.string(), z.number()),
	permissionsRaw: z.record(z.string(), z.number()).optional(),
	officerSAPINs: z.number().array()
});
export type Group = z.infer<typeof groupSchema>;
export const groupsSchema = z.array(groupSchema);

export const groupsQuerySchema = z
	.object({
		parentName: z.string(),
		id: z.union([groupIdSchema, groupIdSchema.array()]),
		parent_id: z.union([groupIdSchema, groupIdSchema.array()]),
		name: z.union([z.string(), z.string().array()]),
		type: z.union([groupTypeSchema, groupTypeSchema.array()]),
		status: z.union([z.coerce.number(), z.coerce.number().array()]),
		color: z.union([z.string(), z.string().array()]),
		symbol: z.union([z.string(), z.string().array()])
	})
	.partial();
export type GroupsQuery = z.infer<typeof groupsQuerySchema>;

export const groupCreateSchema = groupSchema
	.pick({
		parent_id: true,
		name: true,
		type: true
	})
	.extend(
		groupSchema
			.pick({
				id: true,
				status: true,
				color: true,
				symbol: true,
				project: true
			})
			.partial().shape
	);
export type GroupCreate = z.infer<typeof groupCreateSchema>;
export const groupCreatesSchema = z.array(groupCreateSchema);

export const groupChangesSchema = groupCreateSchema.partial();

export const groupUpdateSchema = z.object({
	id: groupIdSchema,
	changes: groupChangesSchema
});
export type GroupUpdate = z.infer<typeof groupUpdateSchema>;
export const groupUpdatesSchema = z.array(groupUpdateSchema);

export const groupIdsSchema = z.array(groupIdSchema);
