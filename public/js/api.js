// Осы API_URL Netlify және Local үшін автоматты түрде жұмыс істейді
const API_URL = '/api';

const api = {
    async request(endpoint, method = 'GET', data = null) {
        const headers = {
            'Content-Type': 'application/json'
        };

        const token = localStorage.getItem('token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers
        };

        if (data) {
            config.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(`${API_URL}${endpoint}`, config);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Server error');
            }
            return result;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
};
