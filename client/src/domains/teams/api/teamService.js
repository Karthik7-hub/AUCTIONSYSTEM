import apiClient from '@services/api/client';

export const createTeam = (payload) => {
    return apiClient.post('/api/teams', payload);
};

export const bulkImportTeams = (auctionId, teams) => {
    return apiClient.post('/api/teams/bulk', { auctionId, teams });
};

export const updateTeam = (id, payload) => {
    return apiClient.put(`/api/teams/${id}`, payload);
};

export const deleteTeam = (id) => {
    return apiClient.delete(`/api/teams/${id}`);
};


