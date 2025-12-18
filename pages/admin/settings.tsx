import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { ProtectedRoute } from '../../components/ProtectedRoute'
import { Layout } from '../../components/Layout'

export default function AdminSettings() {
    const { user } = useAuth()

    return (
        <ProtectedRoute requiredRole='Admin'>
            <Layout>
                <div className='space-y-6'>
                    <div>
                        <h1 className='text-3xl font-bold text-gray-900'>System Settings</h1>
                        <p className='text-gray-600'>Configure system-wide parameters and preferences</p>
                    </div>
                    <div className='bg-white rounded-lg shadow p-6'>
                        <p className='text-gray-600'>System settings functionality will be implemented here.</p>
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    )
}
