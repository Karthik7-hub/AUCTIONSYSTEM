import { useMemo } from 'react';

/**
 * Custom hook for deriving and categorizing the player auction queue
 */
export function useAuctioneerQueue(data, liveState, config) {
    const categories = config?.categories?.length 
        ? config.categories 
        : ['Marquee', 'Set 1', 'Set 2', 'Set 3', 'Set 4'];

    const currentPlayer = useMemo(() => {
        return liveState?.currentPlayerId 
            ? data.players.find(p => p._id === liveState.currentPlayerId) 
            : null;
    }, [data.players, liveState?.currentPlayerId]);

    const soldPlayers = useMemo(() => {
        return data.players.filter(p => p.isSold);
    }, [data.players]);

    const unsoldPlayers = useMemo(() => {
        return data.players.filter(p => p.isUnsold);
    }, [data.players]);

    const queuePlayers = useMemo(() => {
        return data.players.filter(p => !p.isSold && !p.isUnsold && p._id !== liveState?.currentPlayerId);
    }, [data.players, liveState?.currentPlayerId]);

    // Group queue players by category
    const groupedQueue = useMemo(() => {
        const groups = {};
        queuePlayers.forEach(p => {
            const cat = p.category || 'Uncategorized';
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(p);
        });
        return groups;
    }, [queuePlayers]);

    // Dynamic categories ordered by admin configuration
    const allCategories = useMemo(() => {
        const presentCats = Object.keys(groupedQueue);
        const ordered = [];
        categories.forEach(configCat => {
            const matched = presentCats.find(pc => pc.toLowerCase() === configCat.toLowerCase());
            if (matched) {
                ordered.push(matched);
            }
        });
        presentCats.forEach(pc => {
            if (!ordered.includes(pc)) {
                ordered.push(pc);
            }
        });
        return ordered;
    }, [categories, groupedQueue]);

    // Determine set statuses (active, locked, completed) and active pool
    const setStatusList = useMemo(() => {
        const remainingByCat = {};
        allCategories.forEach(cat => {
            remainingByCat[cat] = queuePlayers.filter(
                p => (p.category || 'Uncategorized').toLowerCase() === cat.toLowerCase()
            );
        });

        let activeSetFound = null;
        const result = {};

        allCategories.forEach(cat => {
            const count = remainingByCat[cat]?.length || 0;
            if (count > 0 && !activeSetFound) {
                activeSetFound = cat;
                result[cat] = 'active';
            } else if (count > 0) {
                result[cat] = 'locked';
            } else {
                result[cat] = 'completed';
            }
        });

        return {
            remainingByCat,
            activeSet: activeSetFound,
            setPlayersCount: activeSetFound ? (remainingByCat[activeSetFound]?.length || 0) : 0,
            statuses: result,
            allCompleted: !activeSetFound && queuePlayers.length === 0
        };
    }, [allCategories, queuePlayers]);

    return {
        categories,
        currentPlayer,
        soldPlayers,
        unsoldPlayers,
        queuePlayers,
        groupedQueue,
        allCategories,
        categoryOrder: allCategories,
        setStatusList
    };
}

export default useAuctioneerQueue;
