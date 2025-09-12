import type { RequestEvent } from '@sveltejs/kit';
import type { SimplifiedRequestEvent } from './auth-types';
import { eq } from 'drizzle-orm';
import { sha256 } from '@oslojs/crypto/sha2';
import { encodeBase64url, encodeHexLowerCase } from '@oslojs/encoding';
import { db } from '$lib/server/db';
import * as table from '$lib/server/db/schema';

// Pour la gestion des mots de passe
export async function hashPassword(password: string): Promise<string> {
	// Utilisation d'un salt aléatoire et hachage SHA-256 simple pour la démo
	// En production, utiliser bcrypt ou Argon2
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const encoder = new TextEncoder();
	const data = new Uint8Array([...encoder.encode(password), ...salt]);
	const hash = await crypto.subtle.digest('SHA-256', data);
	return encodeBase64url(new Uint8Array([...salt, ...new Uint8Array(hash)]));
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
	try {
		const decoded = new Uint8Array(24 + 32); // 16 bytes salt + 32 bytes hash
		// Décoder la base64url
		const saltAndHash = Uint8Array.from(atob(hashedPassword.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
		
		const salt = saltAndHash.slice(0, 16);
		const originalHash = saltAndHash.slice(16);
		
		const encoder = new TextEncoder();
		const data = new Uint8Array([...encoder.encode(password), ...salt]);
		const hash = await crypto.subtle.digest('SHA-256', data);
		
		return Buffer.from(originalHash).equals(Buffer.from(hash));
	} catch {
		return false;
	}
}

export function generateUserId(): string {
	return encodeBase64url(crypto.getRandomValues(new Uint8Array(15)));
}

const DAY_IN_MS = 1000 * 60 * 60 * 24;

export const sessionCookieName = 'auth-session';

export function generateSessionToken() {
	const bytes = crypto.getRandomValues(new Uint8Array(18));
	const token = encodeBase64url(bytes);
	return token;
}

export async function createSession(token: string, userId: string) {
	const sessionId = encodeHexLowerCase(sha256(new TextEncoder().encode(token)));
	const session: table.Session = {
		id: sessionId,
		userId,
		expiresAt: new Date(Date.now() + DAY_IN_MS * 30)
	};
	await db.insert(table.session).values(session);
	return session;
}

export async function validateSessionToken(token: string) {
	const sessionId = encodeHexLowerCase(sha256(new TextEncoder().encode(token)));
	const [result] = await db
		.select({
			// Données utilisateur adaptées au schéma KPSULL
			user: {
				id: table.user.id, 
				email: table.user.email,
				role: table.user.role,
				firstName: table.user.firstName,
				lastName: table.user.lastName,
				avatar: table.user.avatar,
				isEmailVerified: table.user.isEmailVerified
			},
			session: table.session
		})
		.from(table.session)
		.innerJoin(table.user, eq(table.session.userId, table.user.id))
		.where(eq(table.session.id, sessionId));

	if (!result) {
		return { session: null, user: null };
	}
	const { session, user } = result;

	const sessionExpired = Date.now() >= session.expiresAt.getTime();
	if (sessionExpired) {
		await db.delete(table.session).where(eq(table.session.id, session.id));
		return { session: null, user: null };
	}

	const renewSession = Date.now() >= session.expiresAt.getTime() - DAY_IN_MS * 15;
	if (renewSession) {
		session.expiresAt = new Date(Date.now() + DAY_IN_MS * 30);
		await db
			.update(table.session)
			.set({ expiresAt: session.expiresAt })
			.where(eq(table.session.id, session.id));
	}

	return { session, user };
}

export type SessionValidationResult = Awaited<ReturnType<typeof validateSessionToken>>;

export async function invalidateSession(sessionId: string) {
	await db.delete(table.session).where(eq(table.session.id, sessionId));
}

export function setSessionTokenCookie(event: RequestEvent | SimplifiedRequestEvent, token: string, expiresAt: Date) {
	event.cookies.set(sessionCookieName, token, {
		expires: expiresAt,
		path: '/'
	});
}

export function deleteSessionTokenCookie(event: RequestEvent | SimplifiedRequestEvent) {
	event.cookies.delete(sessionCookieName, {
		path: '/'
	});
}

// Fonctions pour la gestion des utilisateurs
export async function createUser(data: {
	email: string;
	password: string;
	firstName: string;
	lastName: string;
	role: 'client' | 'creator';
	phone?: string;
}) {
	const userId = generateUserId();
	const hashedPassword = await hashPassword(data.password);

	const user: typeof table.user.$inferInsert = {
		id: userId,
		email: data.email,
		hashedPassword,
		role: data.role,
		firstName: data.firstName,
		lastName: data.lastName,
		phone: data.phone,
		isEmailVerified: false
	};

	await db.insert(table.user).values(user);
	return userId;
}

export async function authenticateUser(email: string, password: string) {
	const [user] = await db
		.select()
		.from(table.user)
		.where(eq(table.user.email, email));

	if (!user) {
		return null;
	}

	const validPassword = await verifyPassword(password, user.hashedPassword);
	if (!validPassword) {
		return null;
	}

	return {
		id: user.id,
		email: user.email,
		role: user.role,
		firstName: user.firstName,
		lastName: user.lastName,
		isEmailVerified: user.isEmailVerified
	};
}

export async function getUserByEmail(email: string) {
	const [user] = await db
		.select()
		.from(table.user)
		.where(eq(table.user.email, email));
	
	return user || null;
}

export async function getUserById(id: string) {
	const [user] = await db
		.select()
		.from(table.user)
		.where(eq(table.user.id, id));
	
	return user || null;
}
