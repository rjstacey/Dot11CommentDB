import { z } from "zod";
import { datetimeSchema, queryBooleanSchema } from "./common.js";

export const activeMemberStatusValues = ["Observer", "Aspirant", "Potential Voter", "Voter", "ExOfficio"] as const;
export const memberStatusValues = ["Non-Voter", ...activeMemberStatusValues, "Obsolete"] as const;

export const memberStatusSchema = z.enum(memberStatusValues);
export type MemberStatus = z.infer<typeof memberStatusSchema>;

// Historically we allowed additional values
export const statusExtendedSchema = z.enum([...memberStatusSchema.options, "Nearly Voter", ""]);

export type StatusType = z.infer<typeof memberStatusSchema>;
export type StatusExtendedType = z.infer<typeof statusExtendedSchema>;

export const statusChangeEntrySchema = z.object({
	id: z.number(),
	Date: z.union([datetimeSchema, z.iso.date()]).nullable(),
	OldStatus: z.string(),
	NewStatus: z.string(),
	Reason: z.string()
});
export const statusChangeEntriesSchema = z.array(statusChangeEntrySchema);
export const statusChangeEntryUpdateSchema = z.object({
	id: z.number(),
	changes: statusChangeEntrySchema.partial()
});
export const statusChangeEntryUpdatesSchema = z.array(statusChangeEntryUpdateSchema);
export const statusChangeEntryIdsSchema = z.array(z.number());

export type StatusChangeEntry = z.infer<typeof statusChangeEntrySchema>;
export type StatusChangeEntryUpdate = z.infer<typeof statusChangeEntryUpdateSchema>;

const contactEmailSchema = z.object({
	id: z.number(),
	Email: z.string(), //.email(),
	DateAdded: z.nullable(datetimeSchema),
	Primary: z.boolean(),
	Broken: z.boolean()
});
export type ContactEmail = z.infer<typeof contactEmailSchema>;

export const contactInfoSchema = z.object({
	StreetLine1: z.string(),
	StreetLine2: z.string(),
	City: z.string(),
	State: z.string(),
	Zip: z.string(),
	Country: z.string(),
	Phone: z.optional(z.string()),
	Fax: z.optional(z.string())
});
export type ContactInfo = z.infer<typeof contactInfoSchema>;

const userSchema = z.object({
	SAPIN: z.number(), // SA PIN (unique identifier for IEEE SA account)
	Name: z.string(), // Member name (formed from FirstName + MI + LastName)
	FirstName: z.string(),
	MI: z.string(),
	LastName: z.string(),
	Email: z.string(), //.email(), // Member account email (alternate unique identifier for IEEE SA account)
	Employer: z.string(), // Member declared employer
	ContactInfo: contactInfoSchema.nullable(),
	ContactEmails: z.array(contactEmailSchema)
});
export type UserType = z.infer<typeof userSchema>;

const groupMemberSchema = z.object({
	SAPIN: z.number(),
	groupId: z.string().uuid(),
	Affiliation: z.string(),
	Status: memberStatusSchema, // Group member status
	ObsoleteSAPINs: z.array(z.number()), // Array of SAPINs previously used by member
	ReplacedBySAPIN: z.number().nullable(), // SAPIN that replaces this one
	StatusChangeDate: z.nullable(datetimeSchema), // Date of last status change
	StatusChangeHistory: z.array(statusChangeEntrySchema), // History of status change
	StatusChangeOverride: z.boolean(), // Manually maintain status; don't update based on attendance/participation
	DateAdded: z.nullable(datetimeSchema), // Date member was added
	MemberID: z.number().nullable(), // Member identifier from Adrian's Access database
	Notes: z.string().nullable(),
	InRoster: z.boolean() // Present in MyProject roster
});
export type GroupMember = z.infer<typeof groupMemberSchema>;

export const memberSchema = userSchema.extend(groupMemberSchema.shape);
export type Member = z.infer<typeof memberSchema>;

export const membersSchema = memberSchema.array();

export const memberQuerySchema = z
	.object({
		SAPIN: z.union([z.number(), z.array(z.number())]),
		Status: z.union([z.string(), z.array(z.string())]),
		groupId: z.union([z.string(), z.array(z.string())]),
		InRoster: z.boolean()
	})
	.partial();
export type MemberQuery = z.infer<typeof memberQuerySchema>;

export const memberCreateSchema = userSchema
	.pick({
		SAPIN: true,
		Name: true,
		FirstName: true,
		MI: true,
		LastName: true,
		Email: true,
		Employer: true
	})
	.extend(
		userSchema
			.pick({
				ContactInfo: true,
				ContactEmails: true
			})
			.partial().shape
	)
	.extend(
		groupMemberSchema.pick({
			Affiliation: true,
			Status: true
		}).shape
	)
	.extend(
		groupMemberSchema
			.pick({
				StatusChangeDate: true,
				StatusChangeHistory: true,
				StatusChangeOverride: true,
				DateAdded: true,
				MemberID: true,
				Notes: true
			})
			.partial().shape
	);
export type MemberCreate = z.infer<typeof memberCreateSchema>;
export const memberCreatesSchema = z.array(memberCreateSchema);

export const memberChangeSchema = memberSchema.extend({ StatusChangeReason: z.string() }).partial();
export type MemberChange = z.infer<typeof memberChangeSchema>;

export const memberUpdateSchema = z.object({
	id: z.number(),
	changes: memberChangeSchema
});
export type MemberUpdate = z.infer<typeof memberUpdateSchema>;
export const memberUpdatesSchema = z.array(memberUpdateSchema);

export const memberIdsSchema = z.array(z.number());

export const updateRosterOptionsSchema = z.object({
	appendNew: queryBooleanSchema.optional(),
	removeUnchanged: queryBooleanSchema.optional()
});
export type UpdateRosterOptions = z.infer<typeof updateRosterOptionsSchema>;

export const membersExportFormatValues = ["dvl", "public", "registration", "publication"] as const;
export const membersExportQuerySchema = z.object({
	status: memberStatusSchema.array().optional(),
	format: z.enum(membersExportFormatValues).optional(),
	date: z.string().optional()
});
export type MembersExportQuery = z.infer<typeof membersExportQuerySchema>;

export const membersUploadFormatValues = ["roster", "members", "sapins", "emails", "history"] as const;
export const membersUploadFormatSchema = z.enum(membersUploadFormatValues);
export type MembersUploadFormat = z.infer<typeof membersUploadFormatSchema>;

/* Member info available to all */
export const userMemberSchema = z.object({
	SAPIN: z.number(),
	Name: z.string(),
	Status: memberStatusSchema,
	Email: z.string().optional() // Only available to users with admin rights
});
export type UserMember = z.infer<typeof userMemberSchema>;
export const userMembersSchema = userMemberSchema.array();
