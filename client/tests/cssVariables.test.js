import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('CSS Design System & Variables Integrity', () => {
    const srcDir = path.resolve(__dirname, '../src');
    const stylesDir = path.join(srcDir, 'styles');

    it('ensures all core design system CSS files exist and are not empty', () => {
        const requiredFiles = [
            'variables.css',
            'global.css',
            'layout.css',
            'components.css',
            'utilities.css',
            'responsive.css'
        ];

        requiredFiles.forEach(file => {
            const fullPath = path.join(stylesDir, file);
            expect(fs.existsSync(fullPath), `Missing stylesheet: ${file}`).toBe(true);
            const content = fs.readFileSync(fullPath, 'utf8');
            expect(content.trim().length, `Stylesheet is empty: ${file}`).toBeGreaterThan(0);
        });
    });

    it('ensures index.css imports the complete stylesheet cascade', () => {
        const indexCssPath = path.join(srcDir, 'index.css');
        expect(fs.existsSync(indexCssPath)).toBe(true);
        const indexCss = fs.readFileSync(indexCssPath, 'utf8');

        expect(indexCss).toContain('variables.css');
        expect(indexCss).toContain('global.css');
        expect(indexCss).toContain('layout.css');
        expect(indexCss).toContain('components.css');
        expect(indexCss).toContain('utilities.css');
        expect(indexCss).toContain('responsive.css');
    });

    it('validates design system variables in variables.css', () => {
        const variablesPath = path.join(stylesDir, 'variables.css');
        const variablesCss = fs.readFileSync(variablesPath, 'utf8');

        // Typography Variables
        expect(variablesCss).toContain('--font-sans');
        expect(variablesCss).toContain('--font-mono');
        expect(variablesCss).toContain('--text-hero');
        expect(variablesCss).toContain('--text-body');

        // Spacing Scale Variables
        expect(variablesCss).toContain('--sp-1');
        expect(variablesCss).toContain('--sp-2');
        expect(variablesCss).toContain('--sp-4');
        expect(variablesCss).toContain('--sp-8');
        expect(variablesCss).toContain('--sp-12');

        // Z-Index Scale Variables
        expect(variablesCss).toContain('--z-base');
        expect(variablesCss).toContain('--z-sticky');
        expect(variablesCss).toContain('--z-modal');
        expect(variablesCss).toContain('--z-toast');

        // Brand & Theme Palette
        expect(variablesCss).toContain('--accent');
        expect(variablesCss).toContain('--success');
        expect(variablesCss).toContain('--danger');
        expect(variablesCss).toContain('--warning');
        expect(variablesCss).toContain('--blue-500');
        expect(variablesCss).toContain('--green-500');
        expect(variablesCss).toContain('--red-500');
        expect(variablesCss).toContain('--yellow-500');
        expect(variablesCss).toContain('--bg-base');
        expect(variablesCss).toContain('--bg-surface');
    });

    it('validates that all workspace orchestrators have their colocated stylesheets', () => {
        const workspaces = [
            'domains/auction/components/SuperAdminWorkspace/SuperAdminWorkspace.css',
            'domains/tournament/components/TournamentSetupWorkspace/TournamentSetupWorkspace.css',
            'domains/auctioneer/components/AuctioneerWorkspace/AuctioneerWorkspace.css'
        ];

        workspaces.forEach(wsPath => {
            const fullPath = path.join(srcDir, wsPath);
            expect(fs.existsSync(fullPath), `Missing workspace stylesheet: ${wsPath}`).toBe(true);
        });
    });

    it('validates that all shared UI primitives have their colocated stylesheets', () => {
        const sharedComponents = [
            'shared/components/Button/Button.css',
            'shared/components/Badge/Badge.css',
            'shared/components/Modal/Modal.css',
            'shared/components/Input/Input.css',
            'shared/components/Loader/Loader.css',
            'shared/components/Select/CustomSelect.css',
            'shared/components/ConfirmDialog/ConfirmDialog.css',
            'shared/components/AlertDialog/AlertDialog.css'
        ];

        sharedComponents.forEach(compPath => {
            const fullPath = path.join(srcDir, compPath);
            expect(fs.existsSync(fullPath), `Missing component stylesheet: ${compPath}`).toBe(true);
        });
    });

    it('validates that domain interactive components have their colocated stylesheets', () => {
        const domainComponents = [
            'domains/bidding/components/BidConsole/BidConsole.css',
            'domains/players/components/CurrentPlayerCard/CurrentPlayer.css',
            'domains/auctioneer/components/ControlsSidebar/ControlsSidebar.css',
            'domains/auctioneer/components/PauseOverlay/PauseOverlay.css',
            'domains/auctioneer/components/RoundResultModal/RoundResultModal.css',
            'domains/results/components/ResultsPanel/ResultsPanel.css'
        ];

        domainComponents.forEach(compPath => {
            const fullPath = path.join(srcDir, compPath);
            expect(fs.existsSync(fullPath), `Missing domain stylesheet: ${compPath}`).toBe(true);
        });
    });
});
