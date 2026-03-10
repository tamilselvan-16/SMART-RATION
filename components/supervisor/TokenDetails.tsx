
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Shop, RationItem, Booking } from '../../types';
import Card from '../common/Card';
import { ClipboardListIcon, UserGroupIcon, TrophyIcon, MapPinIcon, ClockIcon } from '../icons/Icons';

// --- Animated Counter Hook ---
const useAnimatedCounter = (endValue: number, duration = 1000) => {
    const [count, setCount] = useState(0);
    const valueRef = useRef(0);

    useEffect(() => {
        const startValue = valueRef.current;
        const startTime = Date.now();
        
        const animate = () => {
            const now = Date.now();
            const progress = Math.min((now - startTime) / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3); // Ease-out cubic
            const currentValue = Math.round(startValue + (endValue - startValue) * easedProgress);
            
            valueRef.current = currentValue;
            setCount(currentValue);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);

    }, [endValue, duration]);
    return count;
};

// --- Live Geospatial Map ---
const LiveGeospatialMap: React.FC<{ shops: Shop[], activeBookingShopId: string | null, onShopSelect: (shopId: string | null) => void, activeFilter: string | null }> = ({ shops, activeBookingShopId, onShopSelect, activeFilter }) => {
    return (
        <div className="relative w-full h-full bg-black rounded-lg overflow-hidden border border-cyan-500/20">
            {/* New Advanced Background */}
            <div className="absolute inset-0 bg-gray-900 opacity-80"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(22,78,99,0.3)_0%,_rgba(8,47,73,0)_60%)]"></div>
            <div 
                className="absolute inset-0"
                style={{
                    backgroundImage: 'repeating-linear-gradient(0deg, rgba(34, 211, 238, 0.05), rgba(34, 211, 238, 0.05) 1px, transparent 1px, transparent 20px), repeating-linear-gradient(90deg, rgba(34, 211, 238, 0.05), rgba(34, 211, 238, 0.05) 1px, transparent 1px, transparent 20px)'
                }}
            ></div>
            <div className="absolute inset-0 h-[200%] w-[200%] left-[-50%] top-[-50%] bg-[radial-gradient(circle_farthest-side,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0)_60%)] animate-[spin_15s_linear_infinite]"></div>
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-cyan-400/20 to-transparent animate-scanner-line opacity-30 pointer-events-none"></div>

            {/* Pins */}
            {shops.map(shop => {
                const isFiltered = activeFilter === shop.id;
                const isLive = activeBookingShopId === shop.id && !activeFilter;
                
                return (
                    <button
                        key={shop.id}
                        onClick={() => onShopSelect(isFiltered ? null : shop.id)}
                        className="absolute transform -translate-x-1/2 -translate-y-full transition-all duration-300 focus:outline-none group"
                        style={{ top: shop.location.top, left: shop.location.left }}
                        title={shop.name}
                    >
                        {/* New Sonar Pulse for Live Bookings */}
                        {isLive && (
                           <div className="absolute top-full left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-cyan-300 animate-sonar-pulse"></div>
                        )}
                        
                        {/* Pin Visuals */}
                        <div className={`relative transition-transform duration-300 ${isFiltered ? 'scale-125' : 'group-hover:scale-110'}`}>
                           {/* Glowing Base */}
                           <div className={`absolute w-full h-full rounded-full transition-all duration-300 animate-breathing-glow blur-lg ${isFiltered ? 'bg-cyan-300/50' : 'bg-teal-500/40 group-hover:bg-cyan-400/50'}`}></div>
                           
                           {/* Icon itself */}
                           <MapPinIcon className={`relative w-8 h-8 transition-colors duration-300 drop-shadow-lg ${isFiltered ? 'text-cyan-300' : 'text-teal-400 group-hover:text-cyan-300'}`} />
                        </div>
                        
                        {/* Label */}
                        <span className={`absolute top-full mt-2 text-xs font-semibold whitespace-nowrap px-2 py-0.5 rounded-full bg-black/50 transition-all duration-300 pointer-events-none ${isFiltered ? 'text-cyan-300 opacity-100' : 'text-gray-300 opacity-0 group-hover:opacity-100'}`}>
                           {shop.name.replace('PDS Center #', '#')}
                        </span>
                    </button>
                )
            })}
        </div>
    );
};


