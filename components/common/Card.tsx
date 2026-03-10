
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`bg-black/30 backdrop-blur-sm border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl animate-fadeIn ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
