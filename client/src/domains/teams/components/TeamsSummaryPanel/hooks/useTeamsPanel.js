import { useMemo } from 'react';

export default function useTeamsPanel(teams, players, squadMap) {
    const calculatedTeams = useMemo(() => {
        const safeTeams = Array.isArray(teams) ? teams : [];
        return safeTeams.map(team => {
            const squad = squadMap?.get?.(team._id) || [];
            const spent = squad.reduce((total, p) => total + (p.soldPrice || 0), 0);
            const remaining = (team.budget || 0) - spent;
            return {
                ...team,
                squad,
                spent,
                remaining
            };
        });
    }, [teams, squadMap]);

    return {
        calculatedTeams
    };
}
