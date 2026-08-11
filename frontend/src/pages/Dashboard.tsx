import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, Package, FileText, AlertTriangle, Clock, CheckCircle, Box, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Card } from '../components/ui/Card';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { formatCurrency } from '../utils/currency';

interface DashboardStats {
  totalCustomers: number;
  totalProducts: number;
  totalStockValue: number;
  lowStockItems: number;
  criticalStockItems: number;
  healthyStockItems: number;
  pendingChallans: number;
  confirmedChallans: number;
  cancelledChallans: number;
  recentActivity: any[];
  lowStockList: any[];
  followUps: any[];
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Operations Overview | Operations Hub';
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [custRes, prodRes, chalRes] = await Promise.all([
        api.get('/customers?limit=100').catch(() => ({ data: { data: [] } })),
        api.get('/products?limit=1000').catch(() => ({ data: { data: [] } })),
        api.get('/challans?limit=100').catch(() => ({ data: { data: [] } }))
      ]);

      const customers = custRes.data.data || [];
      const products = prodRes.data.data || [];
      const challans = chalRes.data.data || [];

      // Aggregations
      const totalStockValue = products.reduce((sum: number, p: any) => sum + (p.currentStock * p.unitPrice), 0);
      const lowStockList = products.filter((p: any) => p.currentStock <= p.minStockAlert);
      
      const criticalStockItems = products.filter((p: any) => p.currentStock === 0).length;
      const lowStockItems = lowStockList.length - criticalStockItems;
      const healthyStockItems = products.length - lowStockList.length;

      const pendingChallans = challans.filter((c: any) => c.status === 'DRAFT').length;
      const confirmedChallans = challans.filter((c: any) => c.status === 'CONFIRMED').length;
      const cancelledChallans = challans.filter((c: any) => c.status === 'CANCELLED').length;

      // Activity Feed
      const activity = [
        ...customers.map((c: any) => ({ type: 'CUSTOMER', title: `Customer ${c.name} created`, date: new Date(c.createdAt), color: 'text-indigo-400', bg: 'bg-indigo-500/10' })),
        ...products.map((p: any) => ({ type: 'PRODUCT', title: `Product added: ${p.name}`, date: new Date(p.createdAt), color: 'text-cyan-400', bg: 'bg-cyan-500/10' })),
        ...challans.map((c: any) => ({ 
          type: 'CHALLAN', 
          title: `Challan ${c.challanNumber} ${c.status.toLowerCase()}`, 
          date: new Date(c.updatedAt),
          color: c.status === 'CONFIRMED' ? 'text-emerald-400' : c.status === 'CANCELLED' ? 'text-rose-400' : 'text-amber-400',
          bg: c.status === 'CONFIRMED' ? 'bg-emerald-500/10' : c.status === 'CANCELLED' ? 'bg-rose-500/10' : 'bg-amber-500/10',
        }))
      ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5);

      // Follow-ups
      const followUps = customers
        .filter((c: any) => c.followUpDate)
        .map((c: any) => ({
          name: c.name,
          date: new Date(c.followUpDate),
          type: c.customerType,
          notes: c.notes || 'Routine follow-up'
        }))
        .sort((a: any, b: any) => a.date.getTime() - b.date.getTime())
        .slice(0, 4);

