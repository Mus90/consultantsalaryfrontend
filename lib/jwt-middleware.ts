import jwt from 'jsonwebtoken'
import type { NextApiRequest, NextApiResponse } from 'next'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export interface DecodedToken {
    id: string
    email: string
    role: string
    iat: number
    exp: number
}

export function verifyToken(token: string): DecodedToken {
    try {
        return jwt.verify(token, JWT_SECRET) as DecodedToken
    } catch (error) {
        throw new Error('Invalid token')
    }
}

export function generateToken(payload: { id: string; email: string; role: string }): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' })
}

export function withAuth(handler: (req: NextApiRequest, res: NextApiResponse, decoded: DecodedToken) => Promise<void>) {
    return async (req: NextApiRequest, res: NextApiResponse) => {
        try {
            const authHeader = req.headers.authorization
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                return res.status(401).json({ error: 'No token provided' })
            }

            const token = authHeader.substring(7)
            const decoded = verifyToken(token)

            await handler(req, res, decoded)
        } catch (error) {
            return res.status(401).json({ error: 'Invalid token' })
        }
    }
}
