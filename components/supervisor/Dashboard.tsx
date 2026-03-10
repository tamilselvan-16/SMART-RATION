
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Shop, Booking, SupervisorView } from '../../types';
import Card from '../common/Card';
import Chart from './common/Chart';
import { ClipboardListIcon, PackageIcon, WarehouseIcon, ShieldExclamationIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '../icons/Icons';
import HolographicStockDisplay from './HolographicStockDisplay';

// --- HELPER HOOKS & COMPONENTS FOR ADVANCED DASHBOARD ---

const useSimulation = (interval = 10000) => {
    const [tick, setTick] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setTick(t => t + 1), interval);
        return () => clearInterval(timer);
    }, [interval]);
    return tick;
};

const useAnimatedCounter = (endValue: number, duration = 1500) => {
    const [count, setCount] = useState(0);
    
    useEffect(() => {
        let start = 0;
        const startTime = Date.now();

        const animate = () => {
            const now = Date.now();
            const progress = Math.min((now - startTime) / duration, 1);
            // Ease-out cubic function for a smoother animation
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.round(endValue * easedProgress);
            setCount(currentValue);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setCount(endValue); // Ensure it ends on the exact value
            }
        };
        
        // Start from the current displayed value for smoother updates
        const currentCount = count;
        start = currentCount;

        requestAnimationFrame(animate);

        return () => setCount(endValue); // Cleanup to set final value if component unmounts
    }, [endValue, duration]);

    return count;
};

const Sparkline: React.FC<{ data: number[]; color: string; }> = ({ data, color }) => {
    if (!data || data.length < 2) return null;
    const width = 100, height = 30;
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min === 0 ? 1 : max - min;
    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((d - min) / range) * height;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
    }).join(' ');

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-8 overflow-visible" aria-label={`A sparkline chart showing a trend for the last 7 days.`}>
            <defs>
                <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={`M${points} L${width},${height} L0,${height} Z`} fill={`url(#gradient-${color.replace('#', '')})`} />
            <polyline fill="none" stroke={color} strokeWidth="1.5" points={points} />
        </svg>
    );
};

