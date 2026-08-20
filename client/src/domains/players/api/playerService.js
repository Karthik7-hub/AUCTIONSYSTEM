import apiClient from '@services/api/client';

export const createPlayer = (payload) => {
    return apiClient.post('/api/players', payload);
};

export const bulkImportPlayers = (auctionId, players) => {
    return apiClient.post('/api/players/bulk', { auctionId, players });
};

export const deletePlayer = (id) => {
    return apiClient.delete(`/api/players/${id}`);
};

export const updatePlayer = (id, payload) => {
    return apiClient.put(`/api/players/${id}`, payload);
};
