import React from 'react';
import Card from '../../common/Card';

interface KPIProps {
    title: string;
    value: string | number;
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
    color: 'blue' | 'purple' | 'teal';
}

const colorClasses = {
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
    teal: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/30' },
};

const KPI: React.FC<KPIProps> = ({ title, value, icon: Icon, color }) => {
    const colors = colorClasses[color];

    return (
        <Card className={`border ${colors.border}`}>
            <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-full ${colors.bg}`}>
                    <Icon className={`w-6 h-6 ${colors.text}`} />
                </div>
                <div>
                    <p className="text-sm text-gray-400">{title}</p>
                    <p className="text-2xl font-bold text-white">{value}</p>
                </div>
            </div>
        </Card>
    );
};

export default KPI;
