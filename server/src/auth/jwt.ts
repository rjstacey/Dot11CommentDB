import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";

let secret: string | undefined;

export function init() {
	secret = process.env.JWT_SECRET ?? (process.env.NODE_ENV === "development" ? "development-jwt-secret" : undefined);
	if (!secret) throw new Error("JWT_SECRET not set");
}

const REVOKED_TOKEN_LIMIT = 1000;
const revokedTokens = new Set<string>();

function addRevokedToken(jti: string) {
	if (revokedTokens.size >= REVOKED_TOKEN_LIMIT) {
		const revokedTokenIds = [...revokedTokens];
		const index = Math.floor(Math.random() * revokedTokenIds.length);
		revokedTokens.delete(revokedTokenIds[index]);
	}
	revokedTokens.add(jti);
}

/** Sign the user ID (SAPIN) and return a JWT token */
export const generateToken = (userId: number) => {
	if (!secret) throw new Error("JWT_SECRET not set");
	return jwt.sign({ sub: userId.toString(), jti: randomUUID() }, secret, { expiresIn: "10d" });
};

/** Verify the JWT token and return the user ID (SAPIN) */
export const verifyToken = (token: string) => {
	if (!secret) throw new Error("JWT_SECRET not set");
	const payload = jwt.verify(token, secret);
	if (typeof payload === "string" || typeof payload.jti !== "string") throw new Error("Invalid token");
	if (revokedTokens.has(payload.jti)) throw new Error("Token revoked");
	if (typeof payload.sub !== "string") throw new Error("Invalid token subject");
	return Number(payload.sub);
};

export const revokeToken = (token: string) => {
	try {
		if (!secret) throw new Error("JWT_SECRET not set");
		const payload = jwt.verify(token, secret);
		if (typeof payload !== "string" && typeof payload.jti === "string") addRevokedToken(payload.jti);
	} catch {
		/* expired or malformed tokens cannot be accepted anyway */
	}
};
