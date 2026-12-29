import { createHmac, timingSafeEqual } from "node:crypto";
import db from "@/utils/database.js";
import { RowDataPacket, type ResultSetHeader } from "mysql2";
import { isPlainObject } from "@/utils/index.js";
import {
	OAuthAccount,
	OAuthAccountCreate,
	OAuthAccountChange,
	OAuthAccountsQuery,
	OAuthParams
} from "@802tools/schemas/oauthAccounts.js";

export type { OAuthAccount, OAuthAccountCreate };

type AuthState = {
	accountId: number;
	userId: number;
	host: string;
};

type SignedAuthState = AuthState & {
	issuedAt: number;
};

const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

function getOAuthStateSecret() {
	const secret = process.env.OAUTH_STATE_SECRET;
	if (secret) return secret;
	if (process.env.NODE_ENV !== "development") throw new Error("OAUTH_STATE_SECRET not set");
	return "development-oauth-state-secret";
}

function validAuthState(o: unknown): o is SignedAuthState {
	return (
		isPlainObject(o) &&
		typeof o.accountId === "number" &&
		typeof o.userId === "number" &&
		typeof o.host === "string" &&
		typeof o.issuedAt === "number"
	);
}

/** Helper function for generating OAuth state */
export function genOAuthState(obj: AuthState) {
	const payload: SignedAuthState = { ...obj, issuedAt: Date.now() };
	const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
	const signature = createHmac("sha256", getOAuthStateSecret()).update(encodedPayload).digest("base64url");
	return `${encodedPayload}.${signature}`;
}

/** Helper function for parsing OAuth state */
export function parseOAuthState(state: string): AuthState | undefined {
	try {
		const parts = state.split(".");
		if (parts.length !== 2) return undefined;
		const [encodedPayload, signature] = parts;

		const expectedSignature = createHmac("sha256", getOAuthStateSecret())
			.update(encodedPayload)
			.digest("base64url");
		const signatureBuffer = Buffer.from(signature);
		const expectedBuffer = Buffer.from(expectedSignature);
		if (signatureBuffer.length !== expectedBuffer.length || !timingSafeEqual(signatureBuffer, expectedBuffer))
			return undefined;

		const output: unknown = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
		if (!validAuthState(output)) return undefined;
		if (Math.abs(Date.now() - output.issuedAt) > OAUTH_STATE_TTL_MS) return undefined;

		const { accountId, userId, host } = output;
		return { accountId, userId, host };
	} catch {
		return undefined;
	}
}

/**
 * Update the auth parameters
 * We merge new auth parameters with existing perameters. We do this because the refresh token
 * is only return on the first authorization. Subsequent authorization just return an access token.
 * @param id OAuth account identifier
 * @param authParams New tokens. A null value clears the current paramters.
 * @param userId User indentifier (SAPIN)
 */
export function updateAuthParams(id: number, authParams: object | null, userId?: number): Promise<ResultSetHeader> {
	const sets: string[] = [];

	sets.push(
		"authParams=" +
			(authParams
				? `JSON_MERGE_PATCH(COALESCE(authParams, "{}"), ${db.escape(JSON.stringify(authParams))})`
				: "NULL")
	);

	if (userId) {
		sets.push(`authUserId=${db.escape(userId)}`);
	}

	sets.push("authDate=UTC_TIMESTAMP()");

	const sql = `
		UPDATE oauth_accounts 
		SET ${sets.join(", ")} 
		WHERE id=${db.escape(id)}
	`;
	return db.query<ResultSetHeader>(sql);
}

/**
 * Set the auth parameters
 * @param id OAuth account identifier
 * @param authParams tokens object or null.
 * @param userId User indentifier (SAPIN)
 */
export function setAuthParams(id: number, authParams: object | null, userId: number): Promise<ResultSetHeader> {
	const e_authParams = db.escape(authParams ? JSON.stringify(authParams) : null);
	const sql = `
		UPDATE oauth_accounts 
		SET
			authParams=${e_authParams},
			authUserId=${db.escape(userId)},
			authDate=UTC_TIMESTAMP()
		WHERE id=${db.escape(id)}
	`;
	return db.query<ResultSetHeader>(sql);
}

