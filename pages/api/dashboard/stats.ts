import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '../../../lib/jwt-middleware'
import axios from 'axios'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

async function handler(req: NextApiRequest, res: NextApiResponse, decoded: any) {
    try {
        const { method, query } = req
        const { period, consultantId } = query

        // Remove host-specific headers
        const { host, ...forwardedHeaders } = req.headers

        let url = `${BACKEND_URL}/api/v1/dashboard/stats`
        let axiosConfig: any = {
            method,
            headers: {
                ...forwardedHeaders,
                'Content-Type': req.headers['content-type'] || 'application/json',
                'Authorization': req.headers.authorization,
                'X-User-ID': decoded.id,
                'X-User-Role': decoded.role,
            },
            params: {},
        }

        // Build query parameters
        const params = new URLSearchParams()

        if (period) params.append('period', period as string)
        if (consultantId) params.append('consultantId', consultantId as string)

        // Add query string if parameters exist
        if (params.toString()) {
            url += `?${params.toString()}`
        }

        // Make request to backend with timeout
        const response = await axios(url, {
            ...axiosConfig,
            timeout: 15000, // 15 second timeout
        })

        // Forward response
        res.status(response.status).json(response.data)
    } catch (error: any) {
        console.error('Dashboard stats proxy error:', error)

        if (error.code === 'ECONNABORTED') {
            return res.status(504).json({
                error: 'Request timeout',
                message: 'Dashboard service is not responding'
            })
        }

        if (error.response) {
            // Forward backend error response
            const status = error.response.status
            const data = error.response.data

            return res.status(status).json({
                error: data.error || 'Dashboard stats failed',
                message: data.message || 'Unable to fetch dashboard statistics',
                ...(data.code && { code: data.code })
            })
        } else if (error.request) {
            // Network error
            return res.status(503).json({
                error: 'Service unavailable',
                message: 'Unable to connect to dashboard service'
            })
        } else {
            // Other errors
            return res.status(500).json({
                error: 'Internal server error',
                message: 'An unexpected error occurred while fetching dashboard statistics'
            })
        }
    }
}

export default withAuth(handler)
