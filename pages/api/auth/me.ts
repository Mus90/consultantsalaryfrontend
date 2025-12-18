import { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'

async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' })
    }

    try {
        const authHeader = req.headers.authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' })
        }

        const token = authHeader.substring(7)

        // Decode JWT without verification (we trust the backend token)
        const decoded = jwt.decode(token) as any

        if (!decoded || !decoded.email || !decoded.role) {
            return res.status(401).json({ error: 'Invalid token format' })
        }

        // Extract user info directly from JWT token
        const user = {
            id: decoded.sub || decoded.id,
            name: decoded.email.split('@')[0], // Use email prefix as name
            email: decoded.email,
            role: decoded.role
        }

        res.status(200).json({
            user
        })
    } catch (error: any) {
        console.error('Get user error:', error)
        res.status(500).json({
            error: 'Failed to get user',
            message: 'An error occurred while fetching user details'
        })
    }
}

export default handler
