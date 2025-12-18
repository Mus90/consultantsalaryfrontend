import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '../../../../lib/jwt-middleware'
import axios from 'axios'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

async function handler(req: NextApiRequest, res: NextApiResponse, decoded: any) {
    try {
        const { method, query, body } = req
        const { id } = query
        const { startDate, endDate, project, limit, offset } = query

        // Validate consultant ID
        if (!id || typeof id !== 'string') {
            return res.status(400).json({
                error: 'Invalid consultant ID',
                message: 'Consultant ID is required and must be a string'
            })
        }

        // Remove host-specific headers
        const { host, ...forwardedHeaders } = req.headers

        let url = `${BACKEND_URL}/api/v1/consultants/${id}/hours`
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

        if (startDate) params.append('startDate', startDate as string)
        if (endDate) params.append('endDate', endDate as string)
        if (project) params.append('project', project as string)
        if (limit) params.append('limit', limit as string)
        if (offset) params.append('offset', offset as string)

        // Add query string if parameters exist
        if (params.toString()) {
            url += `?${params.toString()}`
        }

        // Add body for POST requests (creating new hours entry)
        if (method === 'POST') {
            // Validate required fields for creating hours entry
            const { date, hours, project, description, rate } = body

            if (!date || !hours || !project) {
                return res.status(400).json({
                    error: 'Missing required fields',
                    message: 'Date, hours, and project are required',
                    required: ['date', 'hours', 'project']
                })
            }

            // Validate hours is a positive number
            if (isNaN(hours) || parseFloat(hours) <= 0) {
                return res.status(400).json({
                    error: 'Invalid hours value',
                    message: 'Hours must be a positive number'
                })
            }

            // Validate date format
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/
            if (!dateRegex.test(date)) {
                return res.status(400).json({
                    error: 'Invalid date format',
                    message: 'Date must be in YYYY-MM-DD format'
                })
            }

            axiosConfig.data = {
                date,
                hours: parseFloat(hours),
                project,
                description: description || '',
                rate: rate ? parseFloat(rate) : null
            }
        }

        // Add body for PUT requests (updating hours entry)
        if (method === 'PUT') {
            const { date, hours, project, description, rate } = body

            if (hours !== undefined && (isNaN(hours) || parseFloat(hours) < 0)) {
                return res.status(400).json({
                    error: 'Invalid hours value',
                    message: 'Hours must be a positive number'
                })
            }

            if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                return res.status(400).json({
                    error: 'Invalid date format',
                    message: 'Date must be in YYYY-MM-DD format'
                })
            }

            axiosConfig.data = {
                ...(date && { date }),
                ...(hours !== undefined && { hours: parseFloat(hours) }),
                ...(project && { project }),
                ...(description !== undefined && { description }),
                ...(rate !== undefined && { rate: parseFloat(rate) })
            }
        }

        // Make request to backend with timeout
        const response = await axios(url, {
            ...axiosConfig,
            timeout: 15000, // 15 second timeout
        })

        // Forward response
        res.status(response.status).json(response.data)
    } catch (error: any) {
        console.error('Consultant hours proxy error:', error)

        if (error.code === 'ECONNABORTED') {
            return res.status(504).json({
                error: 'Request timeout',
                message: 'Service is not responding'
            })
        }

        if (error.response) {
            // Forward backend error response
            const status = error.response.status
            const data = error.response.data

            return res.status(status).json({
                error: data.error || 'Request failed',
                message: data.message || 'Unable to process request',
                ...(data.code && { code: data.code }),
                ...(data.details && { details: data.details })
            })
        } else if (error.request) {
            // Network error
            return res.status(503).json({
                error: 'Service unavailable',
                message: 'Unable to connect to backend service'
            })
        } else {
            // Other errors
            return res.status(500).json({
                error: 'Internal server error',
                message: 'An unexpected error occurred'
            })
        }
    }
}

export default withAuth(handler)
