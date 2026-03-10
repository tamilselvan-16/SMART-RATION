import React, { useState } from 'react';
import { User } from '../../types';
import Card from '../common/Card';
import Button from '../common/Button';
import Input from '../common/Input';
import { UserIcon, BellIcon, PencilIcon, ChatBubbleLeftRightIcon, DocumentPlusIcon, ClockIcon } from '../icons/Icons';
import FaceRegistration from '../FaceRegistration';

interface ProfileSettingsProps {
    user: User;
    onUpdateUser: (user: User) => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ user, onUpdateUser }) => {
    const [name, setName] = useState(user.name);
    const [address, setAddress] = useState(user.address);
    const [feedback, setFeedback] = useState('');
    const [showFaceRegistration, setShowFaceRegistration] = useState(false);
    const [activeMemberId, setActiveMemberId] = useState<number | null>(null);

    const showMessage = (message: string) => {
        alert(message + " (This is a demo)");
    }

    const handleFaceRegistrationSuccess = () => {
        if (activeMemberId !== null) {
            const updatedFaces = user.registeredFaces?.map(f => 
                f.id === activeMemberId ? { ...f, isSet: true } : f
            ) || [];
            onUpdateUser({ ...user, registeredFaces: updatedFaces });
        }
        setShowFaceRegistration(false);
        setActiveMemberId(null);
    }

    const startRegistration = (id: number) => {
        setActiveMemberId(id);
        setShowFaceRegistration(true);
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
            {showFaceRegistration && activeMemberId !== null && (
                <FaceRegistration 
                    rationCardId={user.rationCardId}
                    memberName={user.registeredFaces?.find(f => f.id === activeMemberId)?.name || 'Member'}
                    onSuccess={handleFaceRegistrationSuccess}
                    onCancel={() => { setShowFaceRegistration(false); setActiveMemberId(null); }}
                />
            )}
            <div className="space-y-6">
                <Card>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
                        <PencilIcon className="w-5 h-5 mr-2" /> Edit Profile
                    </h3>
                    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onUpdateUser({ ...user, name, address }); }}>
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">Name</label>
                            <Input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} />
                        </div>
                        <div>
                            <label htmlFor="address" className="block text-sm font-medium text-gray-300 mb-1">Address</label>
                            <Input id="address" type="text" value={address} onChange={(e) => setAddress(e.target.value)} />
                        </div>
                        <div>
                            <label htmlFor="cardId" className="block text-sm font-medium text-gray-300 mb-1">Ration Card ID</label>
                            <Input id="cardId" type="text" value={user.rationCardId} readOnly disabled />
                        </div>
                        <Button type="submit" size="sm">Save Changes</Button>
                    </form>
                </Card>
                <Card>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
                        <UserIcon className="w-5 h-5 mr-2 text-blue-400" /> Family Face ID Identification
                    </h3>
                    <div className="space-y-4">
                        <p className="text-xs text-gray-400">
                            Register up to 3 family members for biometric verification. Any registered member can verify identity during token booking.
                        </p>
                        
                        <div className="grid grid-cols-1 gap-3">
                            {user.registeredFaces?.map((member) => (
                                <div key={member.id} className="p-3 bg-gray-900/50 rounded-xl border border-white/5 flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${member.isSet ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
                                            <UserIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-200">{member.name}</p>
                                            <p className={`text-[10px] ${member.isSet ? 'text-green-400' : 'text-yellow-400'}`}>
                                                {member.isSet ? '✅ Registered' : '⚠️ Not Set'}
                                            </p>
                                        </div>
                                    </div>
                                    <Button 
                                        size="sm" 
                                        variant={member.isSet ? 'secondary' : 'primary'}
                                        onClick={() => startRegistration(member.id)}
                                    >
                                        {member.isSet ? 'Update' : 'Register'}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
                <Card>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
                        <ChatBubbleLeftRightIcon className="w-5 h-5 mr-2" /> Complaint / Feedback
                    </h3>
                    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); showMessage('Feedback submitted. Thank you!'); setFeedback(''); }}>
                         <textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Type your feedback for the supervisor here..."
                            rows={4}
                            className="w-full bg-gray-900/50 border border-white/20 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
                        />
                        <Button type="submit" size="sm">Submit Feedback</Button>
                    </form>
                </Card>
            </div>
            <div className="space-y-6">
                <Card>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
                        <DocumentPlusIcon className="w-5 h-5 mr-2" /> Card Management
                    </h3>
                    <div className="space-y-3">
                        <Button className="w-full" onClick={() => showMessage('Redirecting to new card application page...')}>Apply for New Ration Card</Button>
                        <Button className="w-full" onClick={() => showMessage('Opening details update form...')}>Request to Update Details</Button>
                    </div>
                     <div className="mt-6">
                        <h4 className="text-md font-semibold text-gray-300 mb-2 flex items-center"><ClockIcon className="w-5 h-5 mr-2" /> Track Request Status</h4>
                        <div className="text-sm bg-gray-900/50 p-3 rounded-lg text-gray-400">
                           No active requests. Your card is up to date.
                        </div>
                     </div>
                </Card>
                <Card>
                    <h3 className="text-lg font-semibold text-gray-200 mb-4 flex items-center">
                        <BellIcon className="w-5 h-5 mr-2" /> Notifications
                    </h3>
                    <ul className="space-y-3">
                        <li className="text-sm p-2 bg-blue-500/10 rounded-lg">New stock of fortified rice has arrived.</li>
                        <li className="text-sm p-2 bg-white/5 rounded-lg">Your next distribution cycle starts on {new Date(user.nextDistributionDate).toLocaleDateString()}.</li>
                         <li className="text-sm p-2 bg-white/5 rounded-lg">System maintenance scheduled for Sunday at 2 AM.</li>
                    </ul>
                </Card>
            </div>
        </div>
    );
};

export default ProfileSettings;
