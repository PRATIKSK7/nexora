import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ArrowLeft, CheckCircle, XCircle, FileText, ShoppingCart, User, Package } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { formatCurrency } from '../utils/currency';
import { generateChallanPDF } from '../utils/pdfGenerator';

interface ChallanItem {
  id: number;
  productId: number;
  productNameSnapshot: string;
  productSkuSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
}

interface Customer {
  name: string;
  mobile: string;
  address: string | null;
  businessName: string | null;
}

interface Challan {
  id: number;
  challanNumber: string;
  customerId: number;
  customer?: Customer;
  totalQuantity: number;
  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED';
  createdBy: number;
  createdAt: string;
  user?: {
    name: string;
    email: string;
  };
  items: ChallanItem[];
}

const ChallanDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  
  const [challan, setChallan] = useState<Challan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchChallan = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/challans/${id}`);
      setChallan(res.data);
    } catch (error) {
      toast.error('Failed to load challan details');
      navigate('/challans');
    } finally {
      setLoading(false);
    }
  };

  const confirmChallan = async () => {
    if (!challan) return;
    if (!window.confirm('Are you sure you want to confirm this challan? Stock will be permanently deducted.')) return;
    try {
      await api.put(`/challans/${challan.id}/confirm`);
      toast.success('Challan Confirmed', 'Stock has been deducted successfully.');
      fetchChallan();
    } catch (error: any) {
      toast.error('Confirmation Failed', error.response?.data?.error || 'Unknown error');
    }
  };

  const cancelChallan = async () => {
    if (!challan) return;
    const msg = challan.status === 'CONFIRMED' 
      ? 'Are you sure you want to cancel this confirmed challan? All deducted stock will be restored.'
      : 'Are you sure you want to cancel this draft challan?';
    
    if (!window.confirm(msg)) return;
    try {
      await api.put(`/challans/${challan.id}/cancel`);
      toast.success('Challan Cancelled', 'The challan has been cancelled.');
      fetchChallan();
    } catch (error: any) {
      toast.error('Cancellation Failed', error.response?.data?.error || 'Unknown error');
    }
  };

  const canEdit = ['ADMIN', 'SALES'].includes(user?.role || '');

  if (loading) {
    return <div className="p-6"><LoadingSkeleton rows={10} /></div>;
  }

  if (!challan) return null;

  const totalValue = challan.items.reduce((acc, item) => acc + (item.quantity * item.unitPriceSnapshot), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/challans')} className="p-2 hover:bg-white/5 text-slate-400 hover:text-white rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <FileText className="text-indigo-400" />
              {challan.challanNumber}
              <Badge variant={challan.status === 'CONFIRMED' ? 'success' : challan.status === 'CANCELLED' ? 'danger' : 'warning'}>
                {challan.status}
              </Badge>
            </h1>
            <p className="text-sm text-slate-400 tracking-wide mt-1">Created on {new Date(challan.createdAt).toLocaleString()}</p>
            {challan.user && (
              <p className="text-sm text-slate-400 tracking-wide mt-0.5">Created By: <span className="text-slate-300 font-medium">{challan.user.name}</span></p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => generateChallanPDF(challan)} className="bg-slate-700 hover:bg-slate-600 text-white border-slate-600/50 shadow-[0_2px_10px_rgba(0,0,0,0.2)]" leftIcon={<FileText size={16} />}>
            Export PDF
          </Button>
          {canEdit && challan.status === 'DRAFT' && (
            <Button onClick={confirmChallan} className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-glow-emerald border-emerald-400/30" leftIcon={<CheckCircle size={16} />}>
              Confirm Challan
            </Button>
          )}
          {canEdit && challan.status !== 'CANCELLED' && (
            <Button onClick={cancelChallan} variant="ghost" className="border-rose-500/30 text-rose-400 hover:bg-rose-500/10" leftIcon={<XCircle size={16} />}>
              Cancel Challan
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Customer Details */}
        <Card className="border-white/10 bg-surface/40 backdrop-blur-md">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-white/5 pb-2 flex items-center gap-2">
            <User size={14} /> Bill To
          </h3>
          {challan.customer ? (
            <div className="space-y-2">
              <p className="text-lg font-bold text-white">{challan.customer.name}</p>
              {challan.customer.businessName && <p className="text-sm text-slate-300">{challan.customer.businessName}</p>}
              <p className="text-sm text-slate-400 mt-2">{challan.customer.mobile}</p>
              {challan.customer.address && <p className="text-sm text-slate-400 mt-1 whitespace-pre-wrap">{challan.customer.address}</p>}
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">Customer ID: {challan.customerId}</p>
          )}
        </Card>

        {/* Summary Details */}
        <Card className="border-white/10 bg-surface/40 backdrop-blur-md">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-white/5 pb-2 flex items-center gap-2">
            <ShoppingCart size={14} /> Order Summary
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400">Total Quantity</span>
              <span className="text-sm font-medium text-white">{challan.totalQuantity} units</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-400">Total Unique Items</span>
              <span className="text-sm font-medium text-white">{challan.items.length} items</span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-white/5">
              <span className="text-sm font-medium text-slate-400 mr-3">Total Value:</span>
              <span className="text-lg font-bold text-indigo-400">{formatCurrency(totalValue)}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Items Table */}
      <Card noPadding className="border-white/10 bg-surface/40 backdrop-blur-md overflow-hidden">
        <div className="p-4 border-b border-white/5 bg-slate-900/50">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <Package size={14} /> Product Items
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-slate-900/30">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Product</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Quantity</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Pricing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {challan.items.map(item => (
                <tr key={item.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                    {item.productNameSnapshot}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-400">
                    {item.productSkuSnapshot}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-300 text-right">
                    {item.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-300">
                        {formatCurrency(item.unitPriceSnapshot)}
                      </p>
                      <p className="text-sm font-bold text-indigo-400 mt-1">
                        {formatCurrency(item.quantity * item.unitPriceSnapshot)}
                      </p>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default ChallanDetail;
