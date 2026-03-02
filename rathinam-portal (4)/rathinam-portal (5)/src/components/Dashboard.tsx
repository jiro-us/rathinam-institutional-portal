import React, { useState } from 'react';
import type { View, AppStats, Visitor, PassWithDetails, VisitorTrendData, TopVisitor, Company } from '../types';
import { UsersIcon, TicketIcon, CarIcon, QrCodeIcon, UserPlusIcon, HeartIcon, ArrowRightIcon, TrophyIcon, BellIcon, LifebuoyIcon } from './icons';

interface DashboardProps {
  stats: AppStats;
  recentVisitors: Visitor[];
  activePasses: PassWithDetails[];
  visitorTrends: VisitorTrendData;
  topVisitor: TopVisitor | null;
  onNavigate: (view: View) => void;
  onToggleStar: (visitorId: string) => void;
  companies: Company[];
}

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: number; color: string }> = ({ icon, title, value, color }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center space-x-4">
    <div className={`rounded-full p-3 ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
      <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
    </div>
  </div>
);

const VisitorChart: React.FC<{ data: VisitorTrendData }> = ({ data }) => {
    const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);
    const chartHeight = 250;
    const chartWidth = 600;
    const padding = { top: 20, right: 20, bottom: 30, left: 30 };

    const maxValue = Math.max(...data.map(d => d.count), 0);
    const yMax = Math.ceil(maxValue / 5) * 5 || 5;

    const xScale = (i: number) => padding.left + i * ((chartWidth - padding.left - padding.right) / data.length);
    const barWidth = ((chartWidth - padding.left - padding.right) / data.length) * 0.7;
    const yScale = (value: number) => chartHeight - padding.bottom - (value / yMax) * (chartHeight - padding.top - padding.bottom);

    const handleMouseMove = (e: React.MouseEvent<SVGRectElement, MouseEvent>, d: { date: string, count: number }, i: number) => {
        const svgRect = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
        if (!svgRect) return;
        const xPos = xScale(i) + barWidth / 2;
        const yPos = yScale(d.count);
        setTooltip({ x: (xPos / chartWidth) * 100, y: (yPos / chartHeight) * 100, text: `${d.count} visitors` });
    };

    return (
        <div className="relative">
             <style>{`
                .bar-rect {
                    animation: grow 0.6s ease-out forwards;
                    transform-origin: bottom;
                }
                @keyframes grow {
                    from {
                        transform: scaleY(0);
                    }
                    to {
                        transform: scaleY(1);
                    }
                }
            `}</style>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto" aria-labelledby="chart-title">
                <title id="chart-title">Bar chart showing weekly visitor traffic.</title>
                <defs>
                    <linearGradient id="barGradient" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor="#4338ca" />
                        <stop offset="100%" stopColor="#60a5fa" />
                    </linearGradient>
                </defs>

                {[...Array(6)].map((_, i) => {
                    const y = chartHeight - padding.bottom - (i * (chartHeight - padding.top - padding.bottom)) / 5;
                    const value = (i * yMax) / 5;
                    return (
                        <g key={`y-axis-${i}`} className="text-slate-200 dark:text-slate-700">
                            <line x1={padding.left} y1={y} x2={chartWidth - padding.right} y2={y} stroke="currentColor" strokeDasharray="2,2" />
                            <text x={padding.left - 8} y={y + 4} textAnchor="end" className="text-xs fill-current text-slate-500 dark:text-slate-400">{value}</text>
                        </g>
                    )
                })}

                {data.map((d, i) => (
                    <g key={d.date}>
                        <rect
                            x={xScale(i) + (barWidth - barWidth * 0.8) / 2}
                            y={yScale(d.count)}
                            width={barWidth * 0.8}
                            height={chartHeight - padding.bottom - yScale(d.count)}
                            fill="url(#barGradient)"
                            className="bar-rect cursor-pointer transition-opacity opacity-80 hover:opacity-100"
                            style={{ animationDelay: `${i * 75}ms` }}
                            rx="4"
                            onMouseMove={(e) => handleMouseMove(e, d, i)}
                            onMouseLeave={() => setTooltip(null)}
                        >
                          <title>{d.date}: {d.count} visitors</title>
                        </rect>
                        <text x={xScale(i) + barWidth / 2} y={chartHeight - padding.bottom + 15} textAnchor="middle" className="text-sm fill-current text-slate-600 dark:text-slate-300 font-medium">{d.date}</text>
                    </g>
                ))}
            </svg>
            {tooltip && (
                <div
                    className="absolute bg-slate-800 dark:bg-slate-900 text-white text-xs rounded py-1 px-2 pointer-events-none transition-opacity shadow-lg"
                    style={{
                        left: `${tooltip.x}%`,
                        top: `${tooltip.y}%`,
                        transform: 'translate(-50%, -120%)',
                    }}
                >
                    {tooltip.text}
                </div>
            )}
        </div>
    );
};

const TopVisitorCard: React.FC<{ visitor: TopVisitor }> = ({ visitor }) => (
    <div className="mt-8 bg-gradient-to-br from-amber-50 to-yellow-100 dark:from-slate-700 dark:to-slate-800 p-6 rounded-xl shadow-sm border border-amber-200 dark:border-amber-800 transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
        <div className="flex items-start space-x-4">
            <TrophyIcon className="w-8 h-8 text-amber-500" />
            <div>
                <h3 className="text-lg font-bold text-amber-800 dark:text-amber-200">Top Visitor of the Month</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">Recognizing our most frequent visitor.</p>
            </div>
        </div>
        <div className="mt-4 flex items-center space-x-4 bg-white dark:bg-slate-800/50 p-4 rounded-lg">
            <img src={visitor.photoUrl} alt={visitor.name} className="w-16 h-16 rounded-full object-cover shadow-md" />
            <div className="flex-1">
                <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{visitor.name}</p>
                <p className="text-slate-500 dark:text-slate-400">{visitor.company}</p>
            </div>
            <div className="text-center">
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{visitor.visitCount}</p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Visits</p>
            </div>
        </div>
    </div>
);


const Dashboard: React.FC<DashboardProps> = ({ stats, recentVisitors, onNavigate, visitorTrends, topVisitor, onToggleStar, companies }) => {
  return (
      
    <div className="space-y-8">
      <style>{`
        .like-btn {
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .like-btn:active {
            transform: scale(1.3);
        }
      `}</style>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard icon={<UsersIcon className="w-7 h-7 text-white"/>} title="Visitors Today" value={stats.visitorsToday} color="bg-sky-500"/>
        <StatCard icon={<TicketIcon className="w-7 h-7 text-white"/>} title="Active Passes" value={stats.activePasses} color="bg-emerald-500"/>
        <StatCard icon={<CarIcon className="w-7 h-7 text-white"/>} title="Vehicles On-Site" value={stats.vehiclesOnSite} color="bg-amber-500"/>
        <StatCard icon={<BellIcon className="w-7 h-7 text-white"/>} title="Pending Requests" value={stats.pendingRequests} color="bg-rose-500"/>
        <StatCard icon={<LifebuoyIcon className="w-7 h-7 text-white"/>} title="Open Tickets" value={stats.openTickets} color="bg-violet-500"/>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Weekly Visitor Traffic</h2>
          <VisitorChart data={visitorTrends} />
      </div>
      <div className="space-y-4">
                  <ActionButton
                      icon={<UserPlusIcon className="w-7 h-7 text-white"/>}
                      title="Register New Visitor"
                      description="Create a new pass for a visitor."
                      onClick={() => onNavigate('register')}
                      color="from-indigo-500 to-blue-500"
                  />
                  <ActionButton
                      icon={<QrCodeIcon className="w-7 h-7 text-white"/>}
                      title="Scan & Validate Pass"
                      description="Scan a QR to validate a pass."
                      onClick={() => onNavigate('scan')}
                      color="from-emerald-500 to-teal-500"
                  />
              </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Recent Visitors</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                      <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Name</th>
                      <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Company (Visitor)</th>
                      <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Company (Host)</th>
                      <th className="p-3 font-semibold text-slate-600 dark:text-slate-300">Check-in</th>
                      <th className="p-3 font-semibold text-slate-600 dark:text-slate-300 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {recentVisitors.length > 0 ? recentVisitors.map(visitor => {
                      const hostCompanyName = companies.find(c => c.id === visitor.companyId)?.name || 'N/A';
                      return (
                      <tr key={visitor.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                        <td className="p-3 flex items-center space-x-3">
                            <img src={visitor.photoUrl} alt={visitor.name} className="w-10 h-10 rounded-full object-cover"/>
                            <div>
                                <p className="font-semibold">{visitor.name}</p>
                                <p className="text-sm text-slate-500">{visitor.purpose}</p>
                            </div>
                        </td>
                        <td className="p-3">{visitor.company}</td>
                        <td className="p-3">{hostCompanyName}</td>
                        <td className="p-3 text-sm text-slate-600 dark:text-slate-400">{visitor.checkInTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                        <td className="p-3 text-center">
                          <button 
                            onClick={() => onToggleStar(visitor.id)} 
                            className="p-2 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 text-slate-400 hover:text-red-500 transition-colors like-btn"
                            aria-label={visitor.isStarred ? 'Unlike visitor' : 'Like visitor'}
                            title={visitor.isStarred ? 'Unlike visitor' : 'Like visitor'}
                          >
                            <HeartIcon className={`w-5 h-5 transition-colors ${visitor.isStarred ? 'text-red-500' : ''}`} filled={!!visitor.isStarred} />
                          </button>
                        </td>
                      </tr>
                    )}) : (
                      <tr>
                        <td colSpan={5} className="text-center p-6 text-slate-500 dark:text-slate-400">No recent visitors today.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            {topVisitor && <TopVisitorCard visitor={topVisitor} />}
        </div>

        
      </div>
    </div>
  );
};

const ActionButton: React.FC<{icon: React.ReactNode, title: string, description: string, onClick: () => void, color: string}> = ({icon, title, description, onClick, color}) => (
    <button 
      onClick={onClick} 
      className={`group w-full bg-gradient-to-br ${color} p-4 rounded-xl shadow-lg text-white flex items-center space-x-4 transition-all duration-300 hover:shadow-xl hover:scale-105 text-left`}
    >
        <div className="bg-white/20 p-3 rounded-lg backdrop-blur-sm flex-shrink-0">
            {icon}
        </div>
        <div>
            <span className="font-bold text-lg">{title}</span>
            <p className="text-xs opacity-80">{description}</p>
        </div>
        <ArrowRightIcon className="w-5 h-5 ml-auto opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
    </button>
)

export default Dashboard;
