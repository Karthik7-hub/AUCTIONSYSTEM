import React from 'react';
import { Users, UserPlus, Wallet, Trophy } from 'lucide-react';
import StatsCard from './components/StatsCard';
import './StatsMatrix.css';

/**
 * StatsMatrix - Top 4-card matrix displaying overall tournament metrics
 */
export default function StatsMatrix({ data, totalBudget, totalSpent }) {
    return (
        <div className="dashboard__matrix">
            <StatsCard
                title="Registered Teams"
                value={data.teams.length}
                icon={Users}
                iconBg="rgba(37, 99, 235, 0.1)"
                iconColor="#2563eb"
                subtitle="Teams On-Boarded"
            />
            <StatsCard
                title="Pool Players"
                value={data.players.length}
                icon={UserPlus}
                iconBg="rgba(22, 163, 74, 0.1)"
                iconColor="#16a34a"
                subtitle="Available in Auction"
            />
            <StatsCard
                title="Allocated Budget"
                value={`₹${totalBudget}L`}
                icon={Wallet}
                iconBg="rgba(147, 51, 234, 0.1)"
                iconColor="#9333ea"
                subtitle="Total League Purse"
            />
            <StatsCard
                title="Total Spent"
                value={`₹${totalSpent}L`}
                icon={Trophy}
                iconBg="rgba(234, 88, 12, 0.1)"
                iconColor="#ea580c"
                subtitle="Acquisition Spend"
            />
        </div>
    );
}
