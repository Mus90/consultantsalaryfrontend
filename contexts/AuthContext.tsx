import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import jwt from 'jsonwebtoken';

interface User {
    id: string;
    email: string;
    role: string;
    name?: string;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<User>;
    logout: () => void;
    isAuthenticated: boolean;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for existing token on app load
        const token = localStorage.getItem('jwt_token');
        const userInfo = localStorage.getItem('user_info');

        if (token && userInfo) {
            try {
                setUser(JSON.parse(userInfo));
            } catch (error) {
                console.error('Failed to parse user info:', error);
                localStorage.removeItem('jwt_token');
                localStorage.removeItem('user_info');
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (email: string, password: string) => {
        try {
            console.log('Attempting login with:', { email, password: '***' });

            // Call backend login endpoint directly
            const response = await fetch('https://localhost:5001/api/v1/Auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            console.log('Backend login response status:', response.status);

            if (!response.ok) {
                console.error('Backend login failed with status:', response.status);
                throw new Error('Invalid credentials');
            }

            const data = await response.json();
            console.log('Backend login response data:', data);
            const { token } = data;

            if (!token) {
                console.error('Missing token in response:', data);
                throw new Error('Invalid response from server');
            }

            // Decode JWT to get user info
            const decoded = jwt.decode(token) as any;
            console.log('JWT token decoded:', decoded);

            // Extract user info from JWT claims
            const userId = decoded.sub;
            const userEmail = decoded.email;
            const userRole = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
            const userName = decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];

            // Create user object from JWT claims
            const userData = {
                id: userId || email.replace(/[^a-zA-Z0-9]/g, ''),
                email: userEmail || email,
                role: userRole || 'Manager',
                name: userName ? userName.split('@')[0] : email.split('@')[0] || 'User'
            };

            console.log('User data extracted from JWT:', userData);

            // Store token and user info
            localStorage.setItem('jwt_token', token);
            localStorage.setItem('user_info', JSON.stringify(userData));
            setUser(userData);
            console.log('Login successful, user:', userData);

            // Return user data for mutation success handler
            return userData;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_info');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            isAuthenticated: !!user,
            isLoading
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
