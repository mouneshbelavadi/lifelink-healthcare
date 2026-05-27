import axios from 'axios';

const api = axios.create({
    baseURL: '/api'
});

let requestCount = 0;

api.interceptors.request.use(
    (config) => {
        requestCount++;
        window.dispatchEvent(new CustomEvent('api_loading', { detail: true }));

        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        requestCount--;
        if(requestCount === 0) window.dispatchEvent(new CustomEvent('api_loading', { detail: false }));
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        requestCount--;
        if(requestCount === 0) window.dispatchEvent(new CustomEvent('api_loading', { detail: false }));
        return response;
    },
    (error) => {
        requestCount--;
        if(requestCount === 0) window.dispatchEvent(new CustomEvent('api_loading', { detail: false }));
        
        if (!error.response) {
            window.dispatchEvent(new CustomEvent('api_error', { detail: true }));
        }
        return Promise.reject(error);
    }
);

export default api;