function getConstraintsWhereSql(constraints?: OAuthAccountsQuery) {
	if (!constraints) return "";

	const fields: string[] = [];
	if (constraints.groupId) fields.push("groupId");
	if (constraints.id) fields.push("id");
	if (constraints.name) fields.push("name");
	if (constraints.type) fields.push("type");

	if (fields.length === 0) return "";

	return (
		"WHERE " +
		fields
			.map((key) => {
				const value = constraints[key];
				if (key === "groupId")
					return Array.isArray(value)
						? `BIN_TO_UUID(\`${key}\`) IN (${db.escape(value)})`
						: `BIN_TO_UUID(\`${key}\`) = ${db.escape(value)}`;
				else
					return Array.isArray(value)
						? `\`${key}\` IN (${db.escape(value)})`
						: `\`${key}\` = ${db.escape(value)}`;
			})
			.join(" AND ")
	);
}

export function getOAuthAccounts(constraints?: OAuthAccountsQuery): Promise<OAuthAccount[]> {
	const sql =
		`
		SELECT
			id,
			name,
			type,
			BIN_TO_UUID(groupId) as groupId,
			DATE_FORMAT(authDate, "%Y-%m-%dT%TZ") AS authDate,
			authUserId,
			authParams
		FROM oauth_accounts ` + getConstraintsWhereSql(constraints);
	return db.query<(RowDataPacket & OAuthAccount)[]>(sql);
}

export function getOAuthParams(constraints?: OAuthAccountsQuery): Promise<OAuthParams[]> {
	// prettier-ignore
	const sql = `
		SELECT
			id,
			authParams
		FROM oauth_accounts ` + getConstraintsWhereSql(constraints);
	return db.query<(RowDataPacket & OAuthParams)[]>(sql);
}

export function validOAuthAccountCreate(account: unknown): account is OAuthAccountCreate {
	return (
		isPlainObject(account) &&
		typeof account.type === "string" &&
		typeof account.name === "string" &&
		typeof account.groupId === "string"
	);
}

export function validOAuthAccountChanges(account: unknown): account is OAuthAccountChange {
	return (
		isPlainObject(account) &&
		(typeof account.type === "undefined" || typeof account.type === "string") &&
		(typeof account.name === "undefined" || typeof account.name === "string") &&
		(typeof account.groupId === "undefined" || typeof account.groupId === "string")
	);
}

/**
 * Add Oauth account
 * @param account OAuth account create object
 * @returns OAuth account object as added
 */
export async function addOAuthAccount(account: OAuthAccountCreate) {
	// prettier-ignore
	const sql = `
		INSERT INTO oauth_accounts
		SET
			\`name\`=${db.escape(account.name || "")},
			\`type\`=${db.escape(account.type)},
			\`groupId\`=UUID_TO_BIN(${db.escape(account.groupId)})
	`;

	const { insertId } = await db.query<ResultSetHeader>(sql);
	return insertId;
}

/**
 * Update calendar account
 * @param id OAuth account identifier
 * @param changes Expects an OAuth account update object, throws otherwise
 * @returns OAuth account object as updated
 */
export async function updateOAuthAccount(groupId: string, id: number, changes: OAuthAccountChange) {
	if (!id) throw new TypeError("Must provide id with update");
	if (!validOAuthAccountChanges(changes)) throw new TypeError("Bad OAuth account changes object");
	if (Object.keys(changes).length) {
		const sql = `
			UPDATE oauth_accounts SET ${db.escape(changes)}
			WHERE id=${db.escape(id)} AND groupId=UUID_TO_BIN(${db.escape(groupId)})
		`;
		await db.query(sql);
	}
	const [account] = await getOAuthAccounts({ id });
	return account;
}

/**
 * Delete calendar account
 * @param id OAuth account identifier
 */
export async function deleteOAuthAccount(groupId: string, id: number) {
	if (!id) throw new TypeError("Must provide id with delete");
	const sql = `
		DELETE FROM oauth_accounts
		WHERE id=${db.escape(id)} AND groupId=UUID_TO_BIN(${db.escape(groupId)})
	`;
	const { affectedRows } = await db.query<ResultSetHeader>(sql);
	return affectedRows;
}
