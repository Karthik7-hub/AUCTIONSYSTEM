/**
 * Calculate high-contrast text color (#000000 or #ffffff) based on a given background hex color.
 * Uses the standard YIQ luminance formula. Supports both #RRGGBB and #RGB formats.
 * @param {string} hexColor - e.g. "#3B82F6", "#ffffff", or "#FFF"
 * @returns {string} - "#000000" or "#ffffff"
 */
export const getContrastColor = (hexColor) => {
    if (!hexColor || typeof hexColor !== 'string' || hexColor.charAt(0) !== '#') return '#ffffff';
    let hex = hexColor.slice(1);
    if (hex.length === 3) {
        hex = hex.split('').map(c => c + c).join('');
    }
    if (hex.length !== 6) return '#ffffff';
    
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return '#ffffff';
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return (yiq >= 128) ? '#000000' : '#ffffff';
};

/**
 * Calculate squad summary statistics for a given team
 * @param {object} team 
 * @param {Array<object>} squad 
 * @returns {object} { spent, remaining, roleCounts, squadCount }
 */
export const calculateTeamSquadStats = (team, squad = []) => {
    const spent = squad.reduce((total, p) => total + (p.soldPrice || 0), 0);
    const remaining = team ? (team.budget - spent) : 0;
    const roleCounts = {};
    squad.forEach(p => {
        if (p.role) {
            const upRole = p.role.toUpperCase();
            roleCounts[upRole] = (roleCounts[upRole] || 0) + 1;
        }
    });
    return { spent, remaining, roleCounts, squadCount: squad.length };
};
