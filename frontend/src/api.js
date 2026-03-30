// API utility for Navexa WMS

const API_BASE_URL = '/api';
const TOKEN_KEY = 'navexa_token';

class API {
  static getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  static setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  static clearToken() {
    localStorage.removeItem(TOKEN_KEY);
  }

  // Generic fetch wrapper
  static async request(endpoint, options = {}) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      const token = this.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (response.status === 401) {
        this.clearToken();
        globalThis.dispatchEvent(new CustomEvent('auth:expired'));
      }

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const message = body?.error || response.statusText;
        throw new Error(message);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // ML fetch wrapper (proxied via /ml → /api/ml)
  static async mlRequest(endpoint) {
    const headers = {};
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`/ml${endpoint}`, { headers });

    if (response.status === 401) {
      this.clearToken();
      globalThis.dispatchEvent(new CustomEvent('auth:expired'));
    }
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(body?.error || response.statusText);
    }
    return response.json();
  }

  // Auth endpoints
  static async login(username, password) {
    const result = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (result.token) {
      this.setToken(result.token);
    }
    return result;
  }

  static async getUsers() {
    return this.request('/auth/users')
  }

  static async createUser(data) {
    return this.request('/auth/users', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  static async updateUser(id, data) {
    return this.request(`/auth/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  static async deleteUser(id) {
    return this.request(`/auth/users/${id}`, {
      method: 'DELETE',
    })
  }

  // Stats endpoints
  static async getStats() {
    return this.request('/stats');
  }

  static async getActivity(limit = 10) {
    return this.request(`/stats/activity?limit=${limit}`);
  }

  // Products endpoints
  static async getProducts(params = {}) {
    const query = new URLSearchParams()
    if (params.page) query.set('page', params.page)
    if (params.limit) query.set('limit', params.limit)
    if (params.search) query.set('search', params.search)
    if (params.category_id) query.set('category_id', params.category_id)
    const qs = query.toString()
    const result = await this.request(`/products${qs ? '?' + qs : ''}`)
    // Paginated response: { data, pagination }
    return result
  }

  // Get all products (fetch all pages, for dropdowns/pickers)
  static async getAllProducts() {
    let allProducts = []
    let page = 1
    const limit = 200
    while (true) {
      const result = await this.request(`/products?limit=${limit}&page=${page}`)
      allProducts = allProducts.concat(result.data)
      if (page >= result.pagination.totalPages) break
      page++
    }
    return allProducts
  }

  static async getProduct(id) {
    return this.request(`/products/${id}`);
  }

  static async createProduct(data) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async updateProduct(id, data) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteProduct(id) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Stock movements endpoints
  static async getMovements(params = {}) {
    const query = new URLSearchParams()
    if (params.page) query.set('page', params.page)
    if (params.limit) query.set('limit', params.limit)
    if (params.search) query.set('search', params.search)
    if (params.type) query.set('type', params.type)
    const qs = query.toString()
    return this.request(`/movements${qs ? '?' + qs : ''}`)
  }

  static async createMovement(data) {
    return this.request('/movements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async getMovementStats(days = 7) {
    return this.request(`/movements/stats/daily?days=${days}`);
  }

  // Categories endpoints
  static async getCategories() {
    return this.request('/categories');
  }

  static async createCategory(data) {
    return this.request('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async updateCategory(id, data) {
    return this.request(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteCategory(id) {
    return this.request(`/categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Zones endpoints
  static async getZones() {
    return this.request('/zones');
  }

  // Suppliers endpoints
  static async getSuppliers() {
    return this.request('/suppliers');
  }

  static async getSupplier(id) {
    return this.request(`/suppliers/${id}`);
  }

  static async createSupplier(data) {
    return this.request('/suppliers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async updateSupplier(id, data) {
    return this.request(`/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteSupplier(id) {
    return this.request(`/suppliers/${id}`, {
      method: 'DELETE',
    });
  }

  // Customers endpoints
  static async getCustomers() {
    return this.request('/customers');
  }

  static async getCustomer(id) {
    return this.request(`/customers/${id}`);
  }

  static async searchCustomers(query) {
    return this.request(`/customers/search?q=${encodeURIComponent(query)}`);
  }

  static async createCustomer(data) {
    return this.request('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async updateCustomer(id, data) {
    return this.request(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteCustomer(id) {
    return this.request(`/customers/${id}`, {
      method: 'DELETE',
    });
  }

  // Sales endpoints
  static async getSales(params = {}) {
    const query = new URLSearchParams()
    if (params.page) query.set('page', params.page)
    if (params.limit) query.set('limit', params.limit)
    if (params.search) query.set('search', params.search)
    if (params.status) query.set('status', params.status)
    if (params.source) query.set('source', params.source)
    const qs = query.toString()
    return this.request(`/sales${qs ? '?' + qs : ''}`)
  }

  static async getSale(id) {
    return this.request(`/sales/${id}`);
  }

  static async createSale(data) {
    return this.request('/sales', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async updateSaleStatus(id, status) {
    return this.request(`/sales/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  static async updateSale(id, data) {
    return this.request(`/sales/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteSale(id) {
    return this.request(`/sales/${id}`, {
      method: 'DELETE',
    });
  }

  static async getSalesStats() {
    return this.request('/sales/stats/summary');
  }

  static async getShopNames(source) {
    const params = source ? `?source=${encodeURIComponent(source)}` : '';
    return this.request(`/sales/shops${params}`);
  }

  // Warehouse endpoints
  static async getWarehouseZones() {
    return this.request('/warehouse/zones');
  }

  static async getZoneProducts(zoneId, params = {}) {
    const query = new URLSearchParams()
    if (params.page) query.set('page', params.page)
    if (params.limit) query.set('limit', params.limit)
    if (params.search) query.set('search', params.search)
    if (params.size) query.set('size', params.size)
    const qs = query.toString()
    return this.request(`/warehouse/zones/${zoneId}${qs ? '?' + qs : ''}`)
  }

  static async updateZone(zoneId, data) {
    return this.request(`/warehouse/zones/${zoneId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async getSizes() {
    return this.request('/warehouse/sizes');
  }

  // Stock Opname endpoints
  static async getOpnameSessions(params = {}) {
    const query = new URLSearchParams()
    if (params.page) query.set('page', params.page)
    if (params.limit) query.set('limit', params.limit)
    if (params.search) query.set('search', params.search)
    const qs = query.toString()
    return this.request(`/stock-opname/sessions${qs ? '?' + qs : ''}`)
  }

  static async createOpnameSession(data) {
    return this.request('/stock-opname/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async getOpnameSessionDetails(sessionId) {
    return this.request(`/stock-opname/sessions/${sessionId}`);
  }

  static async updateOpnameItem(itemId, data) {
    return this.request(`/stock-opname/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async completeOpnameSession(sessionId, autoReconcile) {
    return this.request(`/stock-opname/sessions/${sessionId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ auto_reconcile: autoReconcile }),
    });
  }

  static async deleteOpnameSession(sessionId) {
    return this.request(`/stock-opname/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  }

  // Receiving endpoints
  static async getReceivingOrders(params = {}) {
    const query = new URLSearchParams()
    if (params.page) query.set('page', params.page)
    if (params.limit) query.set('limit', params.limit)
    if (params.search) query.set('search', params.search)
    const qs = query.toString()
    return this.request(`/receiving${qs ? '?' + qs : ''}`)
  }

  static async getReceivingOrder(id) {
    return this.request(`/receiving/${id}`);
  }

  static async createReceiving(data) {
    return this.request('/receiving', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static async deleteReceiving(id) {
    return this.request(`/receiving/${id}`, {
      method: 'DELETE',
    });
  }
  // Financial Reports endpoints
  static async getReportSummary(startDate, endDate) {
    const p = new URLSearchParams()
    if (startDate) p.set('start_date', startDate)
    if (endDate) p.set('end_date', endDate)
    const qs = p.toString()
    return this.request(`/reports/summary${qs ? '?' + qs : ''}`)
  }

  static async getRevenueTrend(startDate, endDate, groupBy) {
    const p = new URLSearchParams()
    if (startDate) p.set('start_date', startDate)
    if (endDate) p.set('end_date', endDate)
    if (groupBy) p.set('group_by', groupBy)
    const qs = p.toString()
    return this.request(`/reports/revenue-trend${qs ? '?' + qs : ''}`)
  }

  static async getRevenueBySource(startDate, endDate) {
    const p = new URLSearchParams()
    if (startDate) p.set('start_date', startDate)
    if (endDate) p.set('end_date', endDate)
    const qs = p.toString()
    return this.request(`/reports/revenue-by-source${qs ? '?' + qs : ''}`)
  }

  static async getTopProducts(startDate, endDate, limit = 10) {
    const p = new URLSearchParams()
    if (startDate) p.set('start_date', startDate)
    if (endDate) p.set('end_date', endDate)
    p.set('limit', limit)
    return this.request(`/reports/top-products?${p}`)
  }

  static async getTopCustomers(startDate, endDate, limit = 10) {
    const p = new URLSearchParams()
    if (startDate) p.set('start_date', startDate)
    if (endDate) p.set('end_date', endDate)
    p.set('limit', limit)
    return this.request(`/reports/top-customers?${p}`)
  }

  static async getRevenueForecast(daysAhead = 14, historyDays = 90) {
    return this.mlRequest(`/revenue-forecast?days_ahead=${daysAhead}&history_days=${historyDays}`)
  }

  // Expenses endpoints
  static async getExpenses(params = {}) {
    const q = new URLSearchParams()
    if (params.page) q.set('page', params.page)
    if (params.limit) q.set('limit', params.limit)
    if (params.start_date) q.set('start_date', params.start_date)
    if (params.end_date) q.set('end_date', params.end_date)
    if (params.category_id) q.set('category_id', params.category_id)
    if (params.search) q.set('search', params.search)
    const qs = q.toString()
    return this.request(`/expenses${qs ? '?' + qs : ''}`)
  }

  static async getExpenseCategories() {
    return this.request('/expenses/categories')
  }

  static async getExpenseSummary(startDate, endDate) {
    const q = new URLSearchParams()
    if (startDate) q.set('start_date', startDate)
    if (endDate) q.set('end_date', endDate)
    const qs = q.toString()
    return this.request(`/expenses/summary${qs ? '?' + qs : ''}`)
  }

  static async createExpense(data) {
    return this.request('/expenses', { method: 'POST', body: JSON.stringify(data) })
  }

  static async updateExpense(id, data) {
    return this.request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) })
  }

  static async deleteExpense(id) {
    return this.request(`/expenses/${id}`, { method: 'DELETE' })
  }

  // Profit & Loss endpoints
  static async getProfitLoss(startDate, endDate) {
    const q = new URLSearchParams()
    if (startDate) q.set('start_date', startDate)
    if (endDate) q.set('end_date', endDate)
    const qs = q.toString()
    return this.request(`/reports/profit-loss${qs ? '?' + qs : ''}`)
  }

  static async getExpenseTrend(startDate, endDate) {
    const q = new URLSearchParams()
    if (startDate) q.set('start_date', startDate)
    if (endDate) q.set('end_date', endDate)
    const qs = q.toString()
    return this.request(`/reports/expense-trend${qs ? '?' + qs : ''}`)
  }

  // Fiscal Periods endpoints
  static async getPeriods(periodType) {
    const q = periodType ? `?period_type=${periodType}` : ''
    return this.request(`/periods${q}`)
  }

  static async closePeriod(data) {
    return this.request('/periods/close', { method: 'POST', body: JSON.stringify(data) })
  }

  static async getPeriodDetail(id) {
    return this.request(`/periods/${id}`)
  }

  static async reopenPeriod(id) {
    return this.request(`/periods/${id}/reopen`, { method: 'PUT' })
  }

  // ML Profit forecast
  static async getMLProfitForecast(daysAhead = 14) {
    return this.mlRequest(`/profit-forecast?days_ahead=${daysAhead}`)
  }

  // ML Analytics endpoints
  static async getMLAnomalies(days = 30) {
    return this.mlRequest(`/anomalies?days=${days}`)
  }

  static async getMLOptimize(days = 30) {
    return this.mlRequest(`/optimize?days=${days}`)
  }

  static async getMLReorderAll(leadTime = 7) {
    return this.mlRequest(`/reorder-all?lead_time=${leadTime}`)
  }

  static async getMLDemandTop() {
    return this.mlRequest('/demand-top')
  }

  static async getMLStrategy() {
    return this.mlRequest('/strategy')
  }

  // Notifications endpoints
  static async getNotifications(params = {}) {
    const query = new URLSearchParams()
    if (params.limit) query.set('limit', params.limit)
    if (params.unread_only) query.set('unread_only', 'true')
    const qs = query.toString()
    return this.request(`/notifications${qs ? '?' + qs : ''}`)
  }

  static async markNotificationRead(id) {
    return this.request(`/notifications/${id}/read`, { method: 'PUT' })
  }

  static async markAllNotificationsRead() {
    return this.request('/notifications/read-all', { method: 'PUT' })
  }

  static async generateNotifications() {
    return this.request('/notifications/generate', { method: 'POST' })
  }

  // AI Chat
  static async sendAiChat(messages) {
    return this.request('/ai-chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
    })
  }
}

export default API;
