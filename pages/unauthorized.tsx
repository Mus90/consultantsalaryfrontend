import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '../contexts/AuthContext'
import { Shield, ArrowLeft } from 'lucide-react'

export default function UnauthorizedPage() {
    const { user } = useAuth()
    const router = useRouter()

    const handleGoBack = () => {
        router.back()
    }

    const handleGoHome = () => {
        // Redirect based on user role
        if (user?.role === 'Admin') {
            router.push('/admin')
        } else if (user?.role === 'Manager') {
            router.push('/consultants')
        } else {
            router.push('/time-entries')
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full">
                <div className="text-center">
                    <div className="flex justify-center">
                        <div className="rounded-full bg-red-100 p-3">
                            <Shield className="h-12 w-12 text-red-600" />
                        </div>
                    </div>
                    <h2 className="mt-6 text-3xl font-bold text-gray-900">Access Denied</h2>
                    <p className="mt-2 text-sm text-gray-600">
                        You don't have permission to access this page.
                    </p>
                    {user && (
                        <p className="mt-1 text-sm text-gray-500">
                            Your current role: <span className="font-medium">{user.role}</span>
                        </p>
                    )}
                </div>

                <div className="mt-8 space-y-3">
                    <button
                        onClick={handleGoHome}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Go to Dashboard
                    </button>
                    <button
                        onClick={handleGoBack}
                        className="w-full flex justify-center items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Go Back
                    </button>
                </div>

                <div className="mt-6 text-center">
                    <p className="text-xs text-gray-500">
                        If you believe this is an error, please contact your administrator.
                    </p>
                </div>
            </div>
        </div>
    )
}
