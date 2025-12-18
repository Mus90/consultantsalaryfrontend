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

async function handler(req: NextApiRequest, res: NextApiResponse, decoded: any) {
    try {
        // Use real backend only
        switch (req.method) {
            case 'GET':
                if (req.query.id) {
                    const response = await axios.get(`${BACKEND_URL}/api/v1/Tasks/${req.query.id}`, axiosConfig)
                    return res.status(200).json(response.data)
                } else if (req.query.taskId && req.query.consultantId && req.query.hours) {
                    // Hours tracking endpoint
                    const response = await axios.get(`${BACKEND_URL}/api/v1/Tasks/${req.query.taskId}/consultant/${req.query.consultantId}/hours`, axiosConfig)
                    return res.status(200).json(response.data)
                } else {
                    const response = await axios.get(`${BACKEND_URL}/api/v1/Tasks`, axiosConfig)
                    return res.status(200).json(response.data)
                }

            case 'POST':
                if (req.query.id && req.query.consultantId) {
                    // Task assignment endpoint
                    const response = await axios.post(`${BACKEND_URL}/api/v1/Tasks/${req.query.id}/assign`,
                        { consultantId: req.query.consultantId }, axiosConfig)
                    return res.status(200).json(response.data)
                } else {
                    const createResponse = await axios.post(`${BACKEND_URL}/api/v1/Tasks`, req.body, axiosConfig)
                    return res.status(200).json(createResponse.data)
                }

            case 'PUT':
                if (req.query.id) {
                    const updateResponse = await axios.put(`${BACKEND_URL}/api/v1/Tasks/${req.query.id}`, req.body, axiosConfig)
                    return res.status(200).json(updateResponse.data)
                }
                return res.status(400).json({ error: 'Task ID required for PUT requests' })

            case 'DELETE':
                if (req.query.id) {
                    await axios.delete(`${BACKEND_URL}/api/v1/Tasks/${req.query.id}`, axiosConfig)
                    return res.status(200).json({ message: 'Task deleted successfully' })
                }
                return res.status(400).json({ error: 'Task ID required for DELETE requests' })

            default:
                return res.status(405).json({ error: 'Method not allowed' })
        }
    } catch (error: any) {
        console.error('Tasks API error:', error)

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
            error: error.response?.data?.error || 'Failed to process tasks request',
            message: error.response?.data?.message || 'An error occurred while processing your request'
        })
    }
}

export default withAuth(handler)
