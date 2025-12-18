import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useAuth } from '../../contexts/AuthContext'
import { ProtectedRoute } from '../../components/ProtectedRoute'
import { Layout } from '../../components/Layout'
import { Database, Download, Upload, Trash2, RefreshCw, AlertTriangle, CheckCircle, FileText, Users, Briefcase, Clock } from 'lucide-react'

export default function AdminDatabase() {
    const { user } = useAuth()
    const [backupStatus, setBackupStatus] = useState<'idle' | 'creating' | 'success' | 'error'>('idle')
    const [restoreStatus, setRestoreStatus] = useState<'idle' | 'restoring' | 'success' | 'error'>('idle')

    // Mock database statistics (in real app, this would come from API)
    const dbStats = {
        totalRecords: 1250,
        consultants: 45,
        tasks: 125,
        timeEntries: 1080,
        lastBackup: '2024-12-15 14:30:00',
        databaseSize: '24.5 MB',
        storageUsed: '156.8 MB',
        storageAvailable: '843.2 MB'
    }

    // Mock backup function (in real app, this would call API)
    const createBackup = async () => {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000))
        return { success: true, filename: `backup_${new Date().toISOString().split('T')[0]}.json` }
    }

    const backupMutation = useMutation({
        mutationFn: createBackup,
        onSuccess: (data) => {
            setBackupStatus('success')
            setTimeout(() => setBackupStatus('idle'), 3000)
            // In real app, would trigger file download
            console.log('Backup created:', data.filename)
        },
        onError: () => {
            setBackupStatus('error')
            setTimeout(() => setBackupStatus('idle'), 3000)
        }
    })

    const handleBackup = () => {
        setBackupStatus('creating')
        backupMutation.mutate()
    }

    const handleRestore = () => {
        setRestoreStatus('restoring')
        // Simulate restore process
        setTimeout(() => {
            setRestoreStatus('success')
            setTimeout(() => setRestoreStatus('idle'), 3000)
        }, 3000)
    }

    return (
        <ProtectedRoute requiredRole="Admin">
            <Layout>
                <div className="space-y-6">
                    {/* Header */}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Database Management</h1>
                        <p className="text-gray-600">Backup, restore, and maintain system database</p>
                    </div>

                    {/* Database Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="bg-blue-500 rounded-lg p-3">
                                    <Database className="h-6 w-6 text-white" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Total Records</p>
                                    <p className="text-2xl font-semibold text-gray-900">{dbStats.totalRecords.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="bg-green-500 rounded-lg p-3">
                                    <Users className="h-6 w-6 text-white" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Consultants</p>
                                    <p className="text-2xl font-semibold text-gray-900">{dbStats.consultants}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="bg-purple-500 rounded-lg p-3">
                                    <Briefcase className="h-6 w-6 text-white" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Tasks</p>
                                    <p className="text-2xl font-semibold text-gray-900">{dbStats.tasks}</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex items-center">
                                <div className="bg-orange-500 rounded-lg p-3">
                                    <Clock className="h-6 w-6 text-white" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-gray-600">Time Entries</p>
                                    <p className="text-2xl font-semibold text-gray-900">{dbStats.timeEntries.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Backup and Restore */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">Backup & Restore</h2>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Backup Section */}
                                <div>
                                    <h3 className="text-md font-medium text-gray-900 mb-4">Create Backup</h3>
                                    <div className="space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <p className="text-sm text-gray-600 mb-2">Last backup: {dbStats.lastBackup}</p>
                                            <p className="text-sm text-gray-600">Database size: {dbStats.databaseSize}</p>
                                        </div>
                                        <button
                                            onClick={handleBackup}
                                            disabled={backupStatus === 'creating'}
                                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                        >
                                            {backupStatus === 'creating' ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                    Creating Backup...
                                                </>
                                            ) : (
                                                <>
                                                    <Download className="h-4 w-4 mr-2" />
                                                    Create Backup
                                                </>
                                            )}
                                        </button>
                                        {backupStatus === 'success' && (
                                            <div className="bg-green-50 border border-green-200 rounded-md p-3 flex items-center">
                                                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                                                <p className="text-green-800 text-sm">Backup created successfully!</p>
                                            </div>
                                        )}
                                        {backupStatus === 'error' && (
                                            <div className="bg-red-50 border border-red-200 rounded-md p-3 flex items-center">
                                                <AlertTriangle className="h-4 w-4 text-red-600 mr-2" />
                                                <p className="text-red-800 text-sm">Failed to create backup. Please try again.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Restore Section */}
                                <div>
                                    <h3 className="text-md font-medium text-gray-900 mb-4">Restore Database</h3>
                                    <div className="space-y-4">
                                        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                                            <div className="flex items-start">
                                                <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                                                <div>
                                                    <p className="text-sm font-medium text-yellow-800">Warning</p>
                                                    <p className="text-sm text-yellow-700 mt-1">
                                                        Restoring from backup will overwrite all current data. This action cannot be undone.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                                            <p className="text-sm text-gray-600">Click to upload backup file</p>
                                            <p className="text-xs text-gray-500 mt-1">JSON files only</p>
                                            <input type="file" className="hidden" accept=".json" />
                                        </div>
                                        <button
                                            onClick={handleRestore}
                                            disabled={restoreStatus === 'restoring'}
                                            className="w-full px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                        >
                                            {restoreStatus === 'restoring' ? (
                                                <>
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                    Restoring...
                                                </>
                                            ) : (
                                                <>
                                                    <RefreshCw className="h-4 w-4 mr-2" />
                                                    Restore Database
                                                </>
                                            )}
                                        </button>
                                        {restoreStatus === 'success' && (
                                            <div className="bg-green-50 border border-green-200 rounded-md p-3 flex items-center">
                                                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                                                <p className="text-green-800 text-sm">Database restored successfully!</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Storage Information */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">Storage Information</h2>
                        </div>
                        <div className="p-6">
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm font-medium text-gray-700">Storage Usage</span>
                                        <span className="text-sm text-gray-500">{dbStats.storageUsed} / {dbStats.storageAvailable}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-blue-600 h-2 rounded-full"
                                            style={{ width: `${(parseFloat(dbStats.storageUsed) / (parseFloat(dbStats.storageUsed) + parseFloat(dbStats.storageAvailable))) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <p className="text-sm text-gray-600">Database Size</p>
                                        <p className="text-lg font-semibold text-gray-900">{dbStats.databaseSize}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <p className="text-sm text-gray-600">Used Storage</p>
                                        <p className="text-lg font-semibold text-gray-900">{dbStats.storageUsed}</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <p className="text-sm text-gray-600">Available Storage</p>
                                        <p className="text-lg font-semibold text-gray-900">{dbStats.storageAvailable}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Database Operations */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">Database Operations</h2>
                        </div>
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                                    <FileText className="h-6 w-6 text-blue-600 mb-2" />
                                    <h3 className="font-medium text-gray-900">Export Data</h3>
                                    <p className="text-sm text-gray-500">Export data to CSV/Excel</p>
                                </button>
                                <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                                    <RefreshCw className="h-6 w-6 text-green-600 mb-2" />
                                    <h3 className="font-medium text-gray-900">Optimize Database</h3>
                                    <p className="text-sm text-gray-500">Improve database performance</p>
                                </button>
                                <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                                    <Trash2 className="h-6 w-6 text-red-600 mb-2" />
                                    <h3 className="font-medium text-gray-900">Clear Logs</h3>
                                    <p className="text-sm text-gray-500">Clear system logs</p>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Recent Backups */}
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-6 border-b border-gray-200">
                            <h2 className="text-lg font-medium text-gray-900">Recent Backups</h2>
                        </div>
                        <div className="p-6">
                            <div className="space-y-3">
                                {[
                                    { date: '2024-12-15 14:30:00', size: '24.5 MB', type: 'Manual' },
                                    { date: '2024-12-14 02:00:00', size: '24.3 MB', type: 'Automatic' },
                                    { date: '2024-12-13 02:00:00', size: '24.1 MB', type: 'Automatic' },
                                    { date: '2024-12-12 02:00:00', size: '23.9 MB', type: 'Automatic' },
                                ].map((backup, index) => (
                                    <div key={index} className="flex items-center justify-between py-3 border-b border-gray-200 last:border-0">
                                        <div className="flex items-center">
                                            <FileText className="h-5 w-5 text-gray-400 mr-3" />
                                            <div>
                                                <p className="font-medium text-gray-900">backup_{backup.date.split(' ')[0]}.json</p>
                                                <p className="text-sm text-gray-500">{backup.date} • {backup.size} • {backup.type}</p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-2">
                                            <button className="text-blue-600 hover:text-blue-800 text-sm">Download</button>
                                            <button className="text-red-600 hover:text-red-800 text-sm">Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    )
}
