import type { NextApiRequest, NextApiResponse } from 'next'
import { generateToken } from '../../../lib/jwt-middleware'
import axios from 'axios'
import jwt from 'jsonwebtoken'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000'
const USE_MOCK_AUTH = process.env.USE_MOCK_AUTH === 'true' // Only use mock if explicitly enabled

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

// Mock authentication function
async function mockLogin(email: string, password: string) {
    const user = mockUsers.find(u => u.email === email && u.password === password)

    if (!user) {
        throw new Error('Invalid credentials')
    }

    return { user }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    console.log('Login endpoint called:', { method: req.method, body: req.body })

    if (req.method !== 'POST') {
        return res.status(405).json({
            error: 'Method not allowed',
            allowedMethods: ['POST']
        })
    }

    try {
        const { email, password } = req.body
        console.log('Login attempt with email:', email)

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                error: 'Missing credentials',
                message: 'Email and password are required'
            })
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                error: 'Invalid email format',
                message: 'Please provide a valid email address'
            })
        }

        let user: any

        if (USE_MOCK_AUTH) {
            // Use mock authentication
            const result = await mockLogin(email, password)
            user = result.user
        } else {
            // Try backend authentication
            try {
                const axiosConfig = {
                    timeout: 10000, // 10 second timeout
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Forwarded-For': req.socket.remoteAddress
                    },
                    httpsAgent: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0' ?
                        new (require('https').Agent)({ rejectUnauthorized: false }) : undefined,
                }

                const response = await axios.post(`${BACKEND_URL}/api/v1/Auth/login`, {
                    email,
                    password
                }, axiosConfig)

                console.log('Backend response:', response.data)
                const backendToken = response.data.token

                // Decode JWT without verification (we trust the backend token)
                const decoded = jwt.decode(backendToken) as any
                console.log('Backend JWT token decoded:', decoded)

                // Extract email and role from .NET JWT claims
                const extractedEmail = decoded.email || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name']
                const extractedRole = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']

                if (!decoded || !extractedEmail || !extractedRole) {
                    console.error('Missing required fields in JWT token:', { decoded, extractedEmail, extractedRole })
                    return res.status(401).json({
                        error: 'Invalid token format',
                        message: 'Backend returned invalid JWT token'
                    })
                }

                user = {
                    id: decoded.sub || decoded.id,
                    name: extractedEmail.split('@')[0], // Use email prefix as name
                    email: extractedEmail,
                    role: extractedRole
                }

                // Use backend token
                const token = backendToken

                // Set accessible cookie for frontend
                res.setHeader('Set-Cookie', `token=${token}; SameSite=Strict; Max-Age=${7 * 24 * 60 * 60}; Path=/`)

                return res.status(200).json({
                    user,
                    token,
                    expiresIn: '7d'
                })
            } catch (backendError: any) {
                console.warn('Backend unavailable, falling back to mock auth:', backendError.message)

                // Only fallback to mock if explicitly enabled
                if (USE_MOCK_AUTH) {
                    const result = await mockLogin(email, password)
                    user = result.user
                } else {
                    // Return the backend error if mock is not enabled
                    if (backendError.code === 'ECONNREFUSED') {
                        return res.status(503).json({
                            error: 'Backend service unavailable',
                            message: 'Unable to connect to the authentication service. Please ensure the backend is running.'
                        })
                    }

                    if (backendError.code === 'ENOTFOUND') {
                        return res.status(503).json({
                            error: 'Backend service not found',
                            message: 'Authentication service could not be reached. Check the BACKEND_URL configuration.'
                        })
                    }

                    return res.status(backendError.response?.status || 500).json({
                        error: backendError.response?.data?.error || 'Authentication failed',
                        message: backendError.response?.data?.message || 'Invalid credentials'
                    })
                }
            }
        }

        // Validate user data
        if (!user || !user.id || !user.email || !user.role) {
            return res.status(500).json({
                error: 'Invalid user data',
                message: 'Authentication returned incomplete user information'
            })
        }

        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role
        })

        // Set accessible cookie for frontend (not HttpOnly so JavaScript can read it)
        res.setHeader('Set-Cookie', `token=${token}; SameSite=Strict; Max-Age=${7 * 24 * 60 * 60}; Path=/`)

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

        if (error.message === 'Invalid credentials') {
            return res.status(401).json({
                error: 'Invalid credentials',
                message: 'Email or password is incorrect'
            })
        }

        if (error.code === 'ECONNABORTED') {
            return res.status(504).json({
                error: 'Request timeout',
                message: 'Authentication service is not responding'
            })
        }

        if (error.response) {
            // Backend responded with error
            const status = error.response.status
            const data = error.response.data

            return res.status(status).json({
                error: data.error || 'Authentication failed',
                message: data.message || 'Invalid credentials',
                ...(data.code && { code: data.code })
            })
        } else if (error.request) {
            // Network error - backend not reachable
            return res.status(503).json({
                error: 'Service unavailable',
                message: 'Authentication service is currently unavailable'
            })
        } else {
            // Other errors
            return res.status(500).json({
                error: 'Internal server error',
                message: 'An unexpected error occurred during login'
            })
        }
    }
}
