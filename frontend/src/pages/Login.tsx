import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Navigate } from 'react-router-dom';
import api from '../api/axios';
import { Box, LogIn, Lock, Mail, Shield, Users, Wallet, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/Button';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login, user } = useAuth();
  const toast = useToast();

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) {
      toast.error('Role Required', 'Please select a role before signing in.');
      return;
    }
    if (!email) {
      toast.error('Email Required', 'Please enter your email/username.');
      return;
    }
    if (!password) {
      toast.error('Password Required', 'Please enter your password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password, role: selectedRole });
      login(res.data.user, res.data.token);
      toast.success('Welcome back!', 'Successfully authenticated.');
    } catch (error: any) {
      toast.error('Login Failed', error.response?.data?.error || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans relative overflow-hidden">
      
      {/* Decorative Lights */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-xl relative z-10">
        <div className="flex justify-center">
          <div className="p-3 bg-indigo-600 rounded-2xl shadow-glow-primary">
            <Box className="w-10 h-10 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white tracking-tight">
          OPERATIONS<span className="text-indigo-400">HUB</span>
        </h2>
        <p className="mt-2 text-center text-xs tracking-widest uppercase text-slate-400 font-bold">
          Logistics Command Center
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl relative z-10">
        <div className="glass-panel p-8 sm:rounded-3xl border-t border-white/20">
          <form className="space-y-6" onSubmit={handleSubmit}>
            
            {/* Role Selection */}
            <div>
              <label className="block text-xs font-bold tracking-wider uppercase text-slate-400 mb-4 text-center">
                Select Your Role
              </label>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { id: 'ADMIN', label: 'Admin', icon: Shield, color: 'text-rose-400', border: 'border-rose-500/50', glow: 'shadow-[0_0_15px_rgba(244,63,94,0.3)]' },
                  { id: 'SALES', label: 'Sales', icon: Users, color: 'text-cyan-400', border: 'border-cyan-500/50', glow: 'shadow-[0_0_15px_rgba(6,182,212,0.3)]' },
                  { id: 'WAREHOUSE', label: 'Warehouse', icon: Box, color: 'text-emerald-400', border: 'border-emerald-500/50', glow: 'shadow-[0_0_15px_rgba(16,185,129,0.3)]' },
                  { id: 'ACCOUNTS', label: 'Accounts', icon: Wallet, color: 'text-amber-400', border: 'border-amber-500/50', glow: 'shadow-[0_0_15px_rgba(245,158,11,0.3)]' }
                ].map((role) => {
                  const Icon = role.icon;
                  const isSelected = selectedRole === role.id;
                  return (
                    <div 
                      key={role.id}
                      onClick={() => setSelectedRole(role.id)}
                      className={`relative cursor-pointer flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-300 ${isSelected ? `bg-slate-800/80 ${role.border} ${role.glow} transform -translate-y-1` : 'bg-slate-900/40 border-white/10 hover:border-white/30 hover:bg-slate-800/50'}`}
                    >
                      {isSelected && (
                        <CheckCircle2 className={`absolute top-2 right-2 w-4 h-4 ${role.color}`} />
                      )}
                      <Icon className={`w-8 h-8 mb-3 ${isSelected ? role.color : 'text-slate-500'}`} />
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                        {role.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wider uppercase text-slate-400 mb-2">
                Email / Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500" />
                </div>
                <input 
                  type="email" 
                  required 
                  className="appearance-none block w-full pl-10 pr-3 py-3 border border-white/10 rounded-xl bg-slate-900/60 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all sm:text-sm"
                  placeholder="admin@minierp.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold tracking-wider uppercase text-slate-400 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500" />
                </div>
                <input 
                  type="password" 
                  required 
                  className="appearance-none block w-full pl-10 pr-3 py-3 border border-white/10 rounded-xl bg-slate-900/60 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all sm:text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-4">
              <Button 
                type="submit" 
                className="w-full h-12 text-sm uppercase tracking-wider font-bold shadow-glow-primary border-t border-indigo-400/30"
                isLoading={isLoading}
                leftIcon={!isLoading ? <LogIn className="w-5 h-5" /> : undefined}
              >
                Sign In
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-xs font-medium text-slate-500 bg-black/30 p-3 rounded-lg border border-white/5">
              Authorized Personnel Only<br />
              <span className="text-indigo-400 mt-1 block">admin@minierp.com / password</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
