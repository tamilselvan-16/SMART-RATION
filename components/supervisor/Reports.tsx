import React, { useState, useMemo, useEffect } from 'react';
import { Shop } from '../../types';
import Card from '../common/Card';
import { ChartBarIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, WarehouseIcon } from '../icons/Icons';
import Chart from './common/Chart';

interface WaveChartProps {
    data: {
        labels: string[];
        datasets: {
            label: string;
            data: number[];
            borderColor: string;
            gradientFrom: string;
            gradientTo: string;
        }[];
    };
}

const DemandSupplyWaveChart: React.FC<WaveChartProps> = ({ data }) => {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const [animationFrame, setAnimationFrame] = useState(0);
    const { labels, datasets } = data;

    useEffect(() => {
        let frameId: number;
        const animate = () => {
            setAnimationFrame(Date.now());
            frameId = requestAnimationFrame(animate);
        };
        frameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameId);
    }, []);


    const width = 600;
    const height = 300;
    const padding = { top: 20, right: 20, bottom: 40, left: 60 };

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const allData = datasets.flatMap(d => d.data);
    const maxValue = useMemo(() => Math.max(...allData, 1) * 1.2, [allData]);

    const getCoords = (value: number, index: number, isAnimated: boolean = false) => {
        const animationOffset = isAnimated
            ? Math.sin(index / 2 + animationFrame / 800) * (maxValue * 0.025) // 2.5% amplitude
            : 0;
        
        return {
            x: padding.left + (index / (labels.length - 1)) * chartWidth,
            y: padding.top + chartHeight - ((value + animationOffset) / maxValue) * chartHeight,
        };
    };

    const createPath = (dataset: WaveChartProps['data']['datasets'][0]) => {
        if (dataset.data.length === 0) return { line: '', area: '' };
        
        const points = dataset.data.map((val, i) => getCoords(val, i, true));
        
        let linePath = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            const p0 = points[i - 1];
            const p1 = points[i];
            const cp1_x = (p0.x + p1.x) / 2;
            linePath += ` C ${cp1_x},${p0.y} ${cp1_x},${p1.y} ${p1.x},${p1.y}`;
        }

        const firstPoint = points[0];
        const lastPoint = points[points.length - 1];
        const areaPath = `${linePath} L ${lastPoint.x} ${height - padding.bottom} L ${firstPoint.x} ${height - padding.bottom} Z`;
        
        return { line: linePath, area: areaPath };
    };

    const yAxisLabels = useMemo(() => {
        const labels = [];
        for (let i = 0; i <= 4; i++) {
            labels.push(Math.round((maxValue / 4) * i));
        }
        return labels;
    }, [maxValue]);

    return (
        <div>
            <div className="flex items-center justify-center space-x-6 mb-4 text-sm">
                {datasets.map(d => (
                    <div key={d.label} className="flex items-center">
                        <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: d.borderColor }}></span>
                        <span className="text-gray-400">{d.label}</span>
                    </div>
                ))}
            </div>
            <div className="relative">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" onMouseLeave={() => setActiveIndex(null)}>
                    <defs>
                        {datasets.map((d, i) => (
                            <linearGradient key={i} id={`gradient-${i}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={d.gradientFrom} />
                                <stop offset="100%" stopColor={d.gradientTo} />
                            </linearGradient>
                        ))}
                        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Y-Axis Grid & Labels */}
                    {yAxisLabels.map((label, i) => {
                        const y = padding.top + chartHeight - (i * (chartHeight / 4));
                        return (
                            <g key={i} className="text-gray-700">
                                <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="currentColor" strokeWidth="0.5" />
                                <text x={padding.left - 8} y={y + 4} textAnchor="end" className="text-xs fill-current text-gray-500">{label.toLocaleString()}</text>
                            </g>
                        );
                    })}

                    {/* X-Axis Labels */}
                    {labels.map((label, i) => (
                        <text key={i} x={getCoords(0, i).x} y={height - padding.bottom + 15} textAnchor="middle" className="text-xs fill-current text-gray-400">{label}</text>
                    ))}
                    
                    {/* Data Paths */}
                    {datasets.map((d, i) => {
                         const { line, area } = createPath(d);
                         return (
                            <g key={i}>
                                <path d={area} fill={`url(#gradient-${i})`} className="opacity-60" />
                                <path d={line} fill="none" stroke={d.borderColor} strokeWidth="2.5" filter="url(#glow)" />
                            </g>
                         );
                    })}

                    {/* Interaction Layer */}
                    {labels.map((_, i) => (
                        <rect 
                            key={i}
                            x={padding.left + (i / (labels.length > 1 ? labels.length - 1 : 1)) * chartWidth - (chartWidth / (labels.length > 1 ? labels.length : 2) / 2)}
                            y={padding.top}
                            width={chartWidth / (labels.length > 1 ? labels.length : 1)}
                            height={chartHeight}
                            fill="transparent"
                            onMouseEnter={() => setActiveIndex(i)}
                        />
                    ))}

                    {/* Tooltip */}
                    {activeIndex !== null && (() => {
                        const supplyValue = datasets[0].data[activeIndex];
                        const demandValue = datasets[1].data[activeIndex];
                        const coords = getCoords(Math.max(supplyValue, demandValue), activeIndex, false);
                        const tooltipX = coords.x > width / 2 ? coords.x - 150 : coords.x + 10;
                        const tooltipY = coords.y - 60 < padding.top ? padding.top : coords.y - 60;

                        return (
                            <g transform={`translate(${tooltipX}, ${tooltipY})`}>
                                <rect x="0" y="0" width="140" height="70" rx="8" fill="rgba(10, 10, 20, 0.8)" stroke="rgba(255, 255, 255, 0.2)" />
                                <text x="10" y="20" className="text-sm font-bold fill-current text-white">{labels[activeIndex]}</text>
                                <text x="10" y="42" className="text-xs fill-current text-gray-300">
                                    <tspan fill={datasets[0].borderColor}>■</tspan> Supply: {supplyValue.toLocaleString()}
                                </text>
                                <text x="10" y="60" className="text-xs fill-current text-gray-300">
                                    <tspan fill={datasets[1].borderColor}>■</tspan> Demand: {demandValue.toLocaleString()}
                                </text>
                            </g>
                        );
                    })()}
                </svg>
            </div>
        </div>
    );
};


