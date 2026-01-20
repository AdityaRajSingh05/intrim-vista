import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api/v1';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000,
});

/**
 * Quality Rules API
 */
export async function getQualityRules() {
    const response = await api.get('/quality');
    const rules = Array.isArray(response.data) ? response.data : (response.data.quality || []);
    return { data: rules };
}
