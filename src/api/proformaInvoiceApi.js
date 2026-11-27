const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const request = async (path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message || 'Request failed');
  }
  return response.json();
};

export const getProformas = (trash = false) => request(`/api/proforma-invoices${trash ? '?trash=true' : ''}`);
export const getProforma = (id) => request(`/api/proforma-invoices/${id}`);
export const saveProforma = (proforma) => request('/api/proforma-invoices', { method: 'POST', body: JSON.stringify(proforma) });
export const updateProforma = (id, proforma) => request(`/api/proforma-invoices/${id}`, { method: 'PUT', body: JSON.stringify(proforma) });
export const deleteProforma = (id) => request(`/api/proforma-invoices/${id}`, { method: 'DELETE' });
export const restoreProforma = (id) => request(`/api/proforma-invoices/${id}/restore`, { method: 'PATCH' });
export const permanentDeleteProforma = (id) => request(`/api/proforma-invoices/${id}/permanent`, { method: 'DELETE' });
export const getNextQuotationNumber = () => request('/api/proforma-invoices/next');
