import React, { useState, useEffect } from 'react';
import type { FoodToken, FoodUser, FoodPaymentType } from '../../types';

interface LiveStatsProps {
    tokens: FoodToken[];
    users: FoodUser[];
    lastUpdate: number;
}

const LiveStats: React.FC<LiveStatsProps> = ({ tokens, users, lastUpdate }) => {
    const [animatedStats, setAnimatedStats] = useState({ tokens: 0, revenue: 0, users: 0 });
    const [hoveredStat, setHoveredStat] = useState<number | null>(null);

    const todayTokens = tokens.filter((t: FoodToken) => {
        const today = new Date().toISOString().slice(0, 10);
        const tokenDate = t.issuedAt.slice(0, 10);
        return tokenDate === today;
    });
    
    console.log('LiveStats - Total tokens:', tokens.length);
    console.log('LiveStats - Today tokens:', todayTokens.length);
    console.log('LiveStats - Sample token:', todayTokens[0]);

    const todayRevenue = todayTokens
        .filter((t: FoodToken) => t.paymentType === 'Paid')
        .reduce((sum: number, t: FoodToken) => sum + (t.price || 0), 0);

    const activeUsers = users.filter(u => u.isEnabled).length;

    // Update stats directly without animation to show correct numbers
    useEffect(() => {
        setAnimatedStats({
            tokens: todayTokens.length,
            revenue: todayRevenue,
            users: activeUsers
        });
    }, [todayTokens.length, todayRevenue, activeUsers]);

    const paidTokens = todayTokens.filter((t: FoodToken) => t.paymentType === 'Paid').length;
    const freeTokens = todayTokens.filter((t: FoodToken) => t.paymentType === 'Free').length;
    const usedTokens = todayTokens.filter((t: FoodToken) => t.used).length;
    const claimedTokens = todayTokens.filter((t: FoodToken) => t.claimedBy).length;
    const availableTokens = todayTokens.filter((t: FoodToken) => !t.claimedBy && !t.used).length;
    
    const stats = [
        {
            title: "Today's Tokens",
            value: animatedStats.tokens,
            icon: "🎫",
            pulse: todayTokens.length > 0,
            details: `Available: ${availableTokens} • Claimed: ${claimedTokens} • Used: ${usedTokens}`,
            color: "bg-blue-500"
        },
        {
            title: "Revenue Today",
            value: `₹${animatedStats.revenue}`,
            icon: "💰",
            pulse: todayRevenue > 0,
            details: `From ${paidTokens} paid tokens`,
            color: "bg-green-500"
        },
        {
            title: "Active Users",
            value: animatedStats.users,
            icon: "👥",
            pulse: false,
            details: `Total enabled users`,
            color: "bg-purple-500"
        }
    ];

    return (
        <>
            {stats.map((stat, index) => (
                <div 
                    key={stat.title}
                    className={`${stat.color} rounded-lg p-6 text-white shadow-sm relative cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-md`}
                    onMouseEnter={() => setHoveredStat(index)}
                    onMouseLeave={() => setHoveredStat(null)}
                >
                    <div className="flex items-center space-x-4">
                        <div className="rounded-full p-3 bg-white/20">
                            <span className="text-2xl">{stat.icon}</span>
                        </div>
                        <div>
                            <p className="text-sm font-medium opacity-90">{stat.title}</p>
                            <p className="text-3xl font-bold">{stat.value}</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-4">
                        <div className={`w-2 h-2 rounded-full ${
                            stat.pulse ? 'bg-white animate-pulse' : 'bg-white/60'
                        }`}></div>
                        <span className="text-xs font-medium opacity-90">
                            {stat.pulse ? '🔴 LIVE UPDATE' : '⚪ LAST UPDATED'}
                        </span>
                    </div>
                    
                    {hoveredStat === index && (
                        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 -translate-y-full bg-slate-800 text-white px-3 py-2 rounded-lg shadow-lg text-xs font-medium whitespace-nowrap z-10 border border-slate-600">
                            <div className="text-center">{stat.details}</div>
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
                        </div>
                    )}
                </div>
            ))}
        </>
    );
};

export default LiveStats;