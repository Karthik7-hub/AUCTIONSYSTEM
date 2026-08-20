import { useMemo } from 'react';

/**
 * Hook calculating real-time tournament statistics, finances, and sales breakdown
 */
export function useTournamentMetrics({ data, config }) {
    const isCompleted = config?.status === 'completed' || config?.isActive === false;
    const totalBudget = (data?.teams || []).reduce((acc, t) => acc + (t.budget || 0), 0);
    const totalSpent = (data?.teams || []).reduce((acc, t) => acc + (t.spent || 0), 0);

    const soldPlayers = useMemo(() => (data?.players || []).filter(p => p.isSold), [data?.players]);
    const unsoldPlayers = useMemo(() => (data?.players || []).filter(p => p.isUnsold), [data?.players]);
    const poolCount = (data?.players || []).length;
    const soldCount = soldPlayers.length;
    const unsoldCount = unsoldPlayers.length;

    const remainingPurse = totalBudget - totalSpent;

    const avgBid = useMemo(() => {
        return soldCount > 0 ? (soldPlayers.reduce((sum, p) => sum + (p.soldPrice || 0), 0) / soldCount) : 0;
    }, [soldPlayers, soldCount]);

    const highestBidPlayer = useMemo(() => {
        if (soldCount === 0) return null;
        return [...soldPlayers].sort((a, b) => (b.soldPrice || 0) - (a.soldPrice || 0))[0];
    }, [soldPlayers, soldCount]);

    const highestBidTeam = useMemo(() => {
        if (!highestBidPlayer) return null;
        return (data?.teams || []).find(t => t._id === highestBidPlayer.soldTo);
    }, [highestBidPlayer, data?.teams]);

    const recentSoldPlayers = useMemo(() => {
        return [...soldPlayers].sort((a, b) => {
            const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
            const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
            return timeB - timeA;
        }).slice(0, 5);
    }, [soldPlayers]);

    return {
        isCompleted,
        totalBudget,
        totalSpent,
        remainingPurse,
        poolCount,
        soldCount,
        unsoldCount,
        soldPlayers,
        unsoldPlayers,
        avgBid,
        highestBidPlayer,
        highestBidTeam,
        recentSoldPlayers
    };
}
