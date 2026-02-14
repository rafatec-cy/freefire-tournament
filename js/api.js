// API client for local backend

// Determinar la URL base de la API automáticamente
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? '/api'
    : 'http://localhost:3000/api';

const API = {
    // Get all partidas
    async getPartidas() {
        try {
            const response = await fetch(`${API_BASE_URL}/partidas`);
            if (!response.ok) throw new Error('Error fetching partidas');
            return await response.json();
        } catch (error) {
            console.error('Error getting partidas:', error);
            throw error;
        }
    },

    // Register new inscription
    async createInscripcion(data) {
        try {
            const response = await fetch(`${API_BASE_URL}/inscripcion`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Error creating inscription');
            }

            return result;
        } catch (error) {
            console.error('Error creating inscription:', error);
            throw error;
        }
    },

    // Admin login
    async adminLogin(password) {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ password })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Login failed');
            }

            return result;
        } catch (error) {
            console.error('Error logging in:', error);
            throw error;
        }
    },

    // Get all inscriptions (admin)
    async getInscripciones(partidaId = null) {
        try {
            const url = partidaId
                ? `${API_BASE_URL}/inscripciones?partida_id=${partidaId}`
                : `${API_BASE_URL}/inscripciones`;

            const response = await fetch(url);
            if (!response.ok) throw new Error('Error fetching inscriptions');
            return await response.json();
        } catch (error) {
            console.error('Error getting inscriptions:', error);
            throw error;
        }
    },

    // Get stats
    async getStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/stats`);
            if (!response.ok) throw new Error('Error fetching stats');
            return await response.json();
        } catch (error) {
            console.error('Error getting stats:', error);
            throw error;
        }
    },

    // Export to Excel
    getExportURL(partidaId = 'todas') {
        return `${API_BASE_URL}/export/${partidaId}`;
    },

    // Get tournament date
    async getTournamentDate() {
        try {
            const response = await fetch(`${API_BASE_URL}/tournament-date`);
            if (!response.ok) throw new Error('Error fetching tournament date');
            return await response.json();
        } catch (error) {
            console.error('Error getting tournament date:', error);
            throw error;
        }
    },

    // Set tournament date (admin)
    async setTournamentDate(nuevaFecha) {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/set-tournament-date`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ nueva_fecha: nuevaFecha })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Error setting tournament date');
            }

            return result;
        } catch (error) {
            console.error('Error setting tournament date:', error);
            throw error;
        }
    },

    // Clear old data (admin)
    async clearOldData(fechaALimpiar) {
        try {
            const response = await fetch(`${API_BASE_URL}/admin/clear-old-data`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ fecha_a_limpiar: fechaALimpiar })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Error clearing old data');
            }

            return result;
        } catch (error) {
            console.error('Error clearing old data:', error);
            throw error;
        }
    }
};
