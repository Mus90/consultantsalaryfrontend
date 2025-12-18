import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Layout } from '../components/Layout'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { consultantHoursApi, tasksApi, consultantsApi } from '../services/api'
import { ConsultantHoursResponse, TimeEntry } from '../types/consultant-hours'
import { Task } from '../types/tasks'
import { Consultant } from '../types/consultants'
import { Search, Clock, DollarSign, Calendar, User, Briefcase, AlertCircle, CheckCircle, ChevronDown } from 'lucide-react'

export default function ConsultantHoursPage() {
    const [selectedTaskId, setSelectedTaskId] = useState('')
    const [selectedConsultantId, setSelectedConsultantId] = useState('')
    const [searched, setSearched] = useState(false)

    // Fetch tasks and consultants for dropdowns
    const { data: tasks, isLoading: tasksLoading } = useQuery<Task[]>({
        queryKey: ['tasks'],
        queryFn: () => tasksApi.getAllTasks(),
    })

    const { data: consultants, isLoading: consultantsLoading } = useQuery<Consultant[]>({
        queryKey: ['consultants'],
        queryFn: () => consultantsApi.getAllConsultants(),
    })

    const { data: hoursData, isLoading, error, refetch } = useQuery<ConsultantHoursResponse>({
        queryKey: ['consultantHours', selectedTaskId, selectedConsultantId],
        queryFn: () => consultantHoursApi.getConsultantHours(selectedTaskId, selectedConsultantId),
        enabled: !!selectedTaskId && !!selectedConsultantId && searched,
    })

    const handleSearch = () => {
        if (selectedTaskId && selectedConsultantId) {
            setSearched(true)
            refetch()
        }
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch()
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount)
    }

    return (
        <ProtectedRoute>
            <Layout>
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Consultant Hours</h1>
                        <p className="text-gray-600">View detailed hours worked by consultants on specific tasks</p>
                    </div>

                    {/* Search Form */}
                    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div>
                                <label htmlFor="taskSelect" className="block text-sm font-medium text-gray-700 mb-2">
                                    <Briefcase className="inline h-4 w-4 mr-1" />
                                    Select Task
                                </label>
                                <div className="relative">
                                    <select
                                        id="taskSelect"
                                        value={selectedTaskId}
                                        onChange={(e) => setSelectedTaskId(e.target.value)}
                                        disabled={tasksLoading}
                                        className="w-full px-4 py-2 pr-8 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                                    >
                                        <option value="">Choose a task...</option>
                                        {tasks?.map((task) => (
                                            <option key={task.id} value={task.id}>
                                                {task.name}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                                        <ChevronDown className="h-4 w-4 text-gray-400" />
                                    </div>
                                </div>
                                {tasksLoading && (
                                    <p className="mt-1 text-xs text-gray-500">Loading tasks...</p>
                                )}
                            </div>
                            <div>
                                <label htmlFor="consultantSelect" className="block text-sm font-medium text-gray-700 mb-2">
                                    <User className="inline h-4 w-4 mr-1" />
                                    Select Consultant
                                </label>
                                <div className="relative">
                                    <select
                                        id="consultantSelect"
                                        value={selectedConsultantId}
                                        onChange={(e) => setSelectedConsultantId(e.target.value)}
                                        disabled={consultantsLoading}
                                        className="w-full px-4 py-2 pr-8 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                                    >
                                        <option value="">Choose a consultant...</option>
                                        {consultants?.map((consultant) => (
                                            <option key={consultant.id} value={consultant.id}>
                                                {consultant.firstName} {consultant.lastName} - {consultant.email}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                                        <ChevronDown className="h-4 w-4 text-gray-400" />
                                    </div>
                                </div>
                                {consultantsLoading && (
                                    <p className="mt-1 text-xs text-gray-500">Loading consultants...</p>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={handleSearch}
                            disabled={!selectedTaskId || !selectedConsultantId || isLoading}
                            className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                            <Search className="h-4 w-4 mr-2" />
                            {isLoading ? 'Loading...' : 'Search'}
                        </button>
                    </div>

                    {/* Error State */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                            <div className="flex items-center">
                                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                                <p className="text-red-800">
                                    Failed to load consultant hours. Please check the IDs and try again.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Results */}
                    {hoursData && (
                        <div className="space-y-6">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Total Hours</p>
                                            <p className="text-2xl font-bold text-gray-900">{hoursData.totalHoursWorked}</p>
                                        </div>
                                        <Clock className="h-8 w-8 text-blue-500" />
                                    </div>
                                </div>
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Total Amount</p>
                                            <p className="text-2xl font-bold text-gray-900">{formatCurrency(hoursData.totalAmountDue)}</p>
                                        </div>
                                        <DollarSign className="h-8 w-8 text-green-500" />
                                    </div>
                                </div>
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Time Entries</p>
                                            <p className="text-2xl font-bold text-gray-900">{hoursData.timeEntryCount}</p>
                                        </div>
                                        <Calendar className="h-8 w-8 text-purple-500" />
                                    </div>
                                </div>
                                <div className="bg-white rounded-lg shadow-md p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-600">Status</p>
                                            <p className="text-sm font-semibold text-green-600">Active</p>
                                        </div>
                                        <CheckCircle className="h-8 w-8 text-green-500" />
                                    </div>
                                </div>
                            </div>

                            {/* Task and Consultant Info */}
                            <div className="bg-white rounded-lg shadow-md p-6">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">Assignment Details</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Task Name</p>
                                        <p className="text-lg font-semibold text-gray-900">{hoursData.taskName}</p>
                                        <p className="text-sm text-gray-500">ID: {hoursData.taskId}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Consultant Name</p>
                                        <p className="text-lg font-semibold text-gray-900">{hoursData.consultantName}</p>
                                        <p className="text-sm text-gray-500">ID: {hoursData.consultantId}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Time Entries Table */}
                            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-xl font-semibold text-gray-900">Time Entries</h2>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Date Worked
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Hours Worked
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Hourly Rate
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Amount
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {hoursData.timeEntries.map((entry: TimeEntry, index: number) => (
                                                <tr key={index} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {formatDate(entry.dateWorked)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {entry.hoursWorked}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {formatCurrency(entry.hourlyRate)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {formatCurrency(entry.amount)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!searched && (
                        <div className="bg-white rounded-lg shadow-md p-12 text-center">
                            <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Search for Consultant Hours</h3>
                            <p className="text-gray-600">Select a task and consultant from the dropdowns to view detailed hours information.</p>
                        </div>
                    )}
                </div>
            </Layout>
        </ProtectedRoute>
    )
}
