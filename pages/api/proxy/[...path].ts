import { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '@/lib/jwt-middleware'
import axios from 'axios'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

async function handler(req: NextApiRequest, res: NextApiResponse, decoded: any) {
    try {
        const { method, query, body, headers } = req
        const path = query.path as string[]

        if (!path || path.length === 0) {
            return res.status(400).json({ error: 'Path is required' })
        }

        const backendPath = path.join('/')
        const url = `${BACKEND_URL}/${backendPath}`

        // Remove host-specific headers
        const { host, ...forwardedHeaders } = headers

        // Make request to backend
        const response = await axios({
            method: method as any,
            url,
            data: body,
            headers: {
                ...forwardedHeaders,
                'Content-Type': headers['content-type'] || 'application/json',
                // Forward user info to backend if needed
                'X-User-ID': decoded.id,
                'X-User-Role': decoded.role,
            },
            params: req.query,
        })

        // Forward response
        res.status(response.status).json(response.data)
    } catch (error: any) {
        console.error('Proxy error:', error)

        if (error.response) {
            res.status(error.response.status).json(error.response.data)
        } else {
            res.status(500).json({ error: 'Internal server error' })
        }
    }
}

export default withAuth(handler)