const AdvancedStatCard: React.FC<{
    title: string;
    value: number;
    icon: React.FC<any>;
    color: 'blue' | 'purple' | 'green' | 'yellow';
    trendData: number[];
    change: number;
    unit?: string;
    onClick: () => void;
}> = ({ title, value, icon: Icon, color, trendData, change, unit = '', onClick }) => {
    const animatedValue = useAnimatedCounter(value);
    const TrendIcon = change >= 0 ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
    const changeColor = change >= 0 ? 'text-green-400' : 'text-red-400';
    const colorMap = {
        blue: { hex: '#3b82f6', tw: 'blue' },
        purple: { hex: '#a855f7', tw: 'purple' },
        green: { hex: '#22c55e', tw: 'green' },
        yellow: { hex: '#f59e0b', tw: 'yellow' }
    };
    const theme = colorMap[color];

    const [rotate, setRotate] = useState({ x: 0, y: 0 });
    const [light, setLight] = useState({ x: 0, y: 0, opacity: 0 });
    const cardRef = useRef<HTMLButtonElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const xPct = mouseX / rect.width - 0.5;
        const yPct = mouseY / rect.height - 0.5;

        const maxRotate = 10;

        setRotate({
            x: yPct * -maxRotate,
            y: xPct * maxRotate,
        });

        setLight({
            x: mouseX,
            y: mouseY,
            opacity: 1,
        });
    };

    const handleMouseLeave = () => {
        setRotate({ x: 0, y: 0 });
        setLight({ x: 0, y: 0, opacity: 0 });
    };

    return (
        <button
            ref={cardRef}
            onClick={onClick}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale(1.05)`,
                transformStyle: 'preserve-3d',
                transition: 'transform 0.1s ease-out',
            }}
            className={`relative p-5 bg-black/30 backdrop-blur-sm border border-white/10 rounded-2xl overflow-hidden group transition-all duration-300 hover:border-${theme.tw}-500/50 hover:shadow-2xl hover:shadow-${theme.tw}-500/10 text-left w-full focus:outline-none focus:ring-2 focus:ring-${theme.tw}-500 focus:ring-offset-2 focus:ring-offset-gray-900`}
        >
             <div 
                className="absolute inset-0 rounded-2xl transition-opacity duration-500 pointer-events-none"
                style={{
                    background: `radial-gradient(600px circle at ${light.x}px ${light.y}px, ${theme.hex}26, transparent 40%)`,
                    opacity: light.opacity,
                }}
            />
            <div style={{ transform: 'translateZ(20px)' }}>
                <div className="flex justify-between items-start">
                     <div style={{ transform: 'translateZ(40px)' }} className={`p-2 rounded-lg bg-${theme.tw}-500/10 transition-transform duration-300 group-hover:scale-110`}>
                        <Icon className={`w-6 h-6 text-${theme.tw}-400`} />
                    </div>
                     <div className={`flex items-center px-2 py-0.5 rounded-full ${change >= 0 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                        <TrendIcon className={`w-4 h-4 mr-1 ${changeColor}`} />
                        <span className={`text-xs font-semibold ${changeColor}`}>{Math.abs(change).toFixed(1)}%</span>
                    </div>
                </div>
                <div className="mt-4">
                     <p className="text-sm font-medium text-gray-300">{title}</p>
                     <p className="text-4xl font-bold text-white mt-1">{animatedValue.toLocaleString()}<span className="text-xl font-medium text-gray-400 ml-1">{unit}</span></p>
                </div>
            </div>
             <div className="absolute bottom-2 right-4 w-24" style={{ transform: 'translateZ(10px)' }}>
                <Sparkline data={trendData} color={theme.hex} />
            </div>
        </button>
    );
};

const ActivityFeed: React.FC<{ bookings: (Booking & { shopName: string })[] }> = ({ bookings }) => {
    const recentBooking = bookings[0];
    const feed = [
        `User ${recentBooking?.rationCardId.slice(-4)} booked token at ${recentBooking?.shopName}.`,
        "Shop #204 restocked 100 kg rice.",
        "Shop #101 reported delivery delay.",
        "System maintenance scheduled for 2 AM."
    ];
    return (
        <Card className="h-full">
            <h3 className="font-semibold text-gray-200 mb-4">Timeline Activity Feed</h3>
            <ul className="space-y-3 text-sm text-gray-300">
                {feed.map((item, i) => (
                    <li key={i} className="flex items-start">
                        <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full mt-1.5 mr-3"></div>
                        {item}
                    </li>
                ))}
            </ul>
        </Card>
    );
};


// --- MAIN DASHBOARD COMPONENT ---

