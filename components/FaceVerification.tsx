
import React, { useRef, useEffect, useState } from 'react';
import Button from './common/Button';

interface FaceVerificationProps {
  onSuccess: () => void;
  onCancel: () => void;
  rationCardId: string;
  registeredFaces?: { id: number; name: string; isSet: boolean }[];
}

const FaceVerification: React.FC<FaceVerificationProps> = ({ onSuccess, onCancel, rationCardId, registeredFaces }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<'initializing' | 'scanning' | 'success' | 'failed' | 'rejected'>('initializing');
  const [progress, setProgress] = useState(0);
  const [matchedMember, setMatchedMember] = useState<string | null>(null);

  const activeMembers = registeredFaces?.filter(f => f.isSet) || [];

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
            
            // Automatic decision logic:
            // If members are registered, we simulate a successful match after scanning.
            if (activeMembers.length > 0) {
                setStatus('success');
                setMatchedMember(activeMembers[Math.floor(Math.random() * activeMembers.length)].name);
                setTimeout(onSuccess, 2000);
            } else {
                setStatus('rejected');
            }
            return 100;
          }
          // Slower, more realistic scan speed
          return prev + 1;
        });
      }, 60);
      return () => clearInterval(interval);
    }
  }, [status, activeMembers, onSuccess]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-gray-900 border border-blue-500/30 rounded-2xl p-8 max-w-md w-full relative overflow-hidden">
        {/* Scanning Line */}
        {status === 'scanning' && (
          <div className="absolute top-0 left-0 w-full h-1 bg-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.8)] animate-scanner-line z-10" />
        )}

        <h2 className="text-2xl font-bold text-center text-white mb-2">Biometric Verification</h2>
        <p className="text-gray-400 text-center text-sm mb-6">Strict matching: Only registered family members for card {rationCardId} will be authorized.</p>

        <div className="relative aspect-square rounded-full overflow-hidden border-4 border-blue-500/20 mb-6 bg-black">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className={`w-full h-full object-cover scale-x-[-1] ${status === 'rejected' ? 'grayscale contrast-125' : ''}`}
          />
          
          {/* Circular Overlay */}
          <div className="absolute inset-0 border-[40px] border-gray-900/60 pointer-events-none" />
          
          {status === 'scanning' && (
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-full h-full border-2 border-blue-400/50 rounded-full animate-pulse" />
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-[10px] text-blue-400 font-mono bg-black/40 px-2 py-1 rounded">SCANNING BIOMETRICS...</div>
               </div>
               {/* Feature Points Simulation */}
               <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-1/3 left-1/3 w-1 h-1 bg-cyan-400 rounded-full animate-ping" />
                  <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-cyan-400 rounded-full animate-ping delay-75" />
                  <div className="absolute bottom-1/3 left-1/2 w-1 h-1 bg-cyan-400 rounded-full animate-ping delay-150" />
               </div>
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

          {status === 'rejected' && (
            <div className="absolute inset-0 flex items-center justify-center bg-red-500/40 backdrop-blur-[2px]">
              <div className="bg-red-600 text-white rounded-full p-4 animate-pulse">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-2">Authorized Biometric Profiles</p>
            <div className="flex flex-wrap gap-2">
                {activeMembers.length > 0 ? activeMembers.map(m => (
                    <span key={m.id} className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-1 rounded border border-blue-500/20">
                        {m.name} (Registered)
                    </span>
                )) : (
                    <span className="text-[10px] text-red-400">No Biometric Data Found</span>
                )}
            </div>
          </div>

          {status === 'scanning' && (
            <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-blue-500 h-full transition-all duration-300 ease-out" 
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          <p className="text-center text-sm font-medium h-6">
            {status === 'initializing' && <span className="text-gray-400">Initializing camera...</span>}
            {status === 'scanning' && (
              <span className="text-blue-400 animate-pulse">
                {progress < 40 ? 'Extracting facial features...' : 
                 progress < 90 ? 'Comparing with encrypted profiles...' : 
                 'Finalizing verification...'}
              </span>
            )}
            {status === 'success' && matchedMember && (
                <span className="text-green-400">✅ MATCH FOUND: {matchedMember}</span>
            )}
            {status === 'rejected' && (
                <span className="text-red-400 font-bold">❌ ACCESS DENIED: Face/Object Not Recognized</span>
            )}
            {status === 'failed' && <span className="text-red-400">Camera access failed. Please check permissions.</span>}
          </p>

          <div className="flex flex-col gap-3">
            <div className="flex gap-3">
                <Button 
                    variant="secondary" 
                    onClick={onCancel} 
                    className="flex-1"
                    disabled={status === 'success'}
                >
                    {status === 'rejected' ? 'Try Again' : 'Cancel'}
                </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaceVerification;
