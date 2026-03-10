import React, { useState, useMemo, useEffect } from 'react';

interface Dataset {
    label: string;
    data: number[];
    backgroundColor: string | string[];
    borderColor?: string;
    type?: 'bar' | 'line';
    peakBackgroundColor?: string;
}

interface ChartProps {
    data: {
        labels: string[];
        values: number[];
    };
    type: 'bar' | 'groupedBar' | 'line' | 'pie' | 'combo';
    datasets?: Dataset[];
    peakDayIndex?: number;
}


const Chart: React.FC<ChartProps> = ({ data, type, datasets, peakDayIndex }) => {
    // Correct data source: prioritize `datasets` if available, otherwise fall back to `data.values`.
    const chartValues = datasets?.[0]?.data ?? data.values;
    const maxValue = type === 'bar' || type === 'line' || type === 'groupedBar'
        ? Math.max(...(datasets ? datasets.flatMap(d => d.data) : chartValues), 1)
        : 1;

    // --- RENDER PIE CHART ---
    if (type === 'pie') {
        const total = data.values.reduce((sum, value) => sum + value, 0);
        if (total === 0) return <div className="flex items-center justify-center h-full text-gray-400">No data for pie chart.</div>;
        
        let cumulativePercent = 0;
        const gradients = data.values.map((value, i) => {
            const percent = (value / total) * 100;
            const color = datasets?.[0]?.backgroundColor[i] || '#000';
            const start = cumulativePercent;
            cumulativePercent += percent;
            return `${color} ${start}% ${cumulativePercent}%`;
        });

        return (
            <div className="flex flex-col items-center justify-center h-full">
                <div 
                    className="w-40 h-40 rounded-full" 
                    style={{ background: `conic-gradient(${gradients.join(', ')})` }}
                    role="img"
                    aria-label="Pie chart of stock distribution"
                ></div>
                <div className="mt-4 w-full text-xs space-y-1">
                    {data.labels.map((label, i) => (
                         <div key={label} className="flex items-center justify-between">
                            <div className="flex items-center">
                                <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: datasets?.[0]?.backgroundColor[i] }}></span>
                                <span>{label}</span>
                            </div>
                            <span>{((data.values[i] / total) * 100).toFixed(1)}%</span>
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    // --- RENDER LINE CHART ---
    if (type === 'line' && datasets) {
        const width = 300, height = 200;
        const points = datasets[0].data.map((val, i) => {
            const x = (i / (datasets[0].data.length - 1)) * width;
            const y = height - (val / maxValue) * height;
            return `${x},${y}`;
        }).join(' ');

        return (
            <div className="w-full h-full p-4 bg-white/5 rounded-lg relative">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                    <polyline
                        fill="none"
                        stroke={datasets[0].borderColor || "#38bdf8"}
                        strokeWidth="2"
                        points={points}
                        className="transition-all duration-500"
                    />
                </svg>
                 <div className="absolute bottom-0 left-0 w-full flex justify-between text-xs text-gray-500 px-4">
                    {data.labels.map(l => <span key={l}>{l}</span>)}
                </div>
            </div>
        )
    }

    // --- RENDER GROUPED BAR CHART ---
    if (type === 'groupedBar' && datasets) {
         return (
            <div className="w-full h-64 flex justify-around items-end gap-4 p-4 bg-white/5 rounded-lg">
                {data.labels.map((label, i) => (
                    <div key={label} className="h-full flex flex-col justify-end items-center flex-1">
                        <div className="flex items-end h-full gap-1">
                             {datasets.map((dataset, j) => (
                                <div
                                    key={j}
                                    className="w-full transition-all duration-500"
                                    style={{
                                        height: `${(dataset.data[i] / maxValue) * 100}%`,
                                        backgroundColor: dataset.backgroundColor as string
                                    }}
                                    title={`${dataset.label}: ${dataset.data[i]}`}
                                ></div>
                            ))}
                        </div>
                        <span className="text-xs text-gray-400 mt-2">{label}</span>
                    </div>
                ))}
            </div>
        );
    }
    
    // --- RENDER COMBO (BAR + LINE) CHART ---
    if (type === 'combo' && datasets && datasets.length >= 2) {
        const barDataset = datasets.find(d => d.type === 'bar');
        const lineDataset = datasets.find(d => d.type === 'line');

        if (!barDataset || !lineDataset) {
            return <div className="text-gray-400 p-4">Combo chart requires one 'bar' and one 'line' dataset.</div>;
        }

        const allData = [...barDataset.data, ...lineDataset.data];
        const roundedMaxValue = Math.ceil(Math.max(...allData, 1) / 100) * 100;
        const width = 500, height = 200;
        const padding = { top: 10, right: 10, bottom: 20, left: 35 };
        const chartWidth = width - padding.left - padding.right;
        const chartHeight = height - padding.top - padding.bottom;
        const numLabels = data.labels.length;
        const barWidth = chartWidth / numLabels * 0.5;

        const linePoints = lineDataset.data.map((val, i) => ({
            x: padding.left + (i * chartWidth / numLabels) + (chartWidth / numLabels * 0.5),
            y: padding.top + chartHeight - (val / roundedMaxValue) * chartHeight
        }));
        const linePath = linePoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
        const areaPath = `M ${linePoints[0].x} ${height - padding.bottom} ` + linePoints.map(p => `L ${p.x} ${p.y}`).join(' ') + ` L ${linePoints[linePoints.length - 1].x} ${height - padding.bottom} Z`;

        return (
            <div className="w-full h-[300px] relative">
                <div className="flex justify-center gap-4 text-xs mb-2">
                    {datasets.map(d => (
                        <div key={d.label} className="flex items-center">
                            <span className="w-3 h-3 rounded-sm mr-2" style={{ backgroundColor: d.type === 'bar' ? d.backgroundColor as string : d.borderColor }}></span>
                            <span>{d.label}</span>
                        </div>
                    ))}
                </div>
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                    {Array.from({ length: 5 }).map((_, i) => {
                        const y = padding.top + (i * chartHeight / 4);
                        const value = roundedMaxValue * (1 - i / 4);
                        return (
                            <g key={i} className="text-gray-600">
                                <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" />
                                <text x={padding.left - 5} y={y + 3} textAnchor="end" className="text-[10px] fill-current">{value}</text>
                            </g>
                        )
                    })}
                    {barDataset.data.map((val, i) => {
                        const barHeight = (val / roundedMaxValue) * chartHeight;
                        const x = padding.left + (i * chartWidth / numLabels) + (chartWidth / numLabels * 0.25);
                        const y = height - padding.bottom - barHeight;
                        const color = i === peakDayIndex ? barDataset.peakBackgroundColor : barDataset.backgroundColor as string;
                        return (
                            <rect key={i} x={x} y={y} width={barWidth} height={barHeight} fill={color} className="transition-all duration-300">
                                <title>{`${data.labels[i]}\n${barDataset.label}: ${val}\n${lineDataset.label}: ${lineDataset.data[i]}`}</title>
                            </rect>
                        )
                    })}
                    <path d={areaPath} fill={lineDataset.backgroundColor as string} fillOpacity="0.4" />
                    <path d={linePath} fill="none" stroke={lineDataset.borderColor} strokeWidth="2" />
                    {data.labels.map((label, i) => {
                        const x = padding.left + (i * chartWidth / numLabels) + (chartWidth / numLabels * 0.5);
                        return <text key={label} x={x} y={height - padding.bottom + 15} textAnchor="middle" className="text-[10px] fill-current text-gray-400">{label}</text>
                    })}
                </svg>
            </div>
        );
    }
    
    // --- RENDER ASTRO RADIAL CHART (New design for 'bar' type) ---
    const [hoveredItem, setHoveredItem] = useState<{ label: string, value: number, color: string } | null>(null);

    const COLORS = ['#06b6d4', '#8b5cf6', '#ec4899', '#f59e0b', '#22c55e', '#ef4444', '#6366f1'];
    const size = 300;
    const center = size / 2;
    const innerRadius = 50;
    const maxRadius = 130;
    const labelRadius = maxRadius + 15;
    const numItems = chartValues.length;
    const angleStep = 360 / numItems;
    const gap = 4; // gap in degrees

    const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
        const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    };

    const describeRadialSegment = (x: number, y: number, startAngle: number, endAngle: number, innerR: number, outerR: number): string => {
        const startInner = polarToCartesian(x, y, innerR, endAngle);
        const endInner = polarToCartesian(x, y, innerR, startAngle);
        const startOuter = polarToCartesian(x, y, outerR, endAngle);
        const endOuter = polarToCartesian(x, y, outerR, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

        return `M ${startInner.x} ${startInner.y} L ${startOuter.x} ${startOuter.y} A ${outerR} ${outerR} 0 ${largeArcFlag} 0 ${endOuter.x} ${endOuter.y} L ${endInner.x} ${endInner.y} A ${innerR} ${innerR} 0 ${largeArcFlag} 1 ${startInner.x} ${startInner.y} Z`;
    };

    const radialChartData = useMemo(() => {
        const maxVal = Math.max(...chartValues, 1);
        return chartValues.map((value, i) => {
            const color = COLORS[i % COLORS.length];
            const startAngle = i * angleStep;
            const endAngle = startAngle + angleStep - gap;
            const outerRadius = innerRadius + (value / maxVal) * (maxRadius - innerRadius);
            const path = describeRadialSegment(center, center, startAngle, endAngle, innerRadius, outerRadius);
            const labelPos = polarToCartesian(center, center, labelRadius, startAngle + (angleStep - gap) / 2);
            return {
                value,
                label: data.labels[i],
                color,
                path,
                labelPos
            };
        });
    }, [chartValues, data.labels]);

    const totalValue = useMemo(() => chartValues.reduce((sum, val) => sum + val, 0), [chartValues]);

    return (
        <div className="relative w-full aspect-square max-w-xs sm:max-w-sm mx-auto flex items-center justify-center">
            <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full">
                <defs>
                    <filter id="chart-glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                <circle cx={center} cy={center} r={innerRadius - 5} fill="none" stroke="rgba(0, 255, 255, 0.1)" strokeWidth="1" />
                <circle cx={center} cy={center} r={maxRadius + 5} fill="none" stroke="rgba(0, 255, 255, 0.1)" strokeWidth="1" />

                <g onMouseLeave={() => setHoveredItem(null)}>
                    {radialChartData.map((item, i) => (
                        <path
                            key={i}
                            d={item.path}
                            fill={item.color}
                            onMouseEnter={() => setHoveredItem({ label: item.label, value: item.value, color: item.color })}
                            className="animate-shard-appear animate-pulse-glow cursor-pointer transition-transform duration-300 ease-out"
                            style={{
// FIX: Cast style object to React.CSSProperties to allow custom properties.
                                '--glow-color': item.color,
                                animationDelay: `${i * 80}ms, ${i * 0.2}s`,
                                transformOrigin: `${center}px ${center}px`,
                                transform: hoveredItem && hoveredItem.label !== item.label ? 'scale(0.95)' : 'scale(1)',
                                filter: hoveredItem && hoveredItem.label === item.label ? 'url(#chart-glow)' : 'none',
                                opacity: hoveredItem && hoveredItem.label !== item.label ? 0.4 : 1,
                            } as React.CSSProperties}
                        />
                    ))}
                </g>
                {radialChartData.map((item, i) => {
                     const angle = i * angleStep + (angleStep - gap) / 2;
                     const anchor = angle > 0 && angle < 180 ? 'start' : 'end';
                    return (
                        <text
                            key={i}
                            x={item.labelPos.x}
                            y={item.labelPos.y}
                            textAnchor={anchor}
                            dominantBaseline="middle"
                            className="text-[10px] fill-current text-gray-400 pointer-events-none transition-colors duration-300"
                            style={{
                                fill: hoveredItem?.label === item.label ? item.color : undefined
                            }}
                        >
                            {item.label}
                        </text>
                    );
                })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-center pointer-events-none">
                <div className="transition-all duration-300 ease-out">
                    {hoveredItem ? (
                        <div className="animate-fadeIn">
                            <div className="text-4xl font-bold" style={{ color: hoveredItem.color, textShadow: `0 0 10px ${hoveredItem.color}` }}>
                                {hoveredItem.value.toLocaleString()}
                            </div>
                            <div className="text-sm font-semibold text-gray-200">{hoveredItem.label}</div>
                            <div className="text-xs text-gray-400">kg distributed</div>
                        </div>
                    ) : (
                        <div>
                            <div className="text-4xl font-bold text-cyan-300 drop-shadow-lg">
                                {totalValue.toLocaleString()}
                            </div>
                            <div className="text-sm text-gray-300">Total Distributed</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Chart;