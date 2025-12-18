import type { NextApiRequest, NextApiResponse } from 'next'

// Mock user database for testing
const mockUsers = [
    {
        id: '1',
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password',
        role: 'Admin'
    },
    {
        id: '2',
        name: 'Manager User',
        email: 'manager@example.com',
        password: 'password',
        role: 'Manager'
    },
    {
        id: '3',
        name: 'Consultant User',
        email: 'consultant@example.com',
        password: 'password',
        role: 'Consultant'
    }
]

// Simple JWT-like token generation (for demo purposes only)
function generateMockToken(payload: any): string {
    return Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString('base64')
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') {
        return res.status(405).json({
            error: 'Method not allowed',
            allowedMethods: ['POST']
        })
    }

    try {
        const { email, password } = req.body

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                error: 'Missing credentials',
                message: 'Email and password are required'
            })
        }

        // Find user in mock database
        const user = mockUsers.find(u => u.email === email && u.password === password)

        if (!user) {
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Email or password is incorrect'
            })
        }

        // Generate token
        const token = generateMockToken({
            id: user.id,
            email: user.email,
            role: user.role
        })

        // Set HTTP-only cookie
        res.setHeader('Set-Cookie', `token=${token}; HttpOnly; SameSite=Strict; Max-Age=${7 * 24 * 60 * 60}; Path=/`)

        // Return user data and token
        res.status(200).json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token,
            expiresIn: '7d'
        })
    } catch (error: any) {
        console.error('Login error:', error)
        res.status(500).json({
            error: 'Internal server error',
            message: 'An unexpected error occurred during login'
        })
    }
}
