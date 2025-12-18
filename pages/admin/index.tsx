import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../contexts/AuthContext'
import { ProtectedRoute } from '../../components/ProtectedRoute'
import { Layout } from '../../components/Layout'
import { api } from '../../services/api'

import { Users, Briefcase, Clock, TrendingUp, Shield, Activity, AlertCircle, Database, Settings } from 'lucide-react'

interface Consultant {
    id: string
    firstName: string
    lastName: string
    email: string
    roleId: string
    roleName: string
    profileImage?: string
}

interface Task {
    id: string
    name: string
    description: string
    consultantId?: string
}

interface TimeEntry {
    id: string
    consultantId: string
    consultantName: string
    taskId: string
    taskName: string
    dateWorked: string
    hoursWorked: number
    ratePerHour: number
    totalAmount: number
}

export default function AdminDashboard() {
    const { user } = useAuth()

    // Fetch data for admin dashboard
    const { data: consultants = [] } = useQuery({
        queryKey: ['consultants'],
        queryFn: async () => {
            const response = await api.get('/Consultants')
            return response.data
        }
    })

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: async () => {
            const response = await api.get('/Tasks')
            return response.data
        }
    })

    const { data: timeEntries = [] } = useQuery({
        queryKey: ['timeEntries'],
        queryFn: async () => {
            const response = await api.get('/TimeEntries')
            return response.data
        }
    })

    // Calculate system statistics
    const totalConsultants = consultants.length
    const totalTasks = tasks.length
    const totalTimeEntries = timeEntries.length
    const totalHours = timeEntries.reduce((sum: number, entry: TimeEntry) => sum + entry.hoursWorked, 0)
    const totalEarnings = timeEntries.reduce((sum: number, entry: TimeEntry) => sum + entry.totalAmount, 0)

    const managersCount = consultants.filter((c: Consultant) => c.roleName === 'Manager').length
    const consultantsCount = consultants.filter((c: Consultant) => c.roleName === 'Consultant').length
    const assignedTasks = tasks.filter((t: Task) => t.consultantId).length
    const unassignedTasks = tasks.filter((t: Task) => !t.consultantId).length

    const systemStats = [
        {
            title: 'Total Users',
            value: totalConsultants,
            icon: Users,
            color: 'bg-blue-500',
            breakdown: `${managersCount} Managers, ${consultantsCount} Consultants`
        },
        {
            title: 'Total Tasks',
            value: totalTasks,
            icon: Briefcase,
            color: 'bg-green-500',
            breakdown: `${assignedTasks} Assigned, ${unassignedTasks} Unassigned`
        },
        {
            title: 'Time Entries',
            value: totalTimeEntries,
            icon: Clock,
            color: 'bg-purple-500',
            breakdown: `${totalHours.toFixed(1)} Total Hours`
        },
        {
            title: 'Total Revenue',
            value: `$${totalEarnings.toFixed(2)}`,
            icon: TrendingUp,
            color: 'bg-orange-500',
            breakdown: `All time earnings`
        }
    ]

    const recentActivity = timeEntries.slice(0, 10)

    return (
        <ProtectedRoute requiredRole="Admin">
            <Layout>
                <div className="space-y-6">
                    {/* Header */}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="text-gray-600">System overview and administrative controls</p>
                    </div>

                    {/* System Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {systemStats.map((stat, index) => {
                            const Icon = stat.icon
                            return (
                                <div key={index} className="bg-white rounded-lg shadow p-6">
                                    <div className="flex items-center">
                                        <div className={`${stat.color} rounded-lg p-3`}>
                                            <Icon className="h-6 w-6 text-white" />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                                            <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
                                            <p className="text-xs text-gray-500">{stat.breakdown}</p>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* Admin Actions */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">Administrative Actions</h2>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <a
                                    href="/consultants"
                                    className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <Users className="h-8 w-8 text-blue-600 mb-2" />
                                    <h3 className="font-medium text-gray-900">Manage Users</h3>
                                    <p className="text-sm text-gray-500">Add, edit, and remove users</p>
                                </a>
                                <a
                                    href="/tasks"
                                    className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <Briefcase className="h-8 w-8 text-green-600 mb-2" />
                                    <h3 className="font-medium text-gray-900">Manage Tasks</h3>
                                    <p className="text-sm text-gray-500">Create and assign tasks</p>
                                </a>
                                <a
                                    href="/admin/settings"
                                    className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <Settings className="h-8 w-8 text-purple-600 mb-2" />
                                    <h3 className="font-medium text-gray-900">System Settings</h3>
                                    <p className="text-sm text-gray-500">Configure system parameters</p>
                                </a>
                                <a
                                    href="/admin/database"
                                    className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <Database className="h-8 w-8 text-red-600 mb-2" />
                                    <h3 className="font-medium text-gray-900">Database</h3>
                                    <p className="text-sm text-gray-500">Database management</p>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* System Health */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">System Health</h2>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="flex items-center">
                                    <div className="h-3 w-3 bg-green-500 rounded-full mr-3"></div>
                                    <div>
                                        <p className="font-medium text-gray-900">API Status</p>
                                        <p className="text-sm text-gray-500">All systems operational</p>
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <div className="h-3 w-3 bg-green-500 rounded-full mr-3"></div>
                                    <div>
                                        <p className="font-medium text-gray-900">Database</p>
                                        <p className="text-sm text-gray-500">Connected and healthy</p>
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <div className="h-3 w-3 bg-green-500 rounded-full mr-3"></div>
                                    <div>
                                        <p className="font-medium text-gray-900">Authentication</p>
                                        <p className="text-sm text-gray-500">JWT service active</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">Recent System Activity</h2>
                        </div>
                        <div className="p-6">
                            {recentActivity.length > 0 ? (
                                <div className="space-y-4">
                                    {recentActivity.map((entry: TimeEntry) => (
                                        <div key={entry.id} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-0">
                                            <div className="flex items-center">
                                                <Activity className="h-5 w-5 text-gray-400 mr-3" />
                                                <div>
                                                    <p className="font-medium text-gray-900">{entry.consultantName} logged time</p>
                                                    <p className="text-sm text-gray-500">
                                                        {entry.taskName} • {new Date(entry.dateWorked).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-medium text-gray-900">{entry.hoursWorked}h</p>
                                                <p className="text-sm text-gray-500">${entry.totalAmount.toFixed(2)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-500">No recent activity</p>
                                    <p className="text-gray-400 text-sm mt-2">System activity will appear here</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">User Distribution</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Managers</span>
                                    <span className="font-medium text-gray-900">{managersCount}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Consultants</span>
                                    <span className="font-medium text-gray-900">{consultantsCount}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Total Users</span>
                                    <span className="font-medium text-gray-900">{totalConsultants}</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Task Status</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Assigned Tasks</span>
                                    <span className="font-medium text-gray-900">{assignedTasks}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Unassigned Tasks</span>
                                    <span className="font-medium text-gray-900">{unassignedTasks}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Total Tasks</span>
                                    <span className="font-medium text-gray-900">{totalTasks}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    )
}
