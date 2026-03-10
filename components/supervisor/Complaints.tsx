import React from 'react';
import { Complaint } from '../../types';
import Card from '../common/Card';
import Button from '../common/Button';
import { ChatBubbleLeftRightIcon, CheckCircleIcon } from '../icons/Icons';

interface ComplaintsProps {
    complaints: Complaint[];
    onResolveComplaint: (complaintId: string) => void;
}

const Complaints: React.FC<ComplaintsProps> = ({ complaints, onResolveComplaint }) => {
    
    const pendingComplaints = complaints.filter(c => c.status === 'Pending');
    const resolvedComplaints = complaints.filter(c => c.status === 'Resolved');

    const ComplaintCard: React.FC<{ complaint: Complaint }> = ({ complaint }) => (
        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-bold text-gray-200">{complaint.rationCardId}</p>
                    <p className="text-xs text-gray-500">{new Date(complaint.timestamp).toLocaleString()}</p>
                </div>
                <span className={`px-2 py-0.5 text-xs rounded-full ${complaint.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-green-500/20 text-green-300'}`}>
                    {complaint.status}
                </span>
            </div>
            <p className="text-sm text-gray-300 mt-3">{complaint.message}</p>
            {complaint.status === 'Pending' && (
                <div className="mt-4">
                    <Button size="sm" onClick={() => onResolveComplaint(complaint.id)} className="flex items-center">
                        <CheckCircleIcon className="w-4 h-4 mr-2" />
                        Mark as Resolved
                    </Button>
                </div>
            )}
        </div>
    );

    return (
        <Card className="animate-fadeIn">
            <h2 className="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500 mb-6 flex items-center">
                <ChatBubbleLeftRightIcon className="w-7 h-7 mr-3" />
                User Feedback & Complaints
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4">Pending ({pendingComplaints.length})</h3>
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                        {pendingComplaints.length > 0 
                            ? pendingComplaints.map(c => <ComplaintCard key={c.id} complaint={c} />)
                            : <p className="text-gray-400">No pending complaints.</p>
                        }
                    </div>
                </div>
                 <div>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4">Resolved ({resolvedComplaints.length})</h3>
                    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                         {resolvedComplaints.length > 0 
                            ? resolvedComplaints.map(c => <ComplaintCard key={c.id} complaint={c} />)
                            : <p className="text-gray-400">No resolved complaints yet.</p>
                        }
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default Complaints;