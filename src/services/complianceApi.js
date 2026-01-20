import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api/v1';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000,
});

/**
 * Audit Logs API
 */
export async function getAuditLogs() {
    const response = await api.get('/audit_logs');
    const logs = Array.isArray(response.data) ? response.data : (response.data.audit_logs || []);
    return { data: logs };
}

/**
 * Violations API
 */
export async function getViolations() {
    const response = await api.get('/violations');
    const violations = Array.isArray(response.data) ? response.data : (response.data.violations || []);
    return { data: violations };
}

export async function resolveViolation(id, resolvedBy = 'Current User') {
    const response = await api.put(`/violations/${id}`, {
        status: 'Resolved',
        resolvedAt: new Date().toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        }),
        resolvedBy
    });
    return { data: response.data };
}
