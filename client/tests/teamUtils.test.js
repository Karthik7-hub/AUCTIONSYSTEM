import { describe, it, expect } from 'vitest';
import { getContrastColor, calculateTeamSquadStats } from '../src/domains/teams/utils/teamUtils';

describe('teamUtils', () => {
    describe('getContrastColor', () => {
        it('returns black for light colors', () => {
            expect(getContrastColor('#FFFFFF')).toBe('#000000');
            expect(getContrastColor('#FFFF00')).toBe('#000000');
            expect(getContrastColor('#E2E8F0')).toBe('#000000');
        });

        it('returns white for dark colors', () => {
            expect(getContrastColor('#000000')).toBe('#ffffff');
            expect(getContrastColor('#1E293B')).toBe('#ffffff');
            expect(getContrastColor('#1D4ED8')).toBe('#ffffff');
        });

        it('handles 3-digit shorthand hex codes', () => {
            expect(getContrastColor('#FFF')).toBe('#000000');
            expect(getContrastColor('#000')).toBe('#ffffff');
            expect(getContrastColor('#FFF000')).toBe('#000000');
        });

        it('handles invalid or empty inputs gracefully', () => {
            expect(getContrastColor(null)).toBe('#ffffff');
            expect(getContrastColor('')).toBe('#ffffff');
            expect(getContrastColor('invalid')).toBe('#ffffff');
        });
    });

    describe('calculateTeamSquadStats', () => {
        it('correctly calculates purse and role counts for squad', () => {
            const team = { budget: 1000, spent: 450 };
            const squad = [
                { _id: 'p1', role: 'Batsman', soldPrice: 150 },
                { _id: 'p2', role: 'Batsman', soldPrice: 100 },
                { _id: 'p3', role: 'Bowler', soldPrice: 200 }
            ];

            const stats = calculateTeamSquadStats(team, squad);
            expect(stats.spent).toBe(450);
            expect(stats.remaining).toBe(550);
            expect(stats.squadCount).toBe(3);
            expect(stats.roleCounts['BATSMAN']).toBe(2);
            expect(stats.roleCounts['BOWLER']).toBe(1);
        });

        it('handles empty squad without errors', () => {
            const team = { budget: 1000, spent: 0 };
            const stats = calculateTeamSquadStats(team, []);
            expect(stats.spent).toBe(0);
            expect(stats.remaining).toBe(1000);
            expect(stats.squadCount).toBe(0);
        });
    });
});
