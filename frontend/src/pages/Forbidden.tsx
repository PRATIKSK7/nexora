import React, { useEffect } from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';

const Forbidden: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Access Denied | Operations Hub';
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-[70vh] text-center px-4 animate-fade-in relative z-10">
      <div className="p-6 bg-rose-500/10 rounded-full border border-rose-500/20 mb-6 text-rose-500 shadow-glow-rose">
        <ShieldAlert size={64} strokeWidth={1.5} />
      </div>
      
      <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
        403 - Access Denied
      </h1>
      
      <p className="text-lg text-slate-400 max-w-md mx-auto mb-8">
        You do not have the required role or permissions to view this module. If you believe this is an error, please contact your administrator.
      </p>
      
      <Button 
        onClick={() => navigate('/')} 
        variant="primary" 
        leftIcon={<ArrowLeft size={18} />}
        className="px-6 py-3 shadow-glow-primary"
      >
        Return to Dashboard
      </Button>
    </div>
  );
};

export default Forbidden;
