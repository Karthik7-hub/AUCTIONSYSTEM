/**
 * Bidding Domain Utilities
 * Pure domain logic for bid calculation, increments, and validation.
 */

/**
 * Calculates default bid increments based on current bid level
 * @param {number} currentBid 
 * @returns {number} increment amount
 */
export const getBidIncrement = (currentBid) => {
    if (currentBid < 100) return 10;
    if (currentBid < 500) return 20;
    if (currentBid < 1000) return 50;
    return 100;
};

/**
 * Calculates next minimum valid bid
 * @param {number} currentBid 
 * @param {number} basePrice 
 * @returns {number}
 */
export const calculateNextBid = (currentBid, basePrice = 20) => {
    if (!currentBid || currentBid <= 0) {
        return basePrice;
    }
    return currentBid + getBidIncrement(currentBid);
};

/**
 * Validates if a team can place a bid of a given amount
 * @param {object} team 
 * @param {number} bidAmount 
 * @param {number} [minimumSquadReserve=0] 
 * @returns {{ valid: boolean, reason?: string }}
 */
export const canTeamPlaceBid = (team, bidAmount, minimumSquadReserve = 0) => {
    if (!team) return { valid: false, reason: 'Team not selected' };
    const remainingPurse = team.budget - (team.spent || 0);
    if (bidAmount > remainingPurse) {
        return {
            valid: false,
            reason: `Insufficient purse! Remaining: ₹${remainingPurse}L, Bid: ₹${bidAmount}L`
        };
    }
    return { valid: true };
};

const extractEntityId = (val) => {
    if (!val) return null;
    if (typeof val === 'object' && val._id) return String(val._id);
    return String(val);
};

/**
 * Reconciles a player's undo-stack bidHistory with confirmed sale metadata
 * (`soldTo` and `soldPrice`) so the final winning bid appears once at the top.
 * @param {object|null} historyPlayer
 * @param {Map<string, object>} [teamMap]
 */
export const buildBidHistorySummary = (historyPlayer, teamMap) => {
    if (!historyPlayer) {
        return {
            isSold: false,
            winningTeam: null,
            finalPrice: 0,
            winningBid: null,
            previousBids: [],
            basePrice: 0
        };
    }

    const resolveTeam = (teamId, fallbackName, fallbackColor) => {
        const key = extractEntityId(teamId);
        if (key && teamMap && typeof teamMap.get === 'function') {
            const matched = teamMap.get(key);
            if (matched) return matched;
        }
        if (fallbackName) {
            return {
                _id: key,
                name: fallbackName,
                color: fallbackColor || '#3B82F6'
            };
        }
        return null;
    };

    const rawHistory = Array.isArray(historyPlayer.bidHistory) ? historyPlayer.bidHistory : [];
    const baseEntry = rawHistory.find(entry => entry && !entry.leader);
    const basePrice = Number(baseEntry?.bid ?? historyPlayer.basePrice ?? 20);

    const winningTeamId = extractEntityId(historyPlayer.soldTo);
    const winningTeam = resolveTeam(winningTeamId, historyPlayer.teamName, historyPlayer.teamColor);
    const isSold = Boolean(historyPlayer.isSold || winningTeamId || historyPlayer.teamName);
    const finalPrice = Number(historyPlayer.soldPrice ?? historyPlayer.currentBid ?? basePrice);

    const teamBidEntries = rawHistory.filter(entry => entry && entry.leader);
    const lastEntry = teamBidEntries[teamBidEntries.length - 1];
    const lastLeaderId = extractEntityId(lastEntry?.leader);

    const lastAlreadyMatchesWinner = Boolean(
        isSold
        && lastEntry
        && (
            (winningTeamId && lastLeaderId === winningTeamId)
            || (!winningTeamId && winningTeam?.name && resolveTeam(lastLeaderId)?.name === winningTeam.name)
        )
        && Number(lastEntry.bid) === finalPrice
    );

    const previousSource = lastAlreadyMatchesWinner
        ? teamBidEntries.slice(0, -1)
        : teamBidEntries;

    const previousBids = [...previousSource]
        .reverse()
        .map(entry => {
            const leaderId = extractEntityId(entry.leader);
            return {
                leader: leaderId,
                team: resolveTeam(leaderId),
                amount: Number(entry.bid ?? basePrice)
            };
        });

    const winningBid = isSold
        ? {
            team: winningTeam,
            amount: finalPrice
        }
        : null;

    return {
        isSold,
        winningTeam,
        finalPrice,
        winningBid,
        previousBids,
        basePrice
    };
};
