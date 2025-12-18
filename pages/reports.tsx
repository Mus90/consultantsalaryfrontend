import { useState } from 'react'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Layout } from '@/components/Layout'
import { useQuery } from '@tanstack/react-query'
import { Download, Calendar, DollarSign, Clock, TrendingUp } from 'lucide-react'

interface ReportData {
    period: string
    totalHours: number
    totalEarnings: number
    averageHourlyRate: number
    projects: ProjectReport[]
}

interface ProjectReport {
    name: string
    hours: number
    earnings: number
    percentage: number
}

export default function Reports() {
    const [selectedPeriod, setSelectedPeriod] = useState('current-month')
    const [reportType, setReportType] = useState('summary')

    const { data: reportData, isLoading } = useQuery<ReportData>({
        queryKey: ['reports', selectedPeriod, reportType],
        queryFn: async () => {
            const response = await fetch(`/api/proxy/reports?period=${selectedPeriod}&type=${reportType}`)
            if (!response.ok) throw new Error('Failed to fetch report data')
            return response.json()
        }
    })

    const periods = [
        { value: 'current-week', label: 'Current Week' },
        { value: 'current-month', label: 'Current Month' },
        { value: 'last-month', label: 'Last Month' },
        { value: 'current-quarter', label: 'Current Quarter' },
        { value: 'current-year', label: 'Current Year' }
    ]

    const reportTypes = [
        { value: 'summary', label: 'Summary' },
        { value: 'detailed', label: 'Detailed' },
        { value: 'projects', label: 'By Projects' }
    ]

    const handleExport = () => {
        // This would trigger an export API call
        window.open(`/api/proxy/reports/export?period=${selectedPeriod}&type=${reportType}`)
    }

    return (
        <ProtectedRoute>
            <Layout>
                <div className="space-y-6">
                    {/* Header */}
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
                            <p className="text-gray-600">Analyze your work and earnings</p>
                        </div>
                        <button
                            onClick={handleExport}
                            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                        >
                            <Download className="h-5 w-5 mr-2" />
                            Export Report
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Time Period
                                </label>
                                <select
                                    value={selectedPeriod}
                                    onChange={(e) => setSelectedPeriod(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    {periods.map(period => (
                                        <option key={period.value} value={period.value}>
                                            {period.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Report Type
                                </label>
                                <select
                                    value={reportType}
                                    onChange={(e) => setReportType(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    {reportTypes.map(type => (
                                        <option key={type.value} value={type.value}>
                                            {type.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Report Content */}
                    {isLoading ? (
                        <div className="bg-white rounded-lg shadow p-12">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                                <p className="mt-2 text-gray-600">Loading report data...</p>
                            </div>
                        </div>
                    ) : reportData ? (
                        <div className="space-y-6">
                            {/* Key Metrics */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="bg-white rounded-lg shadow p-6">
                                    <div className="flex items-center">
                                        <div className="bg-blue-500 rounded-lg p-3">
                                            <Clock className="h-6 w-6 text-white" />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">Total Hours</p>
                                            <p className="text-2xl font-semibold text-gray-900">
                                                {reportData.totalHours.toFixed(1)}h
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-lg shadow p-6">
                                    <div className="flex items-center">
                                        <div className="bg-green-500 rounded-lg p-3">
                                            <DollarSign className="h-6 w-6 text-white" />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                                            <p className="text-2xl font-semibold text-gray-900">
                                                ${reportData.totalEarnings.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-lg shadow p-6">
                                    <div className="flex items-center">
                                        <div className="bg-purple-500 rounded-lg p-3">
                                            <TrendingUp className="h-6 w-6 text-white" />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">Avg Hourly Rate</p>
                                            <p className="text-2xl font-semibold text-gray-900">
                                                ${reportData.averageHourlyRate.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-lg shadow p-6">
                                    <div className="flex items-center">
                                        <div className="bg-orange-500 rounded-lg p-3">
                                            <Calendar className="h-6 w-6 text-white" />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">Period</p>
                                            <p className="text-lg font-semibold text-gray-900">
                                                {periods.find(p => p.value === selectedPeriod)?.label}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Projects Breakdown */}
                            <div className="bg-white rounded-lg shadow">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h3 className="text-lg font-medium text-gray-900">Projects Breakdown</h3>
                                </div>
                                <div className="p-6">
                                    {reportData.projects && reportData.projects.length > 0 ? (
                                        <div className="space-y-4">
                                            {reportData.projects.map((project, index) => (
                                                <div key={index} className="flex items-center justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <span className="font-medium text-gray-900">{project.name}</span>
                                                            <span className="text-sm text-gray-600">{project.percentage.toFixed(1)}%</span>
                                                        </div>
                                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                                            <div
                                                                className="bg-blue-600 h-2 rounded-full"
                                                                style={{ width: `${project.percentage}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                    <div className="ml-6 text-right">
                                                        <p className="font-medium text-gray-900">{project.hours}h</p>
                                                        <p className="text-sm text-gray-600">${project.earnings.toFixed(2)}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <p className="text-gray-500">No project data available for this period.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Detailed View */}
                            {reportType === 'detailed' && (
                                <div className="bg-white rounded-lg shadow">
                                    <div className="px-6 py-4 border-b border-gray-200">
                                        <h3 className="text-lg font-medium text-gray-900">Detailed Breakdown</h3>
                                    </div>
                                    <div className="p-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <h4 className="font-medium text-gray-900 mb-4">Earnings Trend</h4>
                                                <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <p className="text-gray-500">Chart would be rendered here</p>
                                                </div>
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-900 mb-4">Hours Distribution</h4>
                                                <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <p className="text-gray-500">Chart would be rendered here</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white rounded-lg shadow p-12">
                            <div className="text-center">
                                <p className="text-gray-500">No data available for the selected period.</p>
                            </div>
                        </div>
                    )}
                </div>
            </Layout>
        </ProtectedRoute>
    )
}
