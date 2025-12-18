import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import { Layout } from '../components/Layout'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { useAuth } from '../contexts/AuthContext'
import { UserCheck, Users, Calendar, Briefcase, Plus, X } from 'lucide-react'

interface Consultant {
    id: string
    firstName: string
    lastName: string
    email: string
    roleName: string
}

interface Task {
    id: string
    name: string
    description?: string
    consultantId?: string
    consultantName?: string
    assignedDate?: string
}

interface TaskAssignment {
    taskId: string
    consultantIds: string[]
    assignedDate: string
}

export default function TaskAssignmentsPage() {
    const { user } = useAuth()
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)
    const [selectedConsultants, setSelectedConsultants] = useState<string[]>([])
    const [assignedDate, setAssignedDate] = useState<string>(() => new Date().toISOString().split('T')[0] || '')
    const [showAssignForm, setShowAssignForm] = useState(false)
    const queryClient = useQueryClient()

    // Fetch tasks
    const { data: tasks = [], isLoading: tasksLoading } = useQuery({
        queryKey: ['tasks'],
        queryFn: async () => {
            const response = await api.get('/Tasks')
            return response.data
        }
    })

    // Fetch consultants
    const { data: consultants = [], isLoading: consultantsLoading } = useQuery({
        queryKey: ['consultants'],
        queryFn: async () => {
            const response = await api.get('/Consultants')
            return response.data
        }
    })

    // Assign task mutation
    const assignTaskMutation = useMutation({
        mutationFn: async (assignment: TaskAssignment) => {
            const response = await api.post(`/Tasks/${assignment.taskId}/assign`, {
                consultantIds: assignment.consultantIds,
                assignedDate: assignment.assignedDate
            })
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            setShowAssignForm(false)
            setSelectedTask(null)
            setSelectedConsultants([])
            setAssignedDate(new Date().toISOString().split('T')[0])
        },
        onError: (error) => {
            console.error('Failed to assign task:', error)
            alert('Failed to assign task. Please try again.')
        }
    })

    const handleAssignTask = (task: Task) => {
        setSelectedTask(task)
        setShowAssignForm(true)
        // Pre-select current consultant if task is already assigned
        if (task.consultantId) {
            setSelectedConsultants([task.consultantId])
        }
        // Set assigned date if available, otherwise use today
        if (task.assignedDate) {
            const dateStr = new Date(task.assignedDate).toISOString().split('T')[0]
            setAssignedDate(dateStr)
        }
    }

    const handleConsultantToggle = (consultantId: string) => {
        setSelectedConsultants(prev =>
            prev.includes(consultantId)
                ? prev.filter(id => id !== consultantId)
                : [...prev, consultantId]
        )
    }

    const handleSubmitAssignment = () => {
        if (!selectedTask || selectedConsultants.length === 0) {
            alert('Please select at least one consultant')
            return
        }

        assignTaskMutation.mutate({
            taskId: selectedTask.id,
            consultantIds: selectedConsultants,
            assignedDate: assignedDate
        })
    }

    const handleCancelAssignment = () => {
        setShowAssignForm(false)
        setSelectedTask(null)
        setSelectedConsultants([])
        setAssignedDate(() => new Date().toISOString().split('T')[0] || '')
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
                        <h1 className="text-2xl font-bold text-gray-900">Task Assignments</h1>
                        <p className="text-gray-600">Assign tasks to consultants</p>
                    </div>

                    {/* Tasks Table */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {tasksLoading || consultantsLoading ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-4 text-center">Loading...</td>
                                        </tr>
                                    ) : tasks.map((task: Task) => (
                                        <tr key={task.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                <div className="flex items-center">
                                                    <Briefcase className="h-4 w-4 mr-2 text-blue-500" />
                                                    {task.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {task.description || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {task.consultantName ? (
                                                    <div className="flex items-center">
                                                        <Users className="h-4 w-4 mr-2 text-green-500" />
                                                        {task.consultantName}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400">Unassigned</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {task.assignedDate ? (
                                                    <div className="flex items-center">
                                                        <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                                                        {new Date(task.assignedDate).toLocaleDateString()}
                                                    </div>
                                                ) : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => handleAssignTask(task)}
                                                    className="text-indigo-600 hover:text-indigo-900 flex items-center"
                                                >
                                                    <UserCheck className="h-4 w-4 mr-1" />
                                                    Assign
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Assignment Form Modal */}
                    {showAssignForm && selectedTask && (
                        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
                            <div className="bg-white rounded-lg p-6 w-96 max-h-96 overflow-y-auto">
                                <h3 className="text-lg font-medium mb-4">Assign Task: {selectedTask.name}</h3>

                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Consultants</label>
                                    <div className="space-y-2 max-h-48 overflow-y-auto">
                                        {consultants.map((consultant: Consultant) => (
                                            <label key={consultant.id} className="flex items-center space-x-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedConsultants.includes(consultant.id)}
                                                    onChange={() => handleConsultantToggle(consultant.id)}
                                                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <span className="text-sm text-gray-700">
                                                    {consultant.firstName} {consultant.lastName} ({consultant.roleName})
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Assigned Date</label>
                                    <input
                                        type="date"
                                        value={assignedDate}
                                        onChange={(e) => setAssignedDate(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2"
                                    />
                                </div>

                                <div className="flex justify-end space-x-3">
                                    <button
                                        onClick={handleCancelAssignment}
                                        className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSubmitAssignment}
                                        disabled={assignTaskMutation.isPending}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {assignTaskMutation.isPending ? 'Assigning...' : 'Assign Task'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Summary Card */}
                    <div className="bg-blue-50 rounded-lg p-6">
                        <h3 className="text-lg font-medium text-blue-900 mb-2">Task Assignment</h3>
                        <p className="text-blue-700">
                            Click "Assign" on any task to assign it to one or more consultants. You can assign multiple consultants to the same task.
                        </p>
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    )
}
