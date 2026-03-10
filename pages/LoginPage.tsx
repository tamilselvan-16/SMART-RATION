import React, { useState } from 'react';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import { LoginIcon } from '../components/icons/Icons';
import type { ViewMode } from '../types';

interface LoginPageProps {
  onLogin: (role: ViewMode) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.toLowerCase() === 'admin' && password === 'admin') {
      onLogin('admin');
    } else if (username && password) {
      onLogin('user');
    } else {
      setError('Please enter a username and password.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <Card className="max-w-md w-full">
        <h2 className="text-3xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 mb-2">
          Welcome Back
        </h2>
        <p className="text-center text-gray-400 mb-8">
          Sign in to access the Ration Booking System.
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
            Hint: Use `admin` / `admin` for admin access. Any other credentials for user view.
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

export default LoginPage;