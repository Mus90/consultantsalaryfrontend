import type { AppProps } from 'next/app'
import { ReactQueryProvider } from '../lib/react-query'
import { AuthProvider } from '../contexts/AuthContext'
import '../styles/globals.css'

export default function App({ Component, pageProps }: AppProps) {
    return (
        <ReactQueryProvider>
            <AuthProvider>
                <Component {...pageProps} />
            </AuthProvider>
        </ReactQueryProvider>
    )
}
