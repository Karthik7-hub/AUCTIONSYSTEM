import React, { useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Trophy, Users, List, Gavel, DollarSign } from 'lucide-react';
import Loader from '@shared/components/Loader';

import { ResultsPanel } from '@domains/results';
import { PlayersRosterPanel } from '@domains/players';
import { TeamsSummaryPanel } from '@domains/teams';

import LiveAuctionPanel from '../LiveAuctionPanel/LiveAuctionPanel';
import ActivityPanel from '../ActivityPanel/ActivityPanel';
import './ViewerWorkspace.css';

function NavButton({ active, onClick, icon: Icon, label, isLive }) {
    return (
        <button 
            onClick={onClick} 
            className={`viewer__nav-btn ${active ? 'viewer__nav-btn--active' : ''}`}
        >
            <Icon className={`w-4 h-4 ${isLive ? 'text-red-400 animate-pulse' : ''}`} />
            <span>{label}</span>
            {isLive && <span className="viewer__live-dot" />}
        </button>
    );
}

function MobileNavButton({ active, onClick, icon: Icon, label, isLive }) {
    return (
        <button 
            onClick={onClick} 
            className={`viewer__mobile-nav-btn ${active ? 'viewer__mobile-nav-btn--active' : ''}`}
        >
            <div className="viewer__mobile-nav-icon-wrapper">
                <Icon className={`w-5 h-5 ${isLive ? 'text-red-500 animate-pulse' : ''}`} />
                {isLive && <span className="viewer__mobile-nav-badge" />}
            </div>
            <span className="viewer__mobile-nav-label">{label}</span>
        </button>
    );
}

export default function ViewerWorkspace({ data, liveState, auctionId, config }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = searchParams.get('tab') || 'live';
    const mainRef = useRef(null);
    const scrollPositions = useRef({ live: 0, teams: 0, players: 0, sold: 0 });

    const handleTabChange = (newTab) => {
        if (mainRef.current) {
            scrollPositions.current[activeTab] = mainRef.current.scrollTop;
        }
        setSearchParams({ tab: newTab }, { replace: true });
    };

    // Restore scroll position for active tab when switching
    useEffect(() => {
        const targetPos = scrollPositions.current[activeTab] || 0;
        if (mainRef.current) {
            mainRef.current.scrollTop = targetPos;
        }
        window.scrollTo({ top: targetPos, left: 0, behavior: 'instant' });
    }, [activeTab]);

    // --- ⚡ PERFORMANCE: MEMOIZED LOOKUPS (O(1) Access) ---
    const safePlayers = useMemo(() => data?.players || [], [data?.players]);
    const safeTeams = useMemo(() => data?.teams || [], [data?.teams]);

    const playerMap = useMemo(() =>
        new Map(safePlayers.map(p => [p._id, p])),
        [safePlayers]);

    const teamMap = useMemo(() =>
        new Map(safeTeams.map(t => [t._id, t])),
        [safeTeams]);

    // Pre-calculate squads to avoid filtering on every render
    const squadMap = useMemo(() => {
        const map = new Map();
        safeTeams.forEach(team => {
            const squad = (team.players || []).map(entry => {
                const id = typeof entry === 'object' ? entry._id : entry;
                return playerMap.get(id);
            }).filter(Boolean);
            map.set(team._id, squad);
        });
        return map;
    }, [safeTeams, playerMap]);

    if (!data || !data.players) return (
        <Loader message="Loading Resources..." fullScreen />
    );

    const isCompleted = config?.status === 'completed' || config?.isActive === false;

    return (
        <div className="viewer theme-dark">

            {/* DESKTOP HEADER (Seamless Background Contrast with Centered Pill Nav) */}
            <header className="viewer__header md-block hidden">
                <div className="viewer__header-content">
                    <nav className="viewer__desktop-nav">
                        <NavButton 
                            active={activeTab === 'live'} 
                            onClick={() => handleTabChange('live')} 
                            icon={isCompleted ? Trophy : Gavel} 
                            label={isCompleted ? "Tournament Results" : "Live Auction"} 
                            isLive={!isCompleted && liveState?.status === 'ACTIVE'} 
                        />
                        <NavButton active={activeTab === 'teams'} onClick={() => handleTabChange('teams')} icon={Users} label="Teams" />
                        <NavButton active={activeTab === 'players'} onClick={() => handleTabChange('players')} icon={List} label="Players" />
                        <NavButton active={activeTab === 'sold'} onClick={() => handleTabChange('sold')} icon={DollarSign} label="Feed" />
                    </nav>
                </div>
            </header>

            {/* MAIN CONTENT AREA — Persistent Tab Panels for Independent Scroll Retention */}
            <main ref={mainRef} className={`viewer__main ${activeTab === 'live' && !isCompleted ? 'viewer__main--live-active' : ''}`}>
                <div className="viewer__container">
                    <div style={{ display: activeTab === 'live' ? 'block' : 'none' }}>
                        {isCompleted ? (
                            <div className="viewer__panel">
                                <ResultsPanel 
                                    players={safePlayers} 
                                    teams={safeTeams} 
                                    config={config} 
                                    auctionId={auctionId} 
                                />
                            </div>
                        ) : (
                            <LiveAuctionPanel 
                                data={data} 
                                liveState={liveState} 
                                config={config} 
                                playerMap={playerMap}
                                teamMap={teamMap}
                                isTabActive={activeTab === 'live' && !isCompleted}
                            />
                        )}
                    </div>

                    <div style={{ display: activeTab === 'teams' ? 'block' : 'none' }}>
                        <div className="viewer__panel">
                            <TeamsSummaryPanel 
                                teams={safeTeams} 
                                squadMap={squadMap} 
                                config={config}
                            />
                        </div>
                    </div>

                    <div style={{ display: activeTab === 'players' ? 'block' : 'none' }}>
                        <div className="viewer__panel viewer__panel--players">
                            <PlayersRosterPanel 
                                players={safePlayers} 
                                teamMap={teamMap} 
                                config={config} 
                                liveState={liveState}
                            />
                        </div>
                    </div>

                    <div style={{ display: activeTab === 'sold' ? 'block' : 'none' }}>
                        <div className="viewer__panel">
                            <ActivityPanel 
                                players={safePlayers} 
                                teamMap={teamMap} 
                            />
                        </div>
                    </div>
                </div>
            </main>

            {/* MOBILE BOTTOM NAVIGATION (4-Column Full-Width Grid) */}
            <nav className="viewer__mobile-nav">
                <div className="viewer__mobile-nav-grid">
                    <MobileNavButton 
                        active={activeTab === 'live'} 
                        onClick={() => handleTabChange('live')} 
                        icon={isCompleted ? Trophy : Gavel} 
                        label={isCompleted ? "Results" : "Live"} 
                        isLive={!isCompleted && liveState?.status === 'ACTIVE'} 
                    />
                    <MobileNavButton active={activeTab === 'teams'} onClick={() => handleTabChange('teams')} icon={Users} label="Teams" />
                    <MobileNavButton active={activeTab === 'players'} onClick={() => handleTabChange('players')} icon={List} label="Players" />
                    <MobileNavButton active={activeTab === 'sold'} onClick={() => handleTabChange('sold')} icon={DollarSign} label="Feed" />
                </div>
            </nav>

        </div>
    );
}