// --- Peak Hours Radial Chart ---
const PeakHoursRadialChart: React.FC<{ bookings: Booking[], onFilter: (slot: string | null) => void, activeFilter: string | null }> = ({ bookings, onFilter, activeFilter }) => {
    const timeSlots = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];
    const heatmapData = useMemo(() => {
        const counts: { [key: string]: number } = {};
        bookings.forEach(b => {
            const slot = b.timeSlot.split(' ')[0];
            counts[slot] = (counts[slot] || 0) + 1;
        });
        return counts;
    }, [bookings]);

    const maxCount = Math.max(...(Object.values(heatmapData) as number[]), 1);
    const size = 180;
    const center = size / 2;
    const radius = 70;
    const innerRadius = 45;
    const segmentAngle = 360 / (timeSlots.length + 2);

    const [rotation, setRotation] = useState(0);
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    useEffect(() => {
        let frameId: number;
        const animateRotation = () => {
            setRotation(r => (r + 0.05) % 360);
            frameId = requestAnimationFrame(animateRotation);
        };
        frameId = requestAnimationFrame(animateRotation);
        
        const timer = setTimeout(() => setIsInitialLoad(false), 1000);

        return () => {
            cancelAnimationFrame(frameId);
            clearTimeout(timer);
        };
    }, []);

    const polarToCartesian = (centerX: number, centerY: number, r: number, angleInDegrees: number) => {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
        return {
            x: centerX + (r * Math.cos(angleInRadians)),
            y: centerY + (r * Math.sin(angleInRadians))
        };
    };

    const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number) => {
        const start = polarToCartesian(x, y, r, endAngle);
        const end = polarToCartesian(x, y, r, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
        return ["M", start.x, start.y, "A", r, r, 0, largeArcFlag, 0, end.x, end.y].join(" ");
    };
    
    const activeData = activeFilter ? (heatmapData[activeFilter] || 0) : bookings.length;

    return (
        <Card>
            <h3 className="font-semibold text-gray-200 mb-2 text-sm flex items-center"><ClockIcon className="w-4 h-4 mr-2"/> Peak Booking Hours</h3>
            <div className="relative w-full flex items-center justify-center h-[180px]">
                <div className="absolute text-center z-10">
                    <p className="text-3xl font-bold text-teal-300">{activeData}</p>
                    <p className="text-[10px] text-gray-400 -mt-1">{activeFilter ? 'Bookings' : 'All Hours'}</p>
                </div>
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                    <circle cx={center} cy={center} r={innerRadius - 5} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    <circle cx={center} cy={center} r={radius + 5} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

                    <g transform={`rotate(${rotation} ${center} ${center})`}>
                        {timeSlots.map((slot, i) => {
                            const count = heatmapData[slot] || 0;
                            const isActive = activeFilter === slot;
                            const segmentLength = innerRadius + (count / maxCount) * (radius - innerRadius);
                            const startAngle = i * segmentAngle;
                            const endAngle = startAngle + segmentAngle * 0.85;
                            const intensity = Math.max(0.2, count / maxCount);

                            return (
                                <g key={slot} className="cursor-pointer group" onClick={() => onFilter(isActive ? null : slot)}>
                                    <path 
                                        d={describeArc(center, center, segmentLength, startAngle, endAngle)}
                                        stroke={`rgba(45, 212, 191, ${intensity})`}
                                        fill="none"
                                        strokeLinecap="round"
                                        className="transition-all duration-500 group-hover:stroke-[rgba(107,235,215,1)] animate-chrono-arc-pulse"
                                        style={{
                                            stroke: isActive ? '#67e8f9' : undefined,
                                            strokeWidth: isActive ? 8 : 6,
                                            animationDelay: `${i * 0.3}s`,
                                            transition: 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1)',
                                            transform: isInitialLoad ? `scale(0.5)` : 'scale(1)',
                                            transformOrigin: `${center}px ${center}px`,
                                            opacity: isInitialLoad ? 0 : 1,
                                        }}
                                    />
                                </g>
                            );
                        })}
                    </g>
                    <g>
                        {timeSlots.map((slot, i) => {
                            const isActive = activeFilter === slot;
                            const startAngle = i * segmentAngle;
                            const currentAngle = (startAngle + (segmentAngle * 0.85) / 2 + rotation) % 360;
                            const labelPos = polarToCartesian(center, center, radius + 12, currentAngle);

                            return (
                                <text 
                                    key={slot}
                                    x={labelPos.x} y={labelPos.y} 
                                    className={`text-[10px] transition-all duration-300 pointer-events-none ${isActive ? 'fill-cyan-300 font-bold' : 'fill-gray-500'}`} 
                                    textAnchor="middle" 
                                    dominantBaseline="middle"
                                >
                                    {slot}
                                </text>
                            );
                        })}
                    </g>
                </svg>
            </div>
        </Card>
    );
};