interface ReportsProps {
    shops: Shop[];
}

const Reports: React.FC<ReportsProps> = ({ shops }) => {

    const reportData = useMemo(() => {
        const stockByName: Record<string, number> = {};
        const demandByName: Record<string, number> = {};
        const allItems = new Map<string, {name: string, icon: string}>();

        shops.forEach(shop => {
            shop.stock.forEach(item => {
                stockByName[item.name] = (stockByName[item.name] || 0) + item.quantity;
                if(!allItems.has(item.name)) allItems.set(item.name, { name: item.name, icon: item.icon });
            });
            shop.bookings.forEach(booking => {
                booking.items.forEach(bookedItem => {
                    const stockItem = shop.stock.find(s => s.id === bookedItem.itemId);
                    if (stockItem) {
                        demandByName[stockItem.name] = (demandByName[stockItem.name] || 0) + bookedItem.quantity;
                         if(!allItems.has(stockItem.name)) allItems.set(stockItem.name, { name: stockItem.name, icon: stockItem.icon });
                    }
                });
            });
        });

        const labels = Array.from(allItems.keys());
        const supplyData = labels.map(label => stockByName[label] || 0);
        const demandData = labels.map(label => demandByName[label] || 0);
        
        const totalDemand = demandData.reduce((a, b) => a + b, 0);
        const totalSupply = supplyData.reduce((a, b) => a + b, 0);

        const highestDemandIndex = demandData.indexOf(Math.max(...demandData));
        const lowestSupplyIndex = supplyData.indexOf(Math.min(...supplyData));

        return {
            labels,
            supplyData,
            demandData,
            totalSupply,
            totalDemand,
            highestDemandItem: { label: labels[highestDemandIndex], icon: allItems.get(labels[highestDemandIndex])?.icon },
            lowestSupplyItem: { label: labels[lowestSupplyIndex], icon: allItems.get(labels[lowestSupplyIndex])?.icon },
            chartData: {
                labels,
                datasets: [
                    {
                        label: 'Supply (Available Stock)',
                        data: supplyData,
                        borderColor: '#38bdf8', // cyan-400
                        gradientFrom: 'rgba(56, 189, 248, 0.4)',
                        gradientTo: 'rgba(56, 189, 248, 0)',
                    },
                    {
                        label: 'Demand (Booked Items)',
                        data: demandData,
                        borderColor: '#f472b6', // pink-400
                        gradientFrom: 'rgba(244, 114, 182, 0.4)',
                        gradientTo: 'rgba(244, 114, 182, 0)',
                    },
                ],
            }
        };
    }, [shops]);
    
    const distributionChartData = useMemo(() => {
        const labels = shops.map(s => s.name.replace('PDS Center #', ''));
        const data = shops.map(s =>
            s.bookings.reduce((sum, b) =>
                sum + b.items.reduce((isum, i) => isum + i.quantity, 0),
            0)
        );
        return {
            labels,
            datasets: [{
                label: 'Distributed',
                data: data,
            }]
        };
    }, [shops]);
    
    const netStatus = reportData.totalSupply - reportData.totalDemand;
    const TrendIcon = netStatus >= 0 ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-fadeIn">
            <Card>
                <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-6 flex items-center">
                    <ChartBarIcon className="w-7 h-7 mr-3" />
                    Demand vs Supply Analysis
                </h2>
                <DemandSupplyWaveChart data={reportData.chartData} />

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 text-center">
                    <div className="bg-white/5 p-4 rounded-lg">
                        <p className="text-sm text-gray-400">Total Supply</p>
                        <p className="text-xl font-bold text-cyan-400">{reportData.totalSupply.toLocaleString()} units</p>
                    </div>
                     <div className="bg-white/5 p-4 rounded-lg">
                        <p className="text-sm text-gray-400">Total Demand</p>
                        <p className="text-xl font-bold text-pink-400">{reportData.totalDemand.toLocaleString()} units</p>
                    </div>
                     <div className="bg-white/5 p-4 rounded-lg">
                        <p className="text-sm text-gray-400">Net Status</p>
                        <p className={`flex items-center justify-center text-xl font-bold ${netStatus >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                             <TrendIcon className="w-5 h-5 mr-1" />
                            {netStatus.toLocaleString()} units
                        </p>
                    </div>
                     <div className="bg-white/5 p-4 rounded-lg">
                        <p className="text-sm text-gray-400">Highest Demand</p>
                        <p className="text-xl font-bold text-white">{reportData.highestDemandItem.icon} {reportData.highestDemandItem.label}</p>
                    </div>
                </div>
            </Card>
            <Card>
                <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-6 flex items-center">
                    <WarehouseIcon className="w-7 h-7 mr-3" />
                    Ration Distribution by Shop
                </h2>
                <Chart
                    type="bar"
                    data={{
                        labels: distributionChartData.labels,
                        values: distributionChartData.datasets[0].data,
                    }}
                />
            </Card>
        </div>
    );
};

export default Reports;