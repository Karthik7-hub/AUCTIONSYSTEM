import { describe, it, expect } from 'vitest';
import { getContrastColor, getTeamCardTheme, calculateTeamSquadStats } from '../src/domains/teams/utils/teamUtils';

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

    describe('getTeamCardTheme', () => {
        it('generates dark-left gradient tokens for bright chromatic colors', () => {
            const yellowTheme = getTeamCardTheme('#FFFF00');
            expect(yellowTheme['--team-base-start']).toMatch(/^rgb\(/);
            expect(yellowTheme['--team-glow']).toContain('rgba(255, 255, 0,');
            expect(yellowTheme['--team-beam-bright']).toMatch(/^rgba\(/);
        });

        it('handles pure black (#000000) with visible charcoal/silver highlights', () => {
            const blackTheme = getTeamCardTheme('#000000');
            expect(blackTheme['--team-base-start']).toBe('#090c14');
            expect(blackTheme['--team-base-end']).toBe('#232a38');
            expect(blackTheme['--team-beam-bright']).toContain('rgba(');
        });

        it('handles pure white (#FFFFFF) and invalid colors gracefully', () => {
            const whiteTheme = getTeamCardTheme('#FFFFFF');
            expect(whiteTheme['--team-base-start']).toBe('#0d121d');

            const fallbackTheme = getTeamCardTheme(null);
            expect(fallbackTheme['--team-glow']).toContain('rgba(59, 130, 246,');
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
