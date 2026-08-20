import React, { useState, useEffect } from 'react';
import { getAuctionResults, getAuctionPDFData, exportTeamsSquadPDF } from '@domains/results';

import HeroSection from '../Hero/HeroSection';
import AchievementsGrid from '../Achievements/AchievementsGrid';
import TopPurchases from '../Purchases/TopPurchases';
import TeamPerformanceTable from '../Teams/TeamPerformanceTable';
import SummaryTiles from '../Summary/SummaryTiles';
import RoleBreakdown from '../Analytics/RoleBreakdown';
import AuctionRecords from '../Records/AuctionRecords';
import AuctionTimeline from '../Timeline/AuctionTimeline';
import ResultsSkeleton from '../Skeletons/ResultsSkeleton';

import './ResultsPanel.css';

export default function ResultsPanel({ auctionId, teams = [], players = [], squadMap, teamMap }) {
    const [isLoading, setIsLoading] = useState(true);
    const [resultsData, setResultsData] = useState(null);

    useEffect(() => {
        if (!auctionId) return;

        setIsLoading(true);
        getAuctionResults(auctionId)
            .then(res => {
                setResultsData(res.data);
            })
            .catch(err => {
                console.error('Error loading auction results API, using fallback:', err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [auctionId]);

    if (isLoading && !resultsData) {
        return <ResultsSkeleton />;
    }

    const heroData = resultsData?.hero;
    const highlightsData = resultsData?.highlights;
    const topPurchasesData = resultsData?.topPurchases;
    const teamPerfData = resultsData?.teamPerformance;
    const summaryData = resultsData?.summary;
    const roleBreakdownData = resultsData?.roleBreakdown;
    const recordsData = resultsData?.records;
    const timelineData = resultsData?.timeline;

    const handlePrintTeam = async () => {
        let exportTeams = [];
        try {
            if (auctionId) {
                const res = await getAuctionPDFData(auctionId);
                if (res?.data?.teams?.length) {
                    exportTeams = res.data.teams;
                }
            }
        } catch (e) {
            console.warn('PDF data fetch fallback:', e);
        }

        if (!exportTeams.length && (teamPerfData?.length || teams.length > 0)) {
            const sourceTeams = teamPerfData || teams;
            exportTeams = sourceTeams.map(t => ({
                _id: t._id,
                name: t.name,
                color: t.color,
                logoText: t.logoText,
                budget: t.budget,
                spent: t.spent,
                remaining: t.remaining,
                players: (squadMap && squadMap.get(t._id)) || t.players || []
            }));
        }

        const title = heroData?.title || 'Tournament Auction Results';
        exportTeamsSquadPDF(exportTeams, title);
    };

    return (
        <div className="results-container theme-dark">
            {/* Priority 1: Hero Celebration Section */}
            <HeroSection hero={heroData} />

            {/* Priority 2: Differentiated Achievement Highlights Grid */}
            <AchievementsGrid highlights={highlightsData} />

            {/* Priority 3: Top Purchases Showcase */}
            <TopPurchases topPurchases={topPurchasesData} teamMap={teamMap} />

            {/* Priority 4: Team Performance & Squad Breakdown */}
            <TeamPerformanceTable
                teams={teamPerfData || teams}
                auctionId={auctionId}
                onPrintTeam={handlePrintTeam}
                squadMap={squadMap}
            />

            {/* Priority 5: Auction Summary 2x2 Metric Tiles */}
            <SummaryTiles summary={summaryData} />

            {/* Priority 6: Role Distribution & Analytics */}
            <RoleBreakdown roleBreakdown={roleBreakdownData} />

            {/* Priority 7: Tournament Records */}
            <AuctionRecords records={recordsData} />

            {/* Priority 8: Auction Timeline & Milestones */}
            <AuctionTimeline timeline={timelineData} />
        </div>
    );
}
