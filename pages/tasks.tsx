import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { Layout } from '../components/Layout'
import { api } from '../services/api'
import { Plus, Edit2, Trash2 } from 'lucide-react'

interface Task {
    id: string
    name: string
    description: string
    consultantId?: string
}

interface Consultant {
    id: string
    firstName: string
    lastName: string
    email: string
    roleId: string
    roleName: string
}

export default function TasksPage() {
    const { user } = useAuth()
    const [showForm, setShowForm] = useState(false)
    const [editingItem, setEditingItem] = useState<Task | null>(null)
    const queryClient = useQueryClient()

    // Fetch tasks
    const { data: tasks = [], isLoading } = useQuery({
        queryKey: ['tasks'],
        queryFn: async () => {
            const response = await api.get('/Tasks')
            return response.data
        }
    })

    // Fetch consultants for assignment dropdown
    const { data: consultants = [] } = useQuery({
        queryKey: ['consultants'],
        queryFn: async () => {
            const response = await api.get('/consultants')
            return response.data
        }
    })

    // Create task mutation
    const createMutation = useMutation({
        mutationFn: async (data: Partial<Task>) => {
            const response = await api.post('/Tasks', data)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            setShowForm(false)
            setEditingItem(null)
        }
    })

    // Update task mutation
    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<Task> }) => {
            const response = await api.put(`/Tasks/${id}`, data)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            setShowForm(false)
            setEditingItem(null)
        }
    })

    // Delete task mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await api.delete(`/Tasks/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
        }
    })

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const consultantId = formData.get('consultantId') as string
        const data: Partial<Task> = {
            name: formData.get('name') as string,
            description: formData.get('description') as string,
        }

        // Only add consultantId if it has a value
        if (consultantId && consultantId !== '') {
            data.consultantId = consultantId
        }

        if (editingItem) {
            updateMutation.mutate({ id: editingItem.id, data })
        } else {
            createMutation.mutate(data)
        }
    }

    const handleEdit = (task: Task) => {
        setEditingItem(task)
        setShowForm(true)
    }

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this task?')) {
            deleteMutation.mutate(id)
        }
    }

    return (
        <ProtectedRoute requiredRole="Manager">
            <Layout>
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Manage Tasks</h1>
                            <p className="text-gray-600">Create and manage tasks for consultants</p>
                        </div>
                        <button
                            onClick={() => setShowForm(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Task
                        </button>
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
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {isLoading ? (
                                        <tr><td colSpan={4} className="px-6 py-4 text-center">Loading...</td></tr>
                                    ) : tasks.map((task: Task) => {
                                        const assignedConsultant = consultants.find((c: Consultant) => c.id === task.consultantId)
                                        return (
                                            <tr key={task.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.name}</td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{task.description}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {assignedConsultant ? `${assignedConsultant.firstName} ${assignedConsultant.lastName}` : 'Unassigned'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button
                                                        onClick={() => handleEdit(task)}
                                                        className="text-indigo-600 hover:text-indigo-900 mr-3"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(task.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Form Modal */}
                    {showForm && (
                        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
                            <div className="bg-white rounded-lg p-6 w-96">
                                <h3 className="text-lg font-medium mb-4">
                                    {editingItem ? 'Edit Task' : 'Add Task'}
                                </h3>
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Task Name</label>
                                        <input
                                            name="name"
                                            type="text"
                                            required
                                            defaultValue={editingItem?.name || ''}
                                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                        <textarea
                                            name="description"
                                            required
                                            defaultValue={editingItem?.description || ''}
                                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                                            rows={3}
                                        />
                                    </div>
                                    {user?.role === 'Manager' && (
                                        <div className="mb-4">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Assign to Consultant</label>
                                            <select
                                                name="consultantId"
                                                defaultValue={editingItem?.consultantId || ''}
                                                className="w-full border border-gray-300 rounded-md px-3 py-2"
                                            >
                                                <option value="">Unassigned</option>
                                                {consultants.map((consultant: Consultant) => (
                                                    <option key={consultant.id} value={consultant.id}>
                                                        {consultant.firstName} {consultant.lastName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <div className="flex justify-end space-x-3">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowForm(false)
                                                setEditingItem(null)
                                            }}
                                            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                            disabled={createMutation.isPending || updateMutation.isPending}
                                        >
                                            {createMutation.isPending || updateMutation.isPending ? 'Saving...' : (editingItem ? 'Update' : 'Add')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </Layout>
        </ProtectedRoute>
    )
}
