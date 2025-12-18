import type { NextApiRequest, NextApiResponse } from 'next'
import { withAuth } from '../../lib/jwt-middleware'
import axios from 'axios'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

async function handler(req: NextApiRequest, res: NextApiResponse, decoded: any) {
    try {
        const { method, query } = req
        const { period, type, format, consultantId, projectId } = query

        // Remove host-specific headers
        const { host, ...forwardedHeaders } = req.headers

        let url = `${BACKEND_URL}/api/v1/reports`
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
        if (type) params.append('type', type as string)
        if (format) params.append('format', format as string)
        if (consultantId) params.append('consultantId', consultantId as string)
        if (projectId) params.append('projectId', projectId as string)

        // Add query string if parameters exist
        if (params.toString()) {
            url += `?${params.toString()}`
        }

        // Handle different report types
        if (type === 'salary') {
            url = `${BACKEND_URL}/api/v1/reports/salary`
        } else if (type === 'hours') {
            url = `${BACKEND_URL}/api/v1/reports/hours`
        } else if (type === 'projects') {
            url = `${BACKEND_URL}/api/v1/reports/projects`
        }

        // Add query string for specific report type
        if (params.toString()) {
            url += `?${params.toString()}`
        }

        // Handle export functionality
        if (format === 'csv' || format === 'excel') {
            // Set appropriate headers for file download
            res.setHeader('Content-Type', format === 'csv'
                ? 'text/csv'
                : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            )
            res.setHeader('Content-Disposition', `attachment; filename="report-${period || 'all'}.${format}"`)

            // Stream the response directly
            const response = await axios(url, {
                ...axiosConfig,
                responseType: 'stream'
            })

            response.data.pipe(res)
            return
        }

        // Make request to backend with timeout
        const response = await axios(url, {
            ...axiosConfig,
            timeout: 30000, // 30 second timeout for reports
        })

        // Forward response
        res.status(response.status).json(response.data)
    } catch (error: any) {
        console.error('Reports proxy error:', error)

        if (error.code === 'ECONNABORTED') {
            return res.status(504).json({
                error: 'Request timeout',
                message: 'Report generation timed out'
            })
        }

        if (error.response) {
            // Forward backend error response
            const status = error.response.status
            const data = error.response.data

            return res.status(status).json({
                error: data.error || 'Report generation failed',
                message: data.message || 'Unable to generate report',
                ...(data.code && { code: data.code })
            })
        } else if (error.request) {
            // Network error
            return res.status(503).json({
                error: 'Service unavailable',
                message: 'Unable to connect to reporting service'
            })
        } else {
            // Other errors
            return res.status(500).json({
                error: 'Internal server error',
                message: 'An unexpected error occurred during report generation'
            })
        }
    }
}

export default withAuth(handler)
