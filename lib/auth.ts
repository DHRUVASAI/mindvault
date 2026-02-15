import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'

// In-memory user store (resets on server restart — use a DB in production)
interface User {
    id: string
    name: string
    email: string
    passwordHash: string
    createdAt: string
}

const users: Map<string, User> = new Map()

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'mindvault-secret-key-change-in-production-2024'
)

const TOKEN_EXPIRY = '7d'

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash)
}

export async function createToken(userId: string, email: string, name: string): Promise<string> {
    return new SignJWT({ userId, email, name })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(TOKEN_EXPIRY)
        .sign(JWT_SECRET)
}

export async function verifyToken(token: string): Promise<{ userId: string; email: string; name: string } | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET)
        return {
            userId: payload.userId as string,
            email: payload.email as string,
            name: payload.name as string,
        }
    } catch {
        return null
    }
}

export function findUserByEmail(email: string): User | undefined {
    for (const user of users.values()) {
        if (user.email === email) return user
    }
    return undefined
}

export function createUser(name: string, email: string, passwordHash: string): User {
    const id = Date.now().toString(36) + Math.random().toString(36).substring(2)
    const user: User = {
        id,
        name,
        email,
        passwordHash,
        createdAt: new Date().toISOString(),
    }
    users.set(id, user)
    return user
}

export function getUser(id: string): User | undefined {
    return users.get(id)
}
