import React from 'react';
import { Shop } from '../../types';
import Card from '../common/Card';
import { ShieldExclamationIcon } from '../icons/Icons';

interface FraudDetectionProps {
    shops: Shop[];
}

const mockFraudData = [
    { id: 1, cardId: 'TN-01-0023456789', issue: 'Unusual high quantity of Kerosene Oil booked.', risk: 'Medium', timestamp: '2024-07-28 10:05 AM' },
    { id: 2, cardId: 'TN-15-5566778899', issue: 'Card used at two different locations within 10 minutes.', risk: 'High', timestamp: '2024-07-28 09:30 AM' },
    { id: 3, cardId: 'TN-05-0098765432', issue: 'Attempted booking after monthly quota exhausted.', risk: 'Low', timestamp: '2024-07-27 03:15 PM' },
];

const FraudDetection: React.FC<FraudDetectionProps> = ({ shops }) => {

    const getRiskColor = (risk: string) => {
        if (risk === 'High') return 'text-red-400';
        if (risk === 'Medium') return 'text-yellow-400';
        return 'text-green-400';
    }

    return (
        <Card className="animate-fadeIn">
            <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-6 flex items-center">
                <ShieldExclamationIcon className="w-7 h-7 mr-3" />
                Fraud Detection System
            </h2>
            <div className="space-y-4">
                {mockFraudData.map(item => (
                    <div key={item.id} className="bg-white/5 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start">
                        <div>
                            <p className="font-bold text-gray-200">{item.cardId}</p>
                            <p className="text-sm text-gray-300">{item.issue}</p>
                            <p className="text-xs text-gray-500">{item.timestamp}</p>
                        </div>
                        <div className={`mt-2 sm:mt-0 px-3 py-1 rounded-full text-xs font-semibold bg-black/30 ${getRiskColor(item.risk)}`}>
                            {item.risk} Risk
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default FraudDetection;
