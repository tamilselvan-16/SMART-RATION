import React, { useState, useMemo } from 'react';
import { Shop } from '../../types';

interface StockAvailabilityDiagramProps {
    shops: Shop[];
}

const StockAvailabilityDiagram: React.FC<StockAvailabilityDiagramProps> = ({ shops }) => {
    const [hoveredItemName, setHoveredItemName] = useState<string | null>(null);

    const { aggregatedStock, totalStock } = useMemo(() => {
        const stockMap = new Map<string, { name: string, icon: string, unit: string, quantity: number, color: string }>();
        const itemColors: Record<string, string> = {
            rice: '#38bdf8',   // cyan-400
            wheat: '#facc15',  // yellow-400
            sugar: '#ec4899',  // pink-500
            oil: '#a78bfa',    // violet-400
            dal: '#fb923c',    // orange-400
        };

        shops.forEach(shop => {
            shop.stock.forEach(item => {
                if (stockMap.has(item.id)) {
                    const existing = stockMap.get(item.id)!;
                    existing.quantity += item.quantity;
                } else {
                    stockMap.set(item.id, {
                        name: item.name,
                        icon: item.icon,
                        unit: item.unit,
                        quantity: item.quantity,
                        color: itemColors[item.id] || '#9ca3af'
                    });
                }
            });
        });
        const stockArray = Array.from(stockMap.values());
        const total = stockArray.reduce((sum, item) => sum + item.quantity, 0);
        return { aggregatedStock: stockArray, totalStock: total };
    }, [shops]);

    // SVG parameters
    const size = 240;
    const center = size / 2;
    const radius = 80;
    const innerRadius = 55;

    let cumulativePercent = 0;
    const chartData = aggregatedStock.map(item => {
        const percent = totalStock > 0 ? (item.quantity / totalStock) * 100 : 0;
        const startAngle = cumulativePercent * 3.6;
        cumulativePercent += percent;
        const endAngle = cumulativePercent * 3.6;
        return { ...item, percent, startAngle, endAngle };
    });
    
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
        return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
    };

    const hoveredItem = aggregatedStock.find(i => i.name === hoveredItemName);
    
    return (
        <div className="h-full w-full flex flex-col justify-between p-4 bg-black/20 rounded-xl relative overflow-hidden">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(22,78,99,0.3)_0%,_rgba(8,47,73,0)_70%)] opacity-50"></div>
             <div className="absolute -bottom-1/2 -left-1/2 w-full h-full rounded-full border border-cyan-500/10 animate-slow-spin"></div>
             <div className="absolute -top-1/2 -right-1/2 w-full h-full rounded-full border border-dashed border-cyan-500/10 animate-slow-spin" style={{ animationDirection: 'reverse'}}></div>

            <h3 className="font-semibold text-gray-200 text-base text-center z-10">Stock Distribution</h3>
            
            <div className="relative w-full flex-grow flex items-center justify-center">
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform-gpu">
                    <defs>
                        <filter id="glow-pie" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>
                    <g onMouseLeave={() => setHoveredItemName(null)}>
                        {chartData.map(item => {
                            const isHovered = hoveredItemName === item.name;
                            const currentRadius = radius;
                            const currentInnerRadius = innerRadius;

                            const outerArc = describeArc(center, center, currentRadius, item.startAngle, item.endAngle);
                            const innerArc = describeArc(center, center, currentInnerRadius, item.startAngle, item.endAngle);
                            
                            const [innerArcM, ...innerArcRest] = innerArc.split(' ');
                            const reversedPathData = innerArcRest.reverse();
                            const reversedInnerArc = `L ${reversedPathData[1]} ${reversedPathData[0]} A ${currentInnerRadius} ${currentInnerRadius} 0 ${innerArcRest[4]} 1 ${innerArcRest[7]} ${innerArcRest[6]}`;
                           
                            return (
                                <path
                                    key={item.name}
                                    d={`${outerArc} ${reversedInnerArc} Z`}
                                    fill={item.color}
                                    onMouseEnter={() => setHoveredItemName(item.name)}
                                    className="transition-all duration-300 ease-out cursor-pointer"
                                    style={{
                                       opacity: hoveredItemName && !isHovered ? 0.3 : 1,
                                       filter: isHovered ? `url(#glow-pie)` : 'none',
                                       transformOrigin: 'center center',
                                       transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                                    }}
                                />
                            );
                        })}
                    </g>
                </svg>

                <div className="absolute inset-0 flex items-center justify-center text-center pointer-events-none">
                    <div className="transition-all duration-300 ease-out">
                        {hoveredItem ? (
                             <div className="animate-fadeIn">
                                <div className="text-4xl" style={{ textShadow: `0 0 12px ${hoveredItem.color}` }}>{hoveredItem.icon}</div>
                                <div className="text-2xl font-bold" style={{ color: hoveredItem.color }}>{hoveredItem.quantity.toLocaleString()}</div>
                                <div className="text-sm text-gray-300 -mt-1">{hoveredItem.name}</div>
                             </div>
                        ) : (
                            <div>
                                <div className="text-xs text-gray-400">Total Stock</div>
                                <div className="text-4xl font-bold text-cyan-300 drop-shadow-lg animate-central-glow-pulse">
                                    {totalStock.toLocaleString()}
                                </div>
                                <div className="text-sm text-gray-400">Units</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-x-2 gap-y-1 text-xs z-10 px-2">
                {/* FIX: Mapped over `chartData` which contains the `percent` property, instead of `aggregatedStock`. */}
                {chartData.map(item => (
                    <div 
                        key={item.name} 
                        className="flex items-center p-1 rounded transition-colors duration-200 cursor-pointer"
                        onMouseEnter={() => setHoveredItemName(item.name)}
                        onMouseLeave={() => setHoveredItemName(null)}
                        style={{backgroundColor: hoveredItemName === item.name ? `${item.color}33` : 'transparent'}}
                    >
                        <span className="w-2 h-2 rounded-full mr-1.5 flex-shrink-0" style={{ backgroundColor: item.color }}></span>
                        <span className="text-gray-300 truncate">{item.name}</span>
                        <span className="ml-auto font-mono text-gray-400">{item.percent.toFixed(0)}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default StockAvailabilityDiagram;