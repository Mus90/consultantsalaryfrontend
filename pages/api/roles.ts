import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '@/lib/jwt-middleware'
import axios from 'axios'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000'

// Configure axios for HTTPS in development
const axiosConfig = {
    httpsAgent: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0' ?
        new (require('https').Agent)({ rejectUnauthorized: false }) : undefined,
    timeout: 30000
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
    try {
        // Use real backend only
        switch (req.method) {
            case 'GET':
                if (req.query.id) {
                    const response = await axios.get(`${BACKEND_URL}/api/v1/Roles/${req.query.id}`, axiosConfig)
                    return res.status(200).json(response.data)
                } else {
                    const response = await axios.get(`${BACKEND_URL}/api/v1/Roles`, axiosConfig)
                    return res.status(200).json(response.data)
                }

            case 'PUT':
                if (req.query.id && req.query.rate) {
                    const response = await axios.put(`${BACKEND_URL}/api/v1/Roles/${req.query.id}/rate`,
                        { ratePerHour: parseFloat(req.query.rate as string) }, axiosConfig)
                    return res.status(200).json(response.data)
                }
                return res.status(400).json({ error: 'Role ID and rate are required for PUT requests' })

            default:
                return res.status(405).json({ error: 'Method not allowed' })
        }
    } catch (error: any) {
        console.error('Roles API error:', error)

        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({
                error: 'Backend service unavailable',
                message: 'Unable to connect to the backend service. Please ensure the backend is running.'
            })
        }

        if (error.code === 'ENOTFOUND') {
            return res.status(503).json({
                error: 'Backend service not found',
                message: 'Backend service could not be reached. Check the BACKEND_URL configuration.'
            })
        }

        res.status(error.response?.status || 500).json({
            error: error.response?.data?.error || 'Failed to process roles request',
            message: error.response?.data?.message || 'An error occurred while processing your request'
        })
    }
}

export default withAuth(handler)
