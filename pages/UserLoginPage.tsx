import React, { useState } from 'react';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { LoginIcon, ChevronLeftIcon } from '../components/icons/Icons';

interface UserLoginPageProps {
  onLogin: () => void;
  onBack: () => void;
}

const UserLoginPage: React.FC<UserLoginPageProps> = ({ onLogin, onBack }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      if (username.toLowerCase() === 'admin') {
          setError('Admin login is on the other page. This is for users only.');
          return;
      }
      onLogin();
    } else {
      setError('Please enter your username and password.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] animate-fadeIn">
      <Card className="max-w-md w-full relative">
        <button onClick={onBack} className="absolute top-4 left-4 text-gray-400 hover:text-white transition-colors">
            <ChevronLeftIcon className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 mb-2">
          User Login
        </h2>
        <p className="text-center text-gray-400 mb-8">
          Sign in to book your ration token.
        </p>
        
        {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg mb-4 text-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">Username</label>
            <Input 
              id="username" 
              type="text" 
              placeholder="Enter your username" 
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
              placeholder="Enter your password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              autoComplete="current-password"
            />
          </div>
          <p className="text-xs text-gray-500 text-center pt-2">
            Hint: Any username/password is valid for the user view.
          </p>
          <Button type="submit" className="w-full flex items-center justify-center">
            <LoginIcon className="w-5 h-5 mr-2" />
            Login
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default UserLoginPage;