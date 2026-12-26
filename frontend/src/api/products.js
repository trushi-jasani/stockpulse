import { request } from './client.js';

// GET /api/products -> Spring Page { content, totalElements, totalPages, number, size }
// Some Spring versions nest the paging fields under "page"; normalise both shapes.
function normalisePage(p) {
  const meta = p.page || p;
  return {
    content: p.content || [],
    totalElements: meta.totalElements ?? (p.content || []).length,
    totalPages: meta.totalPages ?? 1,
    number: meta.number ?? 0,
    size: meta.size ?? (p.content || []).length,
  };
}

export const productsApi = {
  list: async ({ search, categoryId, active, page = 0, size = 20, sort = 'id,asc' } = {}, signal) =>
    normalisePage(await request('/api/products', { params: { search, categoryId, active, page, size, sort }, signal })),
  get: (id, signal) => request(`/api/products/${id}`, { signal }),
  create: (body) => request('/api/products', { method: 'POST', body }),
  update: (id, body) => request(`/api/products/${id}`, { method: 'PUT', body }),
  setActive: (id, active) => request(`/api/products/${id}/status`, { method: 'PATCH', body: { active } }),
};

export const PRODUCT_UNITS = ['PIECE', 'BOX', 'PACK', 'KG', 'GRAM', 'LITRE', 'ML', 'METER'];
