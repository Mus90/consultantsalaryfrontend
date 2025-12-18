import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../contexts/AuthContext'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { Layout } from '../components/Layout'
import { ConsultantAvatar } from '../components/ConsultantAvatar'
import { Plus, Edit2, Trash2 } from 'lucide-react'
import { api } from '../services/api'

interface Consultant {
    id: string
    firstName: string
    lastName: string
    email: string
    roleId: string
    roleName: string
    profileImage?: string
}

interface Role {
    id: string
    name: string
    ratePerHour: number
}

export default function ConsultantsPage() {
    const [showForm, setShowForm] = useState(false)
    const [editingItem, setEditingItem] = useState<Consultant | null>(null)
    const queryClient = useQueryClient()

    // Fetch consultants
    const { data: consultants = [], isLoading } = useQuery({
        queryKey: ['consultants'],
        queryFn: async () => {
            const response = await api.get('/Consultants')
            const consultantsData = response.data

            // Add photo URLs to consultants that have profile images
            const consultantsWithPhotos = consultantsData.map((consultant: Consultant) => {
                if (consultant.profileImage) {
                    // Generate photo URL using the same base URL as API
                    const photoUrl = `${process.env.NEXT_PUBLIC_API_URL || 'https://localhost:5001/api/v1'}/Consultants/${consultant.id}/photo`;
                    return { ...consultant, profileImage: photoUrl };
                }
                return consultant;
            });

            return consultantsWithPhotos;
        }
    })

    // Fetch roles for dropdown
    const { data: roles = [] } = useQuery({
        queryKey: ['roles'],
        queryFn: async () => {
            const response = await api.get('/Roles')
            return response.data
        }
    })

    // Create consultant mutation
    const createMutation = useMutation({
        mutationFn: async (data: Partial<Consultant>) => {
            const response = await api.post('/Consultants', data)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['consultants'] })
            setShowForm(false)
            setEditingItem(null)
        }
    })

    // Update consultant mutation
    const updateMutation = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<Consultant> }) => {
            const response = await api.put(`/Consultants/${id}`, data)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['consultants'] })
            setShowForm(false)
            setEditingItem(null)
        }
    })

    // Delete consultant mutation
    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            const response = await api.delete(`/Consultants/${id}`)
            return response.data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['consultants'] })
        }
    })

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)
        const data = {
            firstName: formData.get('firstName') as string,
            lastName: formData.get('lastName') as string,
            email: formData.get('email') as string,
            roleId: formData.get('roleId') as string,
        }

        if (editingItem) {
            updateMutation.mutate({ id: editingItem.id, data })
        } else {
            createMutation.mutate(data)
        }
    }

    const handleEdit = (consultant: Consultant) => {
        setEditingItem(consultant)
        setShowForm(true)
    }

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this consultant?')) {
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
                            <h1 className="text-2xl font-bold text-gray-900">Manage Consultants</h1>
                            <p className="text-gray-600">Add, edit, and remove consultants from the system</p>
                        </div>
                        <button
                            onClick={() => setShowForm(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Consultant
                        </button>
                    </div>

                    {/* Consultants Table */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {isLoading ? (
                                        <tr><td colSpan={4} className="px-6 py-4 text-center">Loading...</td></tr>
                                    ) : consultants.map((consultant: Consultant) => (
                                        <tr key={consultant.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 flex-shrink-0 mr-4">
                                                        <ConsultantAvatar
                                                            consultantId={consultant.id}
                                                            currentPhoto={consultant.profileImage}
                                                            firstName={consultant.firstName}
                                                            lastName={consultant.lastName}
                                                            onPhotoUpdate={(photoUrl) => {
                                                                // Update the consultant in the cache
                                                                queryClient.setQueryData(['consultants'], (old: Consultant[]) =>
                                                                    old?.map(c =>
                                                                        c.id === consultant.id
                                                                            ? { ...c, profileImage: photoUrl }
                                                                            : c
                                                                    )
                                                                );
                                                            }}
                                                        />
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {consultant.firstName} {consultant.lastName}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{consultant.email}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{consultant.roleName}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => handleEdit(consultant)}
                                                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(consultant.id)}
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
                                    {editingItem ? 'Edit Consultant' : 'Add Consultant'}
                                </h3>
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                                        <input
                                            name="firstName"
                                            type="text"
                                            required
                                            defaultValue={editingItem?.firstName || ''}
                                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                                        <input
                                            name="lastName"
                                            type="text"
                                            required
                                            defaultValue={editingItem?.lastName || ''}
                                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                        <input
                                            name="email"
                                            type="email"
                                            required
                                            defaultValue={editingItem?.email || ''}
                                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                        <select
                                            name="roleId"
                                            required
                                            defaultValue={editingItem?.roleId || ''}
                                            className="w-full border border-gray-300 rounded-md px-3 py-2"
                                        >
                                            <option value="">Select a role</option>
                                            {roles.map((role: Role) => (
                                                <option key={role.id} value={role.id}>
                                                    {role.name} (${role.ratePerHour}/hour)
                                                </option>
                                            ))}
                                        </select>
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