interface DashboardProps {
    shops: Shop[];
    onNavigate: (view: SupervisorView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ shops, onNavigate }) => {
    const simulationTick = useSimulation();

    const dashboardData = useMemo(() => {
        const totalBookings = shops.reduce((sum, shop) => sum + shop.bookings.length, 0);
        const rationsDistributed = shops.flatMap(s => s.bookings).flatMap(b => b.items).reduce((sum, item) => sum + item.quantity, 0);
        
        const generateTrend = (base: number, amplitude: number) => Array.from({ length: 7 }, (_, i) => Math.floor(base + Math.sin(i + simulationTick) * amplitude + Math.random() * (amplitude / 2)));
        
        const bookingsTrend = generateTrend(totalBookings * 0.15, 20);
        const distributedTrend = generateTrend(rationsDistributed * 0.15, 200);
        const activeShopsTrend = [3, 3, 3, 2, 2, 2, 3]; // Mock static trend
        const alertsTrend = generateTrend(1, 1);

        const getChange = (trend: number[]) => trend.length >= 2 ? ((trend[6] - trend[5]) / (trend[5] || 1)) * 100 : 0;
        
        const weeklyLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const weeklyBookings = weeklyLabels.map((_, i) => Math.floor((totalBookings / 2.5) + (Math.sin(i + simulationTick) * 15) + (Math.random() * 8)));
        const weeklyDistributed = weeklyBookings.map(b => Math.floor(b * (Math.random() * (1.4 - 0.8) + 0.8) * 4.5));
        const peakDayIndex = weeklyBookings.indexOf(Math.max(...weeklyBookings));

        const weeklyActivityData = {
            labels: weeklyLabels,
            peakDayIndex,
            datasets: [
                {
                    label: 'Tokens Booked',
                    type: 'bar' as const,
                    data: weeklyBookings,
                    backgroundColor: 'rgba(59, 130, 246, 0.6)',
                    peakBackgroundColor: 'rgba(96, 165, 250, 0.9)'
                },
                {
                    label: 'Rations Distributed (kg)',
                    type: 'line' as const,
                    data: weeklyDistributed,
                    borderColor: '#22d3ee',
                    backgroundColor: 'rgba(34, 211, 238, 0.2)',
                }
            ]
        };

        return {
            kpis: {
                bookings: { value: totalBookings + Math.floor(simulationTick / 2), trend: bookingsTrend, change: getChange(bookingsTrend) },
                distributed: { value: rationsDistributed + simulationTick * 5, trend: distributedTrend, change: getChange(distributedTrend) },
                activeShops: { value: shops.filter(s => s.status !== 'Closed').length, trend: activeShopsTrend, change: getChange(activeShopsTrend) },
                alerts: { value: shops.filter(s => s.status === 'Low Stock').length, trend: alertsTrend, change: getChange(alertsTrend) },
            },
            weeklyActivityData,
            allBookings: shops.flatMap(shop => shop.bookings.map(b => ({...b, shopName: shop.name}))).sort((a,b) => b.id.localeCompare(a.id)).slice(0, 5)
        };
    }, [shops, simulationTick]);
    
    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <AdvancedStatCard onClick={() => onNavigate('token_details')} title="Tokens Booked" value={dashboardData.kpis.bookings.value} icon={ClipboardListIcon} color="blue" trendData={dashboardData.kpis.bookings.trend} change={dashboardData.kpis.bookings.change} />
                <AdvancedStatCard onClick={() => onNavigate('reports')} title="Rations Distributed" value={dashboardData.kpis.distributed.value} icon={PackageIcon} color="purple" trendData={dashboardData.kpis.distributed.trend} change={dashboardData.kpis.distributed.change} unit="kg" />
                <AdvancedStatCard onClick={() => onNavigate('shops')} title="Active Shops" value={dashboardData.kpis.activeShops.value} icon={WarehouseIcon} color="green" trendData={dashboardData.kpis.activeShops.trend} change={dashboardData.kpis.activeShops.change} />
                <AdvancedStatCard onClick={() => onNavigate('stock')} title="Low-Stock Alerts" value={dashboardData.kpis.alerts.value} icon={ShieldExclamationIcon} color="yellow" trendData={dashboardData.kpis.alerts.trend} change={dashboardData.kpis.alerts.change} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card className="!p-0">
                        <HolographicStockDisplay shops={shops} />
                    </Card>
                     <Card>
                        <h3 className="font-semibold text-gray-200 mb-2 flex items-center">
                            <ArrowTrendingUpIcon className="w-5 h-5 mr-2" /> Weekly Activity Overview
                        </h3>
                        <Chart 
                            type="combo" 
                            data={{ labels: dashboardData.weeklyActivityData.labels, values: [] }} 
                            datasets={dashboardData.weeklyActivityData.datasets}
                            peakDayIndex={dashboardData.weeklyActivityData.peakDayIndex}
                        />
                    </Card>
                </div>
                
                <div className="lg:col-span-1 space-y-6">
                    <ActivityFeed bookings={dashboardData.allBookings} />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
