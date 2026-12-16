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

const parseHexRgb = (hexColor) => {
    if (!hexColor || typeof hexColor !== 'string') return { r: 59, g: 130, b: 246 };
    const trimmed = hexColor.trim();
    if (!trimmed.startsWith('#')) return { r: 59, g: 130, b: 246 };
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
        hex = hex.split('').map(c => c + c).join('');
    }
    if (hex.length !== 6) return { r: 59, g: 130, b: 246 };
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return { r: 59, g: 130, b: 246 };
    return { r, g, b };
};

const mixRgb = (base, target, weight) => {
    const r = Math.round(base.r + (target.r - base.r) * weight);
    const g = Math.round(base.g + (target.g - base.g) * weight);
    const b = Math.round(base.b + (target.b - base.b) * weight);
    return `rgb(${r}, ${g}, ${b})`;
};

/**
 * Generates dark-theme-friendly gradient & diagonal beam CSS tokens for any team color.
 * Keeps white text readable on the left while preserving vivid team glow on the right.
 * @param {string} hexColor
 * @returns {object} CSS custom properties for .team-card
 */
export const getTeamCardTheme = (hexColor) => {
    const { r, g, b } = parseHexRgb(hexColor);
    const max = Math.max(r, g, b) / 255;
    const min = Math.min(r, g, b) / 255;
    const lightness = (max + min) / 2;
    const delta = max - min;
    const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

    // Handle pure black / very dark charcoal team colors (e.g. #000000)
    if (lightness < 0.14 && saturation < 0.28) {
        return {
            '--team-base-start': '#090c14',
            '--team-base-mid': '#151a24',
            '--team-base-end': '#232a38',
            '--team-glow': 'rgba(148, 163, 184, 0.24)',
            '--team-beam-bright': 'rgba(226, 232, 240, 0.16)',
            '--team-beam-soft': 'rgba(148, 163, 184, 0.08)',
            '--team-pattern': 'rgba(255, 255, 255, 0.04)',
            '--team-border-tint': 'rgba(255, 255, 255, 0.16)'
        };
    }

    // Handle pure white / very light gray team colors (e.g. #FFFFFF)
    if (lightness > 0.85 && saturation < 0.16) {
        return {
            '--team-base-start': '#0d121d',
            '--team-base-mid': '#1e293b',
            '--team-base-end': '#334155',
            '--team-glow': 'rgba(226, 232, 240, 0.26)',
            '--team-beam-bright': 'rgba(248, 250, 252, 0.2)',
            '--team-beam-soft': 'rgba(203, 213, 225, 0.1)',
            '--team-pattern': 'rgba(255, 255, 255, 0.045)',
            '--team-border-tint': 'rgba(226, 232, 240, 0.22)'
        };
    }

    // For very dark saturated colors (e.g. deep navy/maroon), lift toward visible tone
    const lifted = lightness < 0.22
        ? {
            r: Math.min(255, Math.round(r * 1.55 + 24)),
            g: Math.min(255, Math.round(g * 1.55 + 24)),
            b: Math.min(255, Math.round(b * 1.55 + 24))
        }
        : { r, g, b };

    // Warm pure lemon yellows slightly in shadow stops so dark tones stay rich gold instead of olive
    const isPureYellow = lifted.r > 180 && lifted.g > 160 && lifted.b < 120 && (lifted.g / lifted.r) > 0.85;
    const shadowRgb = isPureYellow
        ? { r: lifted.r, g: Math.round(lifted.g * 0.82), b: lifted.b }
        : lifted;

    const baseDark = { r: 8, g: 12, b: 22 };
    const yiq = ((lifted.r * 299) + (lifted.g * 587) + (lifted.b * 114)) / 1000;
    const isBrightHue = yiq > 180;

    // Brighten beam colors slightly toward white for crisp diagonal light streaks
    const beamR = Math.min(255, Math.round(lifted.r + (255 - lifted.r) * 0.38));
    const beamG = Math.min(255, Math.round(lifted.g + (255 - lifted.g) * 0.38));
    const beamB = Math.min(255, Math.round(lifted.b + (255 - lifted.b) * 0.38));

    return {
        '--team-base-start': mixRgb(baseDark, shadowRgb, 0.16),
        '--team-base-mid': mixRgb(baseDark, shadowRgb, isBrightHue ? 0.40 : 0.44),
        '--team-base-end': mixRgb(baseDark, shadowRgb, isBrightHue ? 0.60 : 0.66),
        '--team-glow': `rgba(${lifted.r}, ${lifted.g}, ${lifted.b}, ${isBrightHue ? 0.56 : 0.62})`,
        '--team-beam-bright': `rgba(${beamR}, ${beamG}, ${beamB}, ${isBrightHue ? 0.32 : 0.30})`,
        '--team-beam-soft': `rgba(${lifted.r}, ${lifted.g}, ${lifted.b}, 0.16)`,
        '--team-pattern': 'rgba(255, 255, 255, 0.04)',
        '--team-border-tint': `rgba(${lifted.r}, ${lifted.g}, ${lifted.b}, 0.28)`
    };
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
