import apiClient from '@services/api/client';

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
