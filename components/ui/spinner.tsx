import React from 'react'

interface SpinnerProps {
    className?: string
}

export function Spinner({ className = '' }: SpinnerProps) {
    return (
        <div
            className={`animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 ${className}`}
            role="status"
            aria-label="Loading"
        >
            <span className="sr-only">Loading...</span>
        </div>
    )
}
