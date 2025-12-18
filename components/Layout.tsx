import type { ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuth } from '../contexts/AuthContext'
import { LogOut, Users, Briefcase, Clock, DollarSign, UserCheck, Shield, Settings, Database, BarChart3 } from 'lucide-react'

interface LayoutProps {
    children: ReactNode
}

export function Layout({ children }: LayoutProps) {
    const { user, logout } = useAuth()
    const router = useRouter()

    const handleLogout = () => {
        logout()
        window.location.href = '/login'
    }

    const baseNavigation = [
        { name: 'Time Entries', href: '/time-entries', icon: Clock },
    ]

    const managerNavigation = [
        { name: 'Consultants', href: '/consultants', icon: Users },
        { name: 'Tasks', href: '/tasks', icon: Briefcase },
        { name: 'Role Rates', href: '/role-rates', icon: DollarSign },
        { name: 'Task Assignments', href: '/task-assignments', icon: UserCheck },
        { name: 'Consultant Hours', href: '/consultant-hours', icon: BarChart3 },
    ]

    const adminNavigation = [
        { name: 'Admin Dashboard', href: '/admin', icon: Shield },
        { name: 'System Settings', href: '/admin/settings', icon: Settings },
        { name: 'Database', href: '/admin/database', icon: Database },
    ]

    // Build navigation based on user role
    let navigation = [...baseNavigation]

    if (user?.role === 'Manager') {
        navigation = [...navigation, ...managerNavigation]
    }

    if (user?.role === 'Admin') {
        navigation = [...navigation, ...managerNavigation, ...adminNavigation]
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="flex">
                {/* Sidebar */}
                <div className="w-64 bg-white shadow-lg">
                    <div className="p-6">
                        <h1 className="text-2xl font-bold text-gray-800">
                            {user?.role === 'Admin' ? 'Admin Portal' : user?.role === 'Manager' ? 'Manager Portal' : 'Consultant Portal'}
                        </h1>
                    </div>
                    <nav className="mt-6">
                        <div className="px-3">
                            {navigation.map((item) => {
                                const Icon = item.icon
                                const isActive = router.pathname === item.href
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        className={`flex items-center px-3 py-2 mb-2 rounded-md text-sm font-medium transition-colors ${isActive
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                            }`}
                                    >
                                        <Icon className="mr-3 h-5 w-5" />
                                        {item.name}
                                    </Link>
                                )
                            })}
                        </div>
                    </nav>
                    <div className="absolute bottom-0 w-64 p-6">
                        <div className="border-t pt-4">
                            <div className="flex items-center mb-4">
                                <div className="flex-shrink-0">
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${user?.role === 'Admin' ? 'bg-red-500' : 'bg-blue-500'
                                        }`}>
                                        <span className="text-white text-sm font-medium">
                                            {user?.name?.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                                    <p className="text-xs text-gray-500">{user?.email}</p>
                                    <p className={`text-xs font-medium ${user?.role === 'Admin' ? 'text-red-600' : 'text-blue-600'
                                        }`}>{user?.role}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-100 hover:text-gray-900 transition-colors"
                            >
                                <LogOut className="mr-3 h-5 w-5" />
                                Sign out
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main content */}
                <div className="flex-1">
                    <header className="bg-white shadow-sm border-b">
                        <div className="px-6 py-4">
                            <h2 className="text-xl font-semibold text-gray-800">
                                {navigation.find(item => item.href === router.pathname)?.name || 'Dashboard'}
                            </h2>
                        </div>
                    </header>
                    <main className="p-6">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    )
}
