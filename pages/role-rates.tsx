import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import { Layout } from '../components/Layout'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { useAuth } from '../contexts/AuthContext'
import { DollarSign, Edit2, Save, X } from 'lucide-react'

interface Role {
    id: string
    name: string
    currentRatePerHour: number
}

export default function RoleRatesPage() {
    const { user } = useAuth()
    const [editingRole, setEditingRole] = useState<Role | null>(null)
    const [newRate, setNewRate] = useState<string>('')
    const queryClient = useQueryClient()

    // Fetch all roles
    const { data: roles = [], isLoading } = useQuery({
        queryKey: ['roles'],
        queryFn: async () => {
            const response = await api.get('/Roles')
            return response.data
        }
    })

    // Update role rate mutation
    const updateRateMutation = useMutation({
        mutationFn: async ({ roleId, rate }: { roleId: string; rate: number }) => {
            const response = await api.put(`/Roles/${roleId}/rate`, { ratePerHour: rate })
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['roles'] })
            setEditingRole(null)
            setNewRate('')
        },
        onError: (error) => {
            console.error('Failed to update role rate:', error)
            alert('Failed to update role rate. Please try again.')
        }
    })

    const handleEditRate = (role: Role) => {
        setEditingRole(role)
        setNewRate(role.currentRatePerHour.toString())
    }

    const handleSaveRate = () => {
        if (!editingRole || !newRate) return

        const rate = parseFloat(newRate)
        if (isNaN(rate) || rate < 0) {
            alert('Please enter a valid rate')
            return
        }

        updateRateMutation.mutate({ roleId: editingRole.id, rate })
    }

    const handleCancelEdit = () => {
        setEditingRole(null)
        setNewRate('')
    }

    if (user?.role !== 'Manager' && user?.role !== 'Admin') {
        return (
            <ProtectedRoute>
                <Layout>
                    <div className="text-center py-12">
                        <p className="text-gray-600">You don't have permission to access this page.</p>
                    </div>
                </Layout>
            </ProtectedRoute>
        )
    }

    return (
        <ProtectedRoute>
            <Layout>
                <div className="space-y-6">
                    {/* Header */}
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Role Rates Management</h1>
                        <p className="text-gray-600">Manage hourly rates for different roles</p>
                    </div>

                    {/* Roles Table */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Rate/Hour</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={3} className="px-6 py-4 text-center">Loading...</td>
                                        </tr>
                                    ) : roles.map((role: Role) => (
                                        <tr key={role.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {role.name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {editingRole?.id === role.id ? (
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={newRate}
                                                        onChange={(e) => setNewRate(e.target.value)}
                                                        className="w-24 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                        autoFocus
                                                    />
                                                ) : (
                                                    <span className="flex items-center">
                                                        <DollarSign className="h-4 w-4 mr-1 text-green-600" />
                                                        {role.currentRatePerHour.toFixed(2)}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                {editingRole?.id === role.id ? (
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={handleSaveRate}
                                                            disabled={updateRateMutation.isPending}
                                                            className="text-green-600 hover:text-green-900 disabled:opacity-50"
                                                        >
                                                            <Save className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={handleCancelEdit}
                                                            className="text-gray-600 hover:text-gray-900"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => handleEditRate(role)}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Summary Card */}
                    <div className="bg-blue-50 rounded-lg p-6">
                        <h3 className="text-lg font-medium text-blue-900 mb-2">Rate Management</h3>
                        <p className="text-blue-700">
                            Click the edit icon to update hourly rates for each role. Rates are used to calculate earnings in time entries.
                        </p>
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    )
}
