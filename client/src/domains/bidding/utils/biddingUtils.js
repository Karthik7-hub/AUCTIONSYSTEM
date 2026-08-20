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
