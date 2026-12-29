import { z } from "zod";

export const resnStatusTypeSchema = z.enum(["", "A", "V", "J"]);
export type ResnStatusType = z.infer<typeof resnStatusTypeSchema>;

export const editStatusTypeSchema = z.enum(["", "I", "N", "M"]);
export type EditStatusType = z.infer<typeof editStatusTypeSchema>;

export const resolutionIdSchema = z.uuid();
export const resolutionIdsSchema = resolutionIdSchema.array();

export const resolutionSchema = z.object({
	id: resolutionIdSchema,
	comment_id: z.number(),
	ResolutionID: z.number(),
	AssigneeSAPIN: z.number().nullable(),
	AssigneeName: z.string(),
	ResnStatus: resnStatusTypeSchema.nullable(),
	Resolution: z.string().nullable(),
	ApprovedByMotion: z.string(),
	ReadyForMotion: z.boolean(),
	Submission: z.string(),
	EditStatus: editStatusTypeSchema.nullable(),
	EditNotes: z.string().nullable(),
	EditInDraft: z.string().nullable(),
	LastModifiedBy: z.number().nullable(),
	LastModifiedTime: z.iso.datetime().nullable()
});
export type Resolution = z.infer<typeof resolutionSchema>;

export const resolutionChangeSchema = resolutionSchema
	.pick({
		ResolutionID: true,
		AssigneeSAPIN: true,
		AssigneeName: true,
		Submission: true,
		ResnStatus: true,
		Resolution: true,
		ReadyForMotion: true,
		ApprovedByMotion: true,
		EditStatus: true,
		EditNotes: true,
		EditInDraft: true
	})
	.partial();
export type ResolutionChange = z.infer<typeof resolutionChangeSchema>;

export const resolutionCreateSchema = resolutionSchema
	.pick({ comment_id: true })
	.extend(resolutionSchema.pick({ id: true }).partial().shape)
	.extend(resolutionChangeSchema.shape);
export type ResolutionCreate = z.infer<typeof resolutionCreateSchema>;
export const resolutionCreatesSchema = resolutionCreateSchema.array();

export const resolutionUpdateSchema = z.object({
	id: resolutionIdSchema,
	changes: resolutionChangeSchema
});
export type ResolutionUpdate = z.infer<typeof resolutionUpdateSchema>;
export const resolutionUpdatesSchema = resolutionUpdateSchema.array();
