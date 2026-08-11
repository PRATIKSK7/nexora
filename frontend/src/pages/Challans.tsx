import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Search, Plus, CheckCircle, FileText, XCircle, ShoppingCart, MoreVertical, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { getApiErrorMessage } from '../utils/error';

interface ChallanItem {
  id: number;
  productId: number;
  productNameSnapshot: string;
  productSkuSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
}

interface Challan {
  id: number;
  challanNumber: string;
  customerId: number;
  totalQuantity: number;
  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  items: ChallanItem[];
  customer?: {
    name: string;
    businessName: string | null;
    address: string | null;
  };
  user?: {
    name: string;
    email: string;
  };
}

// Custom hook to handle clicks outside the action menu
function useOnClickOutside(ref: React.RefObject<any>, handler: (event: MouseEvent | TouchEvent) => void) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target)) {
        return;
      }
      handler(event);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

const Challans: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  
  const [challans, setChallans] = useState<Challan[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Modals state
  const [confirmModalChallan, setConfirmModalChallan] = useState<Challan | null>(null);
  const [cancelModalChallan, setCancelModalChallan] = useState<Challan | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useOnClickOutside(dropdownRef, () => setOpenDropdownId(null));

  useEffect(() => {
    document.title = 'Sales Challans | Operations Hub';
    fetchChallans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, page]);

  const fetchChallans = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/challans?search=${search}&status=${statusFilter}&page=${page}&limit=10`);
      setChallans(res.data.data);
      setTotalPages(res.data.pagination.totalPages || 1);
    } catch (error) {
      toast.error('Failed to load challans');
    } finally {
      setLoading(false);
    }
  };

  const confirmChallan = async () => {
    if (!confirmModalChallan) return;
    setActionLoading(true);
    try {
      await api.put(`/challans/${confirmModalChallan.id}/confirm`);
      toast.success(
        'Challan confirmed',
        `${confirmModalChallan.challanNumber}\nInventory has been deducted successfully.`
      );
      setConfirmModalChallan(null);
      fetchChallans();
    } catch (error: any) {
      const msg = getApiErrorMessage(error);
      if (msg.toLowerCase().includes('insufficient stock')) {
        toast.error('INVENTORY INSUFFICIENT', `${msg}\n\nThe challan was NOT confirmed.\nNo inventory was deducted.`);
      } else {
        toast.error('Confirmation Failed', msg);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const cancelChallan = async () => {
    if (!cancelModalChallan) return;
    setActionLoading(true);
    try {
      await api.put(`/challans/${cancelModalChallan.id}/cancel`);
      toast.success(
        'Challan cancelled',
        cancelModalChallan.status === 'CONFIRMED' 
          ? 'Inventory restored successfully.' 
          : 'Draft challan cancelled.'
      );
      setCancelModalChallan(null);
      fetchChallans();
    } catch (error: any) {
      toast.error('Cancellation Failed', getApiErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  const canEdit = ['ADMIN', 'SALES'].includes(user?.role || '');

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'success';
      case 'DRAFT': return 'warning';
      case 'CANCELLED': return 'danger';
      default: return 'neutral';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10">
      
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input 
              type="text" 
              placeholder="Search challan number..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 glass-input"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {['ALL', 'DRAFT', 'CONFIRMED', 'CANCELLED'].map(s => (
              <button 
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  statusFilter === s 
                    ? s === 'DRAFT' ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' 
                      : s === 'CONFIRMED' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                      : s === 'CANCELLED' ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                      : 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                    : 'bg-surface/40 border-white/10 text-slate-400 hover:text-slate-300'
                }`}
              >{s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}</button>
            ))}
          </div>
        </div>
        
        {canEdit && (
          <Button onClick={() => navigate('/challans/new')} leftIcon={<Plus size={18} />}>
            Create Challan
          </Button>
        )}
      </div>

      {/* Main Table */}
      <Card noPadding className="overflow-hidden border-white/10 bg-surface/40 backdrop-blur-md relative">
        <div className="overflow-x-auto scrollbar-hide pb-2">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-slate-900/80">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider min-w-[200px]">Challan Details</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Items</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider sticky right-0 bg-slate-900/90 backdrop-blur-md z-10 w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 relative">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8">
                    <LoadingSkeleton rows={4} />
                  </td>
                </tr>
              ) : challans.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <ShoppingCart className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                    <h3 className="text-sm font-medium text-slate-300">No challans found</h3>
                    <p className="mt-1 text-sm text-slate-500">Create a new challan to get started.</p>
                  </td>
                </tr>
              ) : (
                challans.map(c => (
                  <tr key={c.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-indigo-400">{c.challanNumber}</div>
                      <div className="text-[10px] tracking-wide text-slate-500 mt-0.5 uppercase">
                        {c.customer?.businessName || c.customer?.name || `CUST ID: #${c.customerId}`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      <div>{new Date(c.createdAt).toLocaleDateString()}</div>
                      {c.user && <div className="text-[10px] text-slate-500 mt-0.5">By {c.user.name}</div>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">{c.totalQuantity} units</div>
                      <div className="text-[10px] tracking-wide text-slate-500 uppercase">{c.items?.length || 0} unique products</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {c.status === 'DRAFT' && <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500 shadow-glow-amber"></span></span>}
                        <Badge variant={getStatusVariant(c.status)}>{c.status}</Badge>
                      </div>
                    </td>
                    
                    {/* Sticky Actions Column */}
                    <td className="px-6 py-4 whitespace-nowrap text-right sticky right-0 bg-[#070d1c]/80 backdrop-blur-md group-hover:bg-[#0b1329]/90 transition-colors z-10 border-l border-white/5">
                      <div className="relative inline-block text-left" ref={openDropdownId === c.id ? dropdownRef : null}>
                        <button 
                          onClick={() => setOpenDropdownId(openDropdownId === c.id ? null : c.id)}
                          aria-label={`Actions for challan ${c.challanNumber}`}
                          className="text-slate-400 hover:text-white p-1.5 rounded bg-white/5 hover:bg-white/10 transition-colors border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        >
                          <MoreVertical size={16} aria-hidden="true" />
                        </button>

                        {/* Dropdown Menu */}
                        {openDropdownId === c.id && (
                          <div className="absolute right-0 mt-2 w-48 rounded-lg bg-[rgba(8,16,35,0.95)] backdrop-blur-xl border border-white/10 shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 overflow-hidden text-left origin-top-right animate-in zoom-in-95 duration-100">
                            
                            <button 
                              onClick={() => { navigate(`/challans/${c.id}`); setOpenDropdownId(null); }}
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-white/5 transition-colors border-b border-white/5"
                            >
                              <FileText size={16} className="text-indigo-400" />
                              <span className="font-medium tracking-wide">View challan</span>
                            </button>

                            {canEdit && c.status === 'DRAFT' && (
                              <button 
                                onClick={() => { setConfirmModalChallan(c); setOpenDropdownId(null); }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:text-emerald-300 hover:bg-emerald-500/10 transition-colors border-b border-white/5"
                              >
                                <CheckCircle size={16} className="text-emerald-400" />
                                <span className="font-medium tracking-wide">Confirm challan</span>
                              </button>
                            )}

                            {canEdit && (c.status === 'DRAFT' || c.status === 'CONFIRMED') && (
                              <button 
                                onClick={() => { setCancelModalChallan(c); setOpenDropdownId(null); }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                              >
                                <XCircle size={16} className="text-rose-400" />
                                <span className="font-medium tracking-wide">Cancel challan</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 py-4">
          <Button 
            variant="secondary" 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-slate-400 text-sm">
            Page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong>
          </span>
          <Button 
            variant="secondary" 
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Modals */}
      
      {/* Confirm Modal */}
      {confirmModalChallan && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[rgba(10,18,38,0.95)] border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.1)] rounded-2xl w-full max-w-md overflow-hidden">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                  <CheckCircle size={24} />
                </div>
                <h2 className="text-xl font-bold text-white tracking-wide">Confirm Challan?</h2>
              </div>
              
              <div className="space-y-4 my-6 p-4 bg-black/40 rounded-xl border border-white/5">
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">Challan:</span>
                  <span className="text-indigo-400 font-bold">{confirmModalChallan.challanNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">Customer:</span>
                  <span className="text-slate-200 font-medium">{confirmModalChallan.customer?.businessName || confirmModalChallan.customer?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">Items:</span>
                  <span className="text-slate-200 font-medium">{confirmModalChallan.items?.length || 0} products</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-4 mt-2">
                  <span className="text-slate-300 font-bold text-sm">Total quantity:</span>
                  <span className="text-emerald-400 font-bold">{confirmModalChallan.totalQuantity} units</span>
                </div>
              </div>

              <p className="text-sm text-slate-400 mb-6 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
                <strong className="text-amber-400">Stock will be deducted immediately.</strong> Make sure inventory is physically available.
              </p>

              <div className="flex gap-3 justify-end">
                <Button variant="secondary" onClick={() => setConfirmModalChallan(null)} disabled={actionLoading}>
                  Cancel
                </Button>
                <Button 
                  onClick={confirmChallan} 
                  disabled={actionLoading}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-glow-emerald"
                  leftIcon={actionLoading ? <Loader2 size={16} className="animate-spin" /> : undefined}
                >
                  {actionLoading ? 'Confirming...' : 'Confirm & Deduct Stock'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelModalChallan && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[rgba(10,18,38,0.95)] border border-rose-500/20 shadow-[0_0_50px_rgba(244,63,94,0.1)] rounded-2xl w-full max-w-md overflow-hidden">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-rose-500/20 rounded-lg text-rose-400">
                  <XCircle size={24} />
                </div>
                <h2 className="text-xl font-bold text-white tracking-wide">Cancel Challan?</h2>
              </div>
              
              <div className="mb-6 p-4 bg-black/40 rounded-xl border border-white/5 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">Challan:</span>
                  <span className="text-indigo-400 font-bold">{cancelModalChallan.challanNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 text-sm">Status:</span>
                  <span className="text-slate-200 font-bold">{cancelModalChallan.status}</span>
                </div>
              </div>

              <div className="text-sm text-slate-300 mb-6 space-y-2">
                <p>This will:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-400">
                  {cancelModalChallan.status === 'CONFIRMED' && (
                    <>
                      <li>Restore <strong className="text-emerald-400">{cancelModalChallan.totalQuantity} units</strong> to inventory</li>
                      <li>Create an IN stock movement</li>
                    </>
                  )}
                  <li>Mark the challan as CANCELLED</li>
                </ul>
              </div>

              <div className="flex gap-3 justify-end">
                <Button variant="secondary" onClick={() => setCancelModalChallan(null)} disabled={actionLoading}>
                  Keep Challan
                </Button>
                <Button 
                  onClick={cancelChallan} 
                  disabled={actionLoading}
                  className="bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-glow-rose"
                  leftIcon={actionLoading ? <Loader2 size={16} className="animate-spin" /> : undefined}
                >
                  {actionLoading ? 'Cancelling...' : 'Cancel Challan'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Challans;
