
import React, { useRef, useEffect, useState } from 'react';
import Button from './common/Button';

interface FaceRegistrationProps {
  onSuccess: () => void;
  onCancel: () => void;
  rationCardId: string;
  memberName: string;
}

const FaceRegistration: React.FC<FaceRegistrationProps> = ({ onSuccess, onCancel, rationCardId, memberName }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'initializing' | 'scanning' | 'success' | 'failed'>('initializing');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setStatus('scanning');
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setStatus('failed');
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (status === 'scanning') {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setStatus('success');
            setTimeout(onSuccess, 1500);
            return 100;
          }
          return prev + 2;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [status, onSuccess]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-gray-900 border border-blue-500/30 rounded-2xl p-8 max-w-md w-full relative overflow-hidden">
        {/* Scanning Line */}
        {status === 'scanning' && (
          <div className="absolute top-0 left-0 w-full h-1 bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.8)] animate-scanner-line z-10" />
        )}

        <h2 className="text-2xl font-bold text-center text-white mb-2">Face ID Registration</h2>
        <p className="text-gray-400 text-center text-sm mb-6">Registering face for {rationCardId}</p>

        <div className="relative aspect-square rounded-full overflow-hidden border-4 border-blue-500/20 mb-8 bg-black">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-full h-full object-cover scale-x-[-1]"
          />
          
          {/* Circular Overlay */}
          <div className="absolute inset-0 border-[40px] border-gray-900/60 pointer-events-none" />
          
          {status === 'scanning' && (
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-full h-full border-2 border-blue-400/50 rounded-full animate-pulse" />
            </div>
          )}

          {status === 'success' && (
            <div className="absolute inset-0 flex items-center justify-center bg-green-500/20 backdrop-blur-[2px]">
              <div className="bg-green-500 text-white rounded-full p-4 animate-bounce">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {status === 'scanning' && (
            <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-blue-500 h-full transition-all duration-300 ease-out" 
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <p className="text-center text-sm font-medium">
            {status === 'initializing' && <span className="text-gray-400">Initializing camera...</span>}
            {status === 'scanning' && <span className="text-blue-400 animate-pulse">Capturing facial features... {progress}%</span>}
            {status === 'success' && <span className="text-green-400">Registration Successful!</span>}
            {status === 'failed' && <span className="text-red-400">Camera access failed. Please check permissions.</span>}
          </p>

          <div className="flex gap-3">
            <Button 
              variant="secondary" 
              onClick={onCancel} 
              className="flex-1"
              disabled={status === 'success'}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaceRegistration;
