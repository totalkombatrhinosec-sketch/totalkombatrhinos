export const API_URL =
    import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api');

export const API_BASE = API_URL.replace(/\/api\/?$/, '');
