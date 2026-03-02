import React, { useState, useEffect } from 'react';
import type { FoodToken, FoodUser } from '../../types';

interface RealTimeActivityProps {
    tokens: FoodToken[];
    users: FoodUser[];
    lastUpdate: number;
}

const RealTimeActivity: React.FC<RealTimeActivityProps> = ({ tokens, users, lastUpdate }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [recentActivity, setRecentActivity] = useState<Array<{
        id: string;
        type: 'token' | 'user' | 'login';
        message: string;
        timestamp: number;
        icon: string;
    }>>([]);

    useEffect(() => {
        // Get recent tokens (last 5)
        const recentTokens = tokens
            .slice(0, 5)
            .map((token: FoodToken) => ({
                id: token.id,
                type: 'token' as const,
                message: `${token.issuedBy} logged in`,
                timestamp: new Date(token.issuedAt).getTime(),
                icon: '👤'
            }));

        // Get recent user logins
        const recentLogins = users
            .filter(u => u.lastLogin)
            .sort((a, b) => new Date(b.lastLogin!).getTime() - new Date(a.lastLogin!).getTime())
            .slice(0, 3)
            .map(user => ({
                id: `login-${user.id}`,
                type: 'login' as const,
                message: `${user.username} logged in`,
                timestamp: new Date(user.lastLogin!).getTime(),
                icon: '👤'
            }));

        // Add current admin login
        const adminActivity = {
            id: 'admin-current',
            type: 'login' as const,
            message: 'admin logged in...',
            timestamp: Date.now(),
            icon: '👤'
        };

        // Combine and sort by timestamp
        const allActivity = [adminActivity, ...recentTokens, ...recentLogins]
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 8);

        setRecentActivity(allActivity);
    }, [tokens, users, lastUpdate]);

    const formatTime = (timestamp: number) => {
        const now = Date.now();
        const diff = now - timestamp;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return `${Math.floor(diff / 86400000)}d ago`;
    };

    return (
        <div 
            className="bg-orange-500 rounded-lg p-6 text-white shadow-sm relative cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-md"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium flex items-center gap-2">
                    ⚡ Live Activity
                </h3>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium">🔴 LIVE</span>
                </div>
            </div>
            
            <div className="space-y-3">
                {recentActivity.length === 0 ? (
                    <div className="text-center py-4">
                        <div className="text-white/60 text-3xl mb-2">📊</div>
                        <p className="text-white/80 text-xs">No recent activity</p>
                    </div>
                ) : (
                    recentActivity.slice(0, 3).map((activity) => (
                        <div key={activity.id} className="flex items-center gap-3 p-2 rounded-lg bg-white/10 backdrop-blur-sm">
                            <div className="text-lg">{activity.icon}</div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-white truncate font-medium">
                                    {activity.message}
                                </p>
                                <p className="text-xs text-white/70">
                                    {formatTime(activity.timestamp)}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
            
            {isHovered && (
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 -translate-y-full bg-slate-800 text-white px-3 py-2 rounded-lg shadow-lg text-xs font-medium whitespace-nowrap z-10 border border-slate-600">
                    <div className="text-center">Total activities: {recentActivity.length}</div>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
                </div>
            )}
        </div>
    );
};

export default RealTimeActivity;