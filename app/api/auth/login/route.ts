import { NextRequest, NextResponse } from 'next/server'
import { findUserByEmail, verifyPassword, createToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
    try {
        const { email, password } = await req.json()

        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 }
            )
        }

        const user = findUserByEmail(email)
        if (!user) {
            return NextResponse.json(
                { error: 'Invalid email or password' },
                { status: 401 }
            )
        }

        const isValid = await verifyPassword(password, user.passwordHash)
        if (!isValid) {
            return NextResponse.json(
                { error: 'Invalid email or password' },
                { status: 401 }
            )
        }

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
