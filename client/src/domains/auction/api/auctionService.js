import apiClient from '@services/api/client';

export const getAuctions = () => {
    return apiClient.get('/api/auctions');
};

export const getArchivedAuctions = () => {
    return apiClient.get('/api/auctions/archived');
};

export const createAuction = (payload) => {
    return apiClient.post('/api/create-auction', payload);
};

export const updateAuction = (id, payload) => {
    return apiClient.put(`/api/auctions/${id}`, payload);
};

export const archiveAuction = (id) => {
    return apiClient.patch(`/api/auctions/${id}/archive`);
};

export const restoreAuction = (id) => {
    return apiClient.patch(`/api/auctions/${id}/restore`);
};

export const deleteAuction = (id) => {
    return apiClient.delete(`/api/auctions/${id}`);
};

export const getAuctionInit = (auctionId) => {
    return apiClient.get(`/api/init/${auctionId}?t=${Date.now()}`);
};

export const getAuctionResults = (auctionId) => {
    return apiClient.get(`/api/auctions/${auctionId}/results?t=${Date.now()}`);
};

export const getTeamSummary = (auctionId) => {
    return apiClient.get(`/api/auctions/${auctionId}/team-summary`);
};

export const getTeamDetail = (auctionId, teamId) => {
    return apiClient.get(`/api/auctions/${auctionId}/team/${teamId}`);
};

export const getAuctionPDFData = (auctionId) => {
    return apiClient.get(`/api/auctions/${auctionId}/pdf-data`);
};
