import React, { useState } from 'react';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { LoginIcon, ChevronLeftIcon, ShieldCheckIcon } from '../components/icons/Icons';

interface AdminLoginPageProps {
  onLogin: () => void;
  onBack: () => void;
}

const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onLogin, onBack }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username === 'admin' && password === 'admin') {
      onLogin();
    } else {
      setError('Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] animate-fadeIn">
      <Card className="max-w-md w-full relative border-purple-800">
         <button onClick={onBack} className="absolute top-4 left-4 text-gray-400 hover:text-white transition-colors">
            <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <div className="flex justify-center mb-4">
            <div className="p-3 bg-purple-500/10 rounded-full">
                <ShieldCheckIcon className="w-8 h-8 text-purple-400"/>
            </div>
        </div>
        <h2 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-2">
          Admin Portal
        </h2>
        <p className="text-center text-gray-400 mb-8">
          Securely sign in to manage the system.
        </p>
        
        {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">Username</label>
            <Input 
              id="username" 
              type="text"
              placeholder="Enter admin username"
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              autoComplete="username"
            />
          </div>
          <div>
            <label htmlFor="password"  className="block text-sm font-medium text-gray-300 mb-2">Password</label>
            <Input 
              id="password" 
              type="password"
              placeholder="Enter admin password"
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              autoComplete="current-password"
            />
          </div>
          <Button 
            type="submit" 
            className="w-full flex items-center justify-center from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 focus:ring-pink-500"
          >
            <LoginIcon className="w-5 h-5 mr-2" />
            Login
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default AdminLoginPage;