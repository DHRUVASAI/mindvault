import { NextRequest, NextResponse } from 'next/server'
import { findUserByEmail, createUser, hashPassword, createToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
    try {
        const { name, email, password } = await req.json()

        if (!name || !email || !password) {
            return NextResponse.json(
                { error: 'Name, email, and password are required' },
                { status: 400 }
            )
        }

        if (password.length < 6) {
            return NextResponse.json(
                { error: 'Password must be at least 6 characters' },
                { status: 400 }
            )
        }

        const existingUser = findUserByEmail(email)
        if (existingUser) {
            return NextResponse.json(
                { error: 'An account with this email already exists' },
                { status: 409 }
            )
        }

        const passwordHash = await hashPassword(password)
        const user = createUser(name, email, passwordHash)
        const token = await createToken(user.id, user.email, user.name)

        return NextResponse.json({
            token,
            user: { id: user.id, name: user.name, email: user.email },
        })
    } catch {
        return NextResponse.json(
            { error: 'Something went wrong' },
            { status: 500 }
        )
    }
}