// --- Active Filter Bar ---
const ActiveFilterBar: React.FC<{ filter: any, onClear: () => void, stockMap: Map<string, RationItem>, shops: Shop[] }> = ({ filter, onClear, stockMap, shops }) => {
    if (!filter.type || !filter.value) return null;
    let filterText = '';
    if(filter.type === 'shop') filterText = `Shop: ${shops.find(s => s.id === filter.value)?.name}`;
    if(filter.type === 'item') filterText = `Item: ${stockMap.get(filter.value)?.icon || ''} ${stockMap.get(filter.value)?.name}`;
    if(filter.type === 'time') filterText = `Time: ${filter.value} Slot`;
    if(filter.type === 'kpi') filterText = `Viewing: ${filter.value}`;
    
    return (
        <div className="bg-black/30 backdrop-blur-sm p-2 px-4 rounded-lg flex items-center justify-between animate-fadeIn border border-cyan-500/30">
            <span className="text-sm text-gray-300">Filtering by - <span className="font-semibold text-cyan-300">{filterText}</span></span>
            <button onClick={onClear} className="ml-4 text-xs bg-red-500/30 text-red-300 px-2 py-1 rounded hover:bg-red-500/50 transition-colors">Clear Filter</button>
        </div>
    )
}

// --- Interactive KPI Card ---
const InteractiveKPICard: React.FC<{
    title: string;
    value: string | number;
    icon: React.FC<any>;
    color: string;
    onClick: () => void;
    isActive: boolean;
}> = ({ title, value, icon: Icon, color, onClick, isActive }) => {
    const colorClasses: {[key: string]: any} = {
        blue: { hover: 'hover:border-blue-500/80', shadow: 'hover:shadow-blue-500/20', ring: 'focus:ring-blue-500', active: 'border-blue-500/80' },
        purple: { hover: 'hover:border-purple-500/80', shadow: 'hover:shadow-purple-500/20', ring: 'focus:ring-purple-500', active: 'border-purple-500/80' },
        green: { hover: 'hover:border-green-500/80', shadow: 'hover:shadow-green-500/20', ring: 'focus:ring-green-500', active: 'border-green-500/80' },
        yellow: { hover: 'hover:border-yellow-500/80', shadow: 'hover:shadow-yellow-500/20', ring: 'focus:ring-yellow-500', active: 'border-yellow-500/80' },
    };
    const theme = colorClasses[color] || colorClasses.blue;

    const [rotate, setRotate] = useState({ x: 0, y: 0 });
    const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
    const cardRef = useRef<HTMLButtonElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const xPct = mouseX / rect.width - 0.5;
        const yPct = mouseY / rect.height - 0.5;

        const maxRotate = 15;

        setRotate({
            x: yPct * -maxRotate,
            y: xPct * maxRotate,
        });

        setGlare({
            x: (mouseX / rect.width) * 100,
            y: (mouseY / rect.height) * 100,
            opacity: 1,
        });
    };

    const handleMouseLeave = () => {
        setRotate({ x: 0, y: 0 });
        setGlare({ x: 50, y: 50, opacity: 0 });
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
            className={`relative w-full p-4 rounded-2xl bg-black/30 backdrop-blur-sm border text-left transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${theme.hover} ${theme.shadow} ${theme.ring} ${isActive ? theme.active : 'border-white/10'}`}
        >
            <div 
                className="absolute inset-0 rounded-2xl transition-opacity duration-300 pointer-events-none"
                style={{
                    background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.15), transparent)`,
                    opacity: glare.opacity,
                    transition: 'opacity 0.2s ease-out'
                }}
            />
             <div style={{ transform: 'translateZ(20px)' }} className="flex items-center">
                <div style={{ transform: 'translateZ(40px)' }} className={`p-3 mr-4 rounded-lg bg-${color}-500/10`}>
                    <Icon className={`w-6 h-6 text-${color}-400`}/>
                </div>
                <div>
                    <p className="text-sm text-gray-400">{title}</p>
                    <p className="text-2xl font-bold text-white">{value}</p>
                </div>
            </div>
        </button>
    );
};


// --- Main Component ---
interface TokenDetailsProps { shops: Shop[] }
const createStockMap = (shops: Shop[]): Map<string, RationItem> => new Map(shops.flatMap(s => s.stock.map(item => [item.id, { ...item, name: item.name, icon: item.icon }])));

const TokenDetails: React.FC<TokenDetailsProps> = ({ shops }) => {
    const stockMap = useMemo(() => createStockMap(shops), [shops]);
    const [liveBookings, setLiveBookings] = useState<any[]>([]);
    const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
    const [filter, setFilter] = useState<{ type: string | null; value: string | null }>({ type: null, value: null });
    const isPaused = !!filter.type;

    const allBookings = useMemo(() => {
      return shops.flatMap(shop => shop.bookings.map(booking => ({ ...booking, shopName: shop.name, shopId: shop.id })))
        .sort((a, b) => b.id.localeCompare(a.id));
    }, [shops]);
    
    useEffect(() => {
        setLiveBookings(allBookings);
        if (isPaused) return;

        let currentIndex = 0;
        const interval = setInterval(() => {
            if (allBookings.length === 0) return;
            if (currentIndex >= allBookings.length) currentIndex = 0;
            const newBooking = allBookings[currentIndex];
            setLiveBookings(prev => [newBooking, ...prev.filter(b => b.id !== newBooking.id)]);
            setActiveBookingId(newBooking.id);
            setTimeout(() => setActiveBookingId(null), 2500);
            currentIndex++;
        }, 2500);

        return () => clearInterval(interval);
    }, [allBookings, isPaused]);

    const filteredBookings = useMemo(() => {
        if (!filter.type || !filter.value) return liveBookings;
        const source = allBookings;
        if (filter.type === 'time') return source.filter(b => b.timeSlot.startsWith(filter.value as string));
        if (filter.type === 'item') return source.filter(b => b.items.some(i => i.itemId === filter.value));
        if (filter.type === 'shop') return source.filter(b => b.shopId === filter.value);
        return source;
    }, [liveBookings, allBookings, filter]);
    
    const displayBookings = isPaused ? filteredBookings : liveBookings;

    const { totalBookings, uniqueCards, itemPopularity, busiestShop, mostPopularItem } = useMemo(() => {
        const source = isPaused ? filteredBookings : allBookings;
        
        const itemCounts = new Map<string, number>();
        const shopCounts = new Map<string, number>();

        source.forEach(b => {
            shopCounts.set(b.shopId, (shopCounts.get(b.shopId) || 0) + 1);
            b.items.forEach(i => itemCounts.set(i.itemId, (itemCounts.get(i.itemId) || 0) + i.quantity));
        });

        const popularity = Array.from(itemCounts.entries()).map(([id, count]) => ({ ...stockMap.get(id)!, count, id }));
        
        const busiestShopId = Array.from(shopCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
        const busiestShopData = shops.find(s => s.id === busiestShopId) || { id: '', name: 'N/A' };
        
        const mostPopularItemId = Array.from(itemCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
        const mostPopularItemData = stockMap.get(mostPopularItemId) || { id: '', name: 'N/A', icon: '' };

        return { 
            totalBookings: source.length,
            uniqueCards: new Set(source.map(b => b.rationCardId)).size,
            itemPopularity: popularity,
            busiestShop: busiestShopData,
            mostPopularItem: mostPopularItemData,
        };
    }, [isPaused, filteredBookings, allBookings, stockMap, shops]);

    const handleFilter = (type: string | null, value: string | null) => {
        setFilter(prev => (prev.type === type && prev.value === value) ? { type: null, value: null } : { type, value });
    };

    const animatedTotalBookings = useAnimatedCounter(totalBookings);
    const animatedUniqueCards = useAnimatedCounter(uniqueCards);
    const activeBooking = isPaused ? null : liveBookings[0];
    
    const isBusiestShopActive = filter.type === 'shop' && filter.value === busiestShop.id;
    const isMostPopularItemActive = filter.type === 'item' && filter.value === mostPopularItem.id;

    return (
        <div className="space-y-6 animate-fadeIn">
            {/* TOP ROW: KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <InteractiveKPICard title="Total Tokens" value={animatedTotalBookings} icon={ClipboardListIcon} color="blue" onClick={() => handleFilter(null, null)} isActive={!filter.type} />
                <InteractiveKPICard title="Unique Citizens" value={animatedUniqueCards} icon={UserGroupIcon} color="purple" onClick={() => handleFilter(null, null)} isActive={!filter.type} />
                <InteractiveKPICard title="Busiest Shop" value={busiestShop.name} icon={TrophyIcon} color="green" onClick={() => handleFilter('shop', busiestShop.id)} isActive={isBusiestShopActive} />
                <InteractiveKPICard title="Most Popular Item" value={`${mostPopularItem.icon} ${mostPopularItem.name}`} icon={TrophyIcon} color="yellow" onClick={() => handleFilter('item', mostPopularItem.id)} isActive={isMostPopularItemActive} />
            </div>
            
            <ActiveFilterBar filter={filter} onClear={() => setFilter({type:null, value:null})} stockMap={stockMap} shops={shops} />

            {/* MAIN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                 {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                     <Card className="h-[calc(100vh-290px)] !p-0 overflow-hidden">
                        <div className="p-4 border-b border-white/10 flex justify-between items-center">
                            <h3 className="font-semibold text-gray-200">{isPaused ? `Filtered Results (${displayBookings.length})` : 'Live Booking Stream'}</h3>
                            <div className="flex items-center space-x-2">
                                <span className="relative flex h-3 w-3">
                                    <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isPaused ? 'bg-yellow-400' : 'animate-ping bg-cyan-400'}`}></span>
                                    <span className={`relative inline-flex rounded-full h-3 w-3 ${isPaused ? 'bg-yellow-500' : 'bg-cyan-500'}`}></span>
                                </span>
                                <span className={`font-semibold text-sm ${isPaused ? 'text-yellow-400' : 'text-cyan-400'}`}>{isPaused ? 'FILTERED' : 'LIVE'}</span>
                            </div>
                        </div>
                        <div className="space-y-3 p-4 overflow-y-auto h-[calc(100%-65px)]">
                            {displayBookings.length > 0 ? displayBookings.map((booking) => (
                                <div key={booking.id} className={`p-3 bg-black/30 rounded-lg border-l-4 transition-all duration-500 ${!isPaused && activeBookingId === booking.id ? 'border-cyan-400 shadow-lg shadow-cyan-500/10 scale-[1.02]' : 'border-transparent'}`}>
                                    <div className="flex justify-between items-center text-xs mb-1.5">
                                        <p className="font-mono font-semibold text-gray-100">{booking.rationCardId}</p>
                                        <p className="text-gray-400">{booking.shopName}</p>
                                    </div>
                                    <ul className="flex flex-wrap gap-1.5 text-xs">
                                        {booking.items.map((item: any) => {
                                            const details = stockMap.get(item.itemId);
                                            return <li key={item.itemId} className="bg-gray-700/50 px-2 py-0.5 rounded-full text-gray-200">{details?.icon} {item.quantity}{details?.unit[0]}</li>;
                                        })}
                                    </ul>
                                </div>
                            )) : <div className="text-center text-gray-400 pt-10">No bookings match the current filter.</div>}
                        </div>
                    </Card>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-3 space-y-6">
                    <Card className="h-[40vh] min-h-[300px]">
                         <h3 className="font-semibold text-gray-200 mb-3 text-sm flex items-center"><MapPinIcon className="w-4 h-4 mr-2"/> Geospatial View</h3>
                         <LiveGeospatialMap shops={shops} activeBookingShopId={activeBooking?.shopId} onShopSelect={(id) => handleFilter('shop', id)} activeFilter={filter.type === 'shop' ? filter.value : null}/>
                    </Card>
                    <div>
                        <PeakHoursRadialChart bookings={allBookings} onFilter={(v) => handleFilter('time', v)} activeFilter={filter.type === 'time' ? filter.value : null} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TokenDetails;
