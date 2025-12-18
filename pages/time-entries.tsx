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
    consultantId?: string // Optional field to indicate which consultant this task is assigned to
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

export default function TimeEntriesPage() {
    const { user } = useAuth()
    const [showForm, setShowForm] = useState(false)
    const [editingItem, setEditingItem] = useState<TimeEntry | null>(null)
    const queryClient = useQueryClient()

    // Fetch time entries
    const { data: timeEntries = [], isLoading } = useQuery({
        queryKey: ['timeEntries'],
        queryFn: async () => {
            const response = await api.get('/TimeEntries')
            return response.data
        }
    })

    // Fetch consultants for dropdown
    const { data: consultants = [] } = useQuery({
        queryKey: ['consultants'],
        queryFn: async () => {
            const response = await api.get('/consultants')
            return response.data
        }
    })

    // Fetch tasks for dropdown
    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks'],
        queryFn: async () => {
            const response = await api.get('/tasks')
            return response.data
        }
    })

    // Filter tasks based on user role
    const filteredTasks = user?.role === 'Manager'
        ? tasks // Managers see all tasks
        : tasks.filter((task: Task) =>
            task.consultantId === user?.id || !task.consultantId // Consultants see only their assigned tasks or unassigned tasks
        )

    // Create time entry mutation
    const createMutation = useMutation({
        mutationFn: async (data: Partial<TimeEntry>) => {
            const response = await api.post('/TimeEntries', data)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeEntries'] })
            setShowForm(false)
            setEditingItem(null)
        },
        onError: (error) => {
            console.error('Failed to create time entry:', error)
            alert('Failed to create time entry. Please try again.')
        }
    })

    // Update time entry mutation
    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<TimeEntry> }) => {
            const response = await api.put(`/TimeEntries/${id}`, data)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeEntries'] })
            setShowForm(false)
            setEditingItem(null)
        },
        onError: (error) => {
            console.error('Failed to update time entry:', error)
            alert('Failed to update time entry. Please try again.')
        }
    })

    // Delete time entry mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await api.delete(`/TimeEntries/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['timeEntries'] })
        },
        onError: (error) => {
            console.error('Failed to delete time entry:', error)
            alert('Failed to delete time entry. Please try again.')
        }
    })

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)

        // Validate form data
        const hoursWorked = parseFloat(formData.get('hoursWorked') as string)
        if (isNaN(hoursWorked) || hoursWorked <= 0 || hoursWorked > 24) {
            alert('Please enter valid hours worked (between 0 and 24)')
            return
        }

        const data = {
            consultantId: user?.role === 'Manager' ? (formData.get('consultantId') as string) : (user?.id || ''),
            taskId: formData.get('taskId') as string,
            dateWorked: formData.get('dateWorked') as string,
            hoursWorked: hoursWorked,
        }

        // Validate required fields
        if (!data.consultantId || !data.taskId || !data.dateWorked) {
            alert('Please fill in all required fields')
            return
        }

        if (editingItem) {
            updateMutation.mutate({ id: editingItem.id, data })
        } else {
            createMutation.mutate(data)
        }
    }

    const handleEdit = (entry: TimeEntry) => {
        setEditingItem(entry)
        setShowForm(true)
    }

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this time entry?')) {
            deleteMutation.mutate(id)
        }
    }

    // Filter entries based on user role
    const filteredEntries = user?.role === 'Manager'
        ? timeEntries
        : timeEntries.filter((entry: TimeEntry) => entry.consultantId === user?.id)

    const totalHours = filteredEntries.reduce((sum: number, entry: TimeEntry) => sum + entry.hoursWorked, 0)
    const totalEarnings = filteredEntries.reduce((sum: number, entry: TimeEntry) => sum + entry.totalAmount, 0)

    return (
        <ProtectedRoute>
            <Layout>
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                {user?.role === 'Manager' ? 'All Time Entries' : 'My Time Entries'}
                            </h1>
                            <p className="text-gray-600">
                                {user?.role === 'Manager'
                                    ? 'View and manage all time entries'
                                    : 'Track your work hours and earnings'
                                }
                            </p>
                        </div>
                        <button
                            onClick={() => setShowForm(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Time Entry
                        </button>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="text-sm text-gray-600">Total Hours</div>
                            <div className="text-2xl font-bold text-gray-900">{totalHours.toFixed(1)}h</div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="text-sm text-gray-600">Total Earnings</div>
                            <div className="text-2xl font-bold text-gray-900">${totalEarnings.toFixed(2)}</div>
                        </div>
                    </div>

                    {/* Time Entries Table */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        {user?.role === 'Manager' && (
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Consultant</th>
                                        )}
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {isLoading ? (
                                        <tr><td colSpan={user?.role === 'Manager' ? 6 : 5} className="px-6 py-4 text-center">Loading...</td></tr>
                                    ) : filteredEntries.map((entry: TimeEntry) => (
                                        <tr key={entry.id}>
                                            {user?.role === 'Manager' && (
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.consultantName}</td>
                                            )}
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.taskName}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(entry.dateWorked).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.hoursWorked}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${entry.totalAmount.toFixed(2)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => handleEdit(entry)}
                                                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(entry.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Form Modal */}
                    {showForm && (
                        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
                            <div className="bg-white rounded-lg p-6 w-96">
                                <h3 className="text-lg font-medium mb-4">
                                    {editingItem ? 'Edit Time Entry' : 'Add Time Entry'}
                                </h3>
                                <form onSubmit={handleSubmit}>
                                    {user?.role === 'Manager' && (
                                        <div className="mb-4">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Consultant</label>
                                            <select name="consultantId" required className="w-full border border-gray-300 rounded-md px-3 py-2">
                                                <option value="">Select Consultant</option>
                                                {consultants.map((consultant: any) => (
                                                    <option key={consultant.id} value={consultant.id}>
                                                        {consultant.firstName} {consultant.lastName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Task</label>
                                        <select name="taskId" required className="w-full border border-gray-300 rounded-md px-3 py-2">
                                            <option value="">Select Task</option>
                                            {filteredTasks.map((task: Task) => (
                                                <option key={task.id} value={task.id}>{task.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date Worked</label>
                                        <input
                                            name="dateWorked"
                                            type="date"
                                            required
                                            defaultValue={editingItem?.dateWorked?.split('T')[0] || ''}
                                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Hours Worked</label>
                                        <input
                                            name="hoursWorked"
                                            type="number"
                                            step="0.1"
                                            required
                                            defaultValue={editingItem?.hoursWorked || ''}
                                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                                        />
                                    </div>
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
