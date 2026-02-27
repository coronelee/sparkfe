const API_URL = 'http://localhost:5000/api';

class ApiService {
    constructor() {
        this.token = localStorage.getItem('token');
    }

    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    }

    removeToken() {
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };
        if (this.token) {
            headers['x-auth-token'] = this.token;
        }
        return headers;
    }

    async request(endpoint, options = {}) {
        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers: this.getHeaders(),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }
            return data;
        } catch (error) {
            console.error('API request error:', error);
            throw error;
        }
    }

    // Auth endpoints
    async register(userData) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
        this.setToken(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    }

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        this.setToken(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    }

    async getProfile() {
        return this.request('/auth/profile');
    }

    // Cards endpoints
    async getCards(filters = {}) {
        const params = new URLSearchParams();
        if (filters.search) params.append('search', filters.search);
        if (filters.category) params.append('category', filters.category);
        if (filters.need) {
            if (Array.isArray(filters.need)) {
                filters.need.forEach(n => params.append('need', n));
            } else {
                params.append('need', filters.need);
            }
        }

        const queryString = params.toString();
        return this.request(`/cards${queryString ? `?${queryString}` : ''}`);
    }

    async getCard(id) {
        return this.request(`/cards/${id}`);
    }

    async createCard(cardData) {
        return this.request('/cards', {
            method: 'POST',
            body: JSON.stringify(cardData),
        });
    }

    async updateCard(id, cardData) {
        return this.request(`/cards/${id}`, {
            method: 'PUT',
            body: JSON.stringify(cardData),
        });
    }

    async deleteCard(id) {
        return this.request(`/cards/${id}`, {
            method: 'DELETE',
        });
    }

    async respondToCard(id, message) {
        return this.request(`/cards/${id}/respond`, {
            method: 'POST',
            body: JSON.stringify({ message }),
        });
    }

    async getCardsStats() {
        try {
            return this.request('/cards/stats');
        } catch (error) {
            // Возвращаем заглушку, если бэкенд еще не готов
            return {
                total: 9,
                open: 9,
                users: 12
            };
        }
    }

    // Chat endpoints
    async getMyChats() {
        return this.request('/chats');
    }

    async getChatMessages(chatId) {
        return this.request(`/chats/${chatId}`);
    }

    async sendMessage(chatId, text) {
        return this.request(`/chats/${chatId}/messages`, {
            method: 'POST',
            body: JSON.stringify({ text }),
        });
    }

    async getOrCreateChat(cardId) {
        return this.request(`/chats/card/${cardId}`, {
            method: 'POST',
        });
    }

    async getUnreadCount() {
        return this.request('/chats/unread');
    }

    async markAsRead(chatId) {
        return this.request(`/chats/${chatId}/read`, {
            method: 'POST',
        });
    }
}

export default new ApiService();