      setStats({
        totalCustomers: customers.length,
        totalProducts: products.length,
        totalStockValue,
        lowStockItems,
        criticalStockItems,
        healthyStockItems,
        pendingChallans,
        confirmedChallans,
        cancelledChallans,
        recentActivity: activity,
        lowStockList: lowStockList.slice(0, 4),
        followUps
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <LoadingSkeleton rows={2} />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center relative z-10 text-center animate-fade-in">
        <div className="p-4 bg-rose-500/10 rounded-full border border-rose-500/20 mb-4 text-rose-500 shadow-glow-rose">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Failed to Load Dashboard</h2>
        <p className="text-sm text-slate-400">There was an issue retrieving operations data from the server.</p>
      </div>
    );
  }

  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';
  const totalChallans = (stats?.pendingChallans || 0) + (stats?.confirmedChallans || 0) + (stats?.cancelledChallans || 0);

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">{greeting}, {(user?.name || 'User').split(' ')[0]}! <span className="wave">👋</span></h2>
        <p className="text-slate-400">Here's what's happening with your operations today.</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        <Card className="!p-5 border-white/5 hover:border-indigo-500/50 group cursor-default">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
              <Users size={20} />
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase mb-1">Total Customers</p>
            <h3 className="text-2xl font-bold text-white group-hover:text-glow-primary transition-all">{stats?.totalCustomers}</h3>
          </div>
        </Card>

        <Card className="!p-5 border-white/5 hover:border-cyan-500/50 group cursor-default">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
              <Box size={20} />
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase mb-1">Inventory Value</p>
            <h3 className="text-2xl font-bold text-white group-hover:text-shadow-[0_0_15px_rgba(6,182,212,0.6)] transition-all">
              {stats?.totalStockValue != null ? formatCurrency(stats.totalStockValue) : '₹0.00'}
            </h3>
          </div>
        </Card>

        <Card className="!p-5 border-white/5 hover:border-emerald-500/50 group cursor-default">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
              <FileText size={20} />
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase mb-1">Total Challans</p>
            <h3 className="text-2xl font-bold text-white group-hover:text-glow-emerald transition-all">{totalChallans}</h3>
          </div>
        </Card>

        <Card className="!p-5 border-white/5 hover:border-amber-500/50 group cursor-default">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
              <Clock size={20} />
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase mb-1">Pending Challans</p>
            <h3 className="text-2xl font-bold text-white group-hover:text-glow-amber transition-all">{stats?.pendingChallans}</h3>
          </div>
        </Card>

        <Card className="!p-5 border-white/5 hover:border-rose-500/50 group cursor-default relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-xl -mr-10 -mt-10" />
          <div className="flex items-start justify-between mb-3 relative z-10">
            <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase mb-1">Low Stock</p>
            <h3 className="text-2xl font-bold text-rose-400 group-hover:text-glow-rose transition-all">{stats?.lowStockItems}</h3>
          </div>
        </Card>

      </div>
      
      {/* Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Challan Pipeline */}
        <Card className="!p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">Challan Pipeline</h3>
            <p className="text-xs text-slate-400 mb-6">Distribution of sales orders by status</p>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="relative w-32 h-32 flex items-center justify-center">
              {/* Pseudo SVG Donut */}
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="50" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="16" />
                {totalChallans > 0 && (
                  <>
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#10b981" strokeWidth="16" 
                      strokeDasharray={`${((stats?.confirmedChallans || 0) / totalChallans) * 314} 314`} 
                      strokeDashoffset="0" className="drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#f59e0b" strokeWidth="16" 
                      strokeDasharray={`${((stats?.pendingChallans || 0) / totalChallans) * 314} 314`} 
                      strokeDashoffset={`-${((stats?.confirmedChallans || 0) / totalChallans) * 314}`} />
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#f43f5e" strokeWidth="16" 
                      strokeDasharray={`${((stats?.cancelledChallans || 0) / totalChallans) * 314} 314`} 
                      strokeDashoffset={`-${(((stats?.confirmedChallans || 0) + (stats?.pendingChallans || 0)) / totalChallans) * 314}`} />
                  </>
                )}
              </svg>
              <div className="absolute text-center">
                <span className="block text-2xl font-bold text-white">{totalChallans}</span>
                <span className="block text-[10px] text-slate-400 uppercase">Total</span>
              </div>
            </div>
            
            <div className="space-y-4 flex-1 ml-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-glow-emerald"></div>
                  <span className="text-xs text-slate-300">Confirmed</span>
                </div>
                <span className="text-xs font-bold text-white">{stats?.confirmedChallans}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500 shadow-glow-amber"></div>
                  <span className="text-xs text-slate-300">Draft</span>
                </div>
                <span className="text-xs font-bold text-white">{stats?.pendingChallans}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500 shadow-glow-rose"></div>
                  <span className="text-xs text-slate-300">Cancelled</span>
                </div>
                <span className="text-xs font-bold text-white">{stats?.cancelledChallans}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Inventory Health */}
        <Card className="!p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">Inventory Health</h3>
            <p className="text-xs text-slate-400 mb-6">Current stock level status across all SKUs</p>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="50" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="16" />
                {(stats?.totalProducts || 0) > 0 && (
                  <>
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#06b6d4" strokeWidth="16" 
                      strokeDasharray={`${((stats?.healthyStockItems || 0) / (stats?.totalProducts || 1)) * 314} 314`} 
                      strokeDashoffset="0" className="drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" />
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#f59e0b" strokeWidth="16" 
                      strokeDasharray={`${((stats?.lowStockItems || 0) / (stats?.totalProducts || 1)) * 314} 314`} 
                      strokeDashoffset={`-${((stats?.healthyStockItems || 0) / (stats?.totalProducts || 1)) * 314}`} />
                    <circle cx="64" cy="64" r="50" fill="transparent" stroke="#f43f5e" strokeWidth="16" 
                      strokeDasharray={`${((stats?.criticalStockItems || 0) / (stats?.totalProducts || 1)) * 314} 314`} 
                      strokeDashoffset={`-${(((stats?.healthyStockItems || 0) + (stats?.lowStockItems || 0)) / (stats?.totalProducts || 1)) * 314}`} />
                  </>
                )}
              </svg>
              <div className="absolute text-center">
                <span className="block text-xl font-bold text-white">
                  {stats?.totalProducts ? Math.round(((stats?.healthyStockItems || 0) / stats.totalProducts) * 100) : 0}%
                </span>
                <span className="block text-[10px] text-slate-400 uppercase">Healthy</span>
              </div>
            </div>
            
            <div className="space-y-4 flex-1 ml-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"></div>
                  <span className="text-xs text-slate-300">Healthy</span>
                </div>
                <span className="text-xs font-bold text-white">{stats?.healthyStockItems}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500 shadow-glow-amber"></div>
                  <span className="text-xs text-slate-300">Low Stock</span>
                </div>
                <span className="text-xs font-bold text-white">{stats?.lowStockItems}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500 shadow-glow-rose"></div>
                  <span className="text-xs text-slate-300">Critical</span>
                </div>
                <span className="text-xs font-bold text-white">{stats?.criticalStockItems}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="!p-6">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
              <ArrowUpRight className="text-indigo-400" size={16} /> Quick Actions
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3 h-[calc(100%-2rem)]">
            {['ADMIN', 'SALES'].includes(user?.role || '') && (
              <button onClick={() => navigate('/challans/new')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-indigo-500/5 hover:bg-indigo-500/20 border border-indigo-500/10 hover:border-indigo-500/30 transition-all group">
                <FileText size={20} className="text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs text-indigo-200">New Challan</span>
              </button>
            )}
            {['ADMIN', 'SALES', 'ACCOUNTS'].includes(user?.role || '') && (
              <button onClick={() => navigate('/customers')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-cyan-500/5 hover:bg-cyan-500/20 border border-cyan-500/10 hover:border-cyan-500/30 transition-all group">
                <Users size={20} className="text-cyan-400 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs text-cyan-200">Add Customer</span>
              </button>
            )}
            {['ADMIN', 'WAREHOUSE'].includes(user?.role || '') && (
              <button onClick={() => navigate('/products')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-emerald-500/5 hover:bg-emerald-500/20 border border-emerald-500/10 hover:border-emerald-500/30 transition-all group">
                <Package size={20} className="text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs text-emerald-200">Add Product</span>
              </button>
            )}
            {['ADMIN', 'WAREHOUSE'].includes(user?.role || '') && (
              <button onClick={() => navigate('/products')} className="flex flex-col items-center justify-center p-3 rounded-xl bg-amber-500/5 hover:bg-amber-500/20 border border-amber-500/10 hover:border-amber-500/30 transition-all group">
                <ArrowDownRight size={20} className="text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs text-amber-200">Stock Update</span>
              </button>
            )}
          </div>
        </Card>
      </div>
      
      {/* Lower Section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Activity Feed */}
        <Card className="lg:col-span-1 !p-6 flex flex-col h-[400px]">
          <h3 className="text-sm font-bold text-white tracking-wide mb-6">Recent Activity</h3>
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            {stats?.recentActivity.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <Box size={32} className="mb-2 opacity-50" />
                <p className="text-xs">No recent activity.</p>
              </div>
            ) : (
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[11px] before:h-full before:w-[2px] before:bg-white/5">
                {stats?.recentActivity.map((act, idx) => (
                  <div key={idx} className="relative flex items-start gap-4">
                    <div className={`flex items-center justify-center w-6 h-6 rounded-full border-2 border-surface ${act.bg} ${act.color} z-10 shrink-0 mt-0.5`}>
                      {act.type === 'CUSTOMER' && <Users size={10} />}
                      {act.type === 'PRODUCT' && <Package size={10} />}
                      {act.type === 'CHALLAN' && <FileText size={10} />}
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-200 leading-tight mb-1">{act.title}</div>
                      <time className="text-[10px] text-slate-500">{act.date.toLocaleString()}</time>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Low Stock Alerts */}
        <Card className="lg:col-span-1 !p-6 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white tracking-wide">Low Stock Alerts</h3>
            <span className="text-[10px] font-medium text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">{stats?.lowStockList.length} items</span>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-hide space-y-4">
            {stats?.lowStockList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <CheckCircle size={32} className="mb-2 text-emerald-500/50" />
                <p className="text-xs">Inventory levels are healthy.</p>
              </div>
            ) : (
              stats?.lowStockList.map((item, idx) => {
                const percent = Math.max(5, (item.currentStock / item.minStockAlert) * 100);
                const isCritical = item.currentStock === 0;
                return (
                  <div key={idx} className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 bg-slate-800 rounded-lg"><Package size={14} className="text-slate-400" /></div>
                        <div>
                          <p className="text-xs font-semibold text-slate-200 truncate max-w-[120px]">{item.name}</p>
                          <p className="text-[10px] text-slate-500">{item.sku}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-xs font-bold ${isCritical ? 'text-rose-400' : 'text-amber-400'}`}>{item.currentStock} units</p>
                        <p className="text-[10px] text-slate-500">Min: {item.minStockAlert}</p>
                      </div>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-1 mt-3">
                      <div className={`h-1 rounded-full ${isCritical ? 'bg-rose-500 shadow-glow-rose' : 'bg-amber-500 shadow-glow-amber'}`} style={{ width: `${Math.min(100, percent)}%` }}></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        {/* Follow-ups Due */}
        <Card className="lg:col-span-1 !p-6 flex flex-col h-[400px]">
          <h3 className="text-sm font-bold text-white tracking-wide mb-6 flex items-center gap-2">
            <Calendar size={16} className="text-cyan-400" /> Follow-ups Due
          </h3>
          <div className="flex-1 overflow-y-auto scrollbar-hide space-y-3">
            {stats?.followUps.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <Calendar size={32} className="mb-2 opacity-50" />
                <p className="text-xs">No pending follow-ups.</p>
              </div>
            ) : (
              stats?.followUps.map((fu, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/30 transition-colors cursor-default">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-xs font-bold border border-indigo-500/30">
                      {fu.name.substring(0,2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">{fu.name}</p>
                      <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{fu.notes}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-medium text-cyan-400">{fu.date.toLocaleDateString()}</p>
                    <p className="text-[9px] text-slate-500 uppercase">{fu.type}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

      </div>
    </div>
  );
};

export default Dashboard;
