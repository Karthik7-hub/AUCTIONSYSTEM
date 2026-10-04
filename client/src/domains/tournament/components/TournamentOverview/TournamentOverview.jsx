import React from 'react';
import StatsMatrix from './components/StatsMatrix/StatsMatrix';
import QuickActions from './components/QuickActions';
import BiddingOverviewCard from './components/BiddingOverviewCard/BiddingOverviewCard';
import TeamPurseUtilization from './components/TeamPurseUtilization/TeamPurseUtilization';
import RecentActivityCard from './components/RecentActivityCard/RecentActivityCard';
import './Overview.css';

/**
 * TournamentOverview - Orchestrator for the Tournament Overview Dashboard tab
 */
export default function TournamentOverview({
    data,
    config,
    navigate,
    onEnterLiveAuction,
    totalBudget,
    totalSpent,
    remainingPurse,
    avgBid,
    soldCount,
    poolCount,
    unsoldCount,
    highestBidPlayer,
    highestBidTeam,
    recentSoldPlayers,
    copyInviteLink,
    isCopied,
    copied,
    isCompleted,
    setActiveTab,
    setSelectedTeam
}) {
    return (
        <div className="animate-fade-in dashboard">
            {/* 1. Top KPI Summary Metrics Matrix */}
            <StatsMatrix 
                data={data}
                totalBudget={totalBudget}
                totalSpent={totalSpent}
            />

            {/* 2. Main 3-Column Workspace Grid */}
            <div className="dashboard__workspace">
                {/* Left Column: Quick Launch & Bidding Stats */}
                <div className="dashboard__col-left">
                    <QuickActions
                        isCompleted={isCompleted}
                        onEnterLiveAuction={onEnterLiveAuction}
                        copyInviteLink={copyInviteLink}
                        copied={isCopied !== undefined ? isCopied : copied}
                        setActiveTab={setActiveTab}
                    />
                    <BiddingOverviewCard 
                        remainingPurse={remainingPurse}
                        avgBid={avgBid}
                        soldCount={soldCount}
                        poolCount={poolCount}
                        unsoldCount={unsoldCount}
                        highestBidPlayer={highestBidPlayer}
                        highestBidTeam={highestBidTeam}
                    />
                </div>

                {/* Center Column: Team Purse Utilization */}
                <div className="dashboard__col-mid">
                    <TeamPurseUtilization 
                        teams={data.teams}
                        onSelectTeam={setSelectedTeam}
                    />
                </div>

                {/* Right Column: Recent Activity Feed */}
                <div className="dashboard__col-right">
                    <RecentActivityCard 
                        recentSoldPlayers={recentSoldPlayers}
                        teams={data.teams}
                    />
                </div>
            </div>
        </div>
    );
}
