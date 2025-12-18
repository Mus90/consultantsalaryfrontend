import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://localhost:5001/api/v1';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 600000, // 10 minutes timeout
});

// Configure HTTPS agent for development
if (process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0') {
    api.defaults.httpsAgent = new (require('https').Agent)({ rejectUnauthorized: false });
}

// Request interceptor - Add JWT token to every request
api.interceptors.request.use((config) => {
    // Only access localStorage on client side
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('jwt_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Response interceptor - Handle token expiration and timeouts
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Only access localStorage on client side
        if (typeof window !== 'undefined') {
            if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
                console.error('Request timeout:', error);
                alert('Request timed out. The server might be busy. Please try again.');
                return Promise.reject(error);
            }

            if (error.response?.status === 401) {
                // Token expired or invalid
                localStorage.removeItem('jwt_token');
                localStorage.removeItem('user_info');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;

// Consultant Hours API
export const consultantHoursApi = {
    getConsultantHours: async (taskId: string, consultantId: string) => {
        const response = await api.get(`/Tasks/${taskId}/consultant/${consultantId}/hours`);
        return response.data;
    }
};

// Tasks API
export const tasksApi = {
    getAllTasks: async () => {
        const response = await api.get('/Tasks');
        return response.data;
    }
};

// Consultants API
export const consultantsApi = {
    getAllConsultants: async () => {
        const response = await api.get('/Consultants');
        return response.data;
    }
};

// Consultant Photo API
export const consultantPhotoApi = {
    uploadPhoto: async (consultantId: string, file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.put(
            `/Consultants/${consultantId}/photo`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            }
        );
        return response.data;
    },

    getPhotoUrl: (consultantId: string) => {
        return `${API_BASE_URL}/Consultants/${consultantId}/photo`;
    }
};
