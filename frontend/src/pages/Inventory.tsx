import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, History, PackageSearch, AlertCircle, ArrowUpCircle, ArrowDownCircle, Filter } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { SlideOver } from '../components/ui/SlideOver';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { formatCurrency } from '../utils/currency';

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  location: string | null;
}

const Inventory: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  
  const initialForm = {
    name: '', sku: '', category: '', unitPrice: 0, currentStock: 0, minStockAlert: 5, location: '', reason: ''
  };
  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Stock Movement state
  const [stockMoveOpen, setStockMoveOpen] = useState(false);
  const [stockMoveProduct, setStockMoveProduct] = useState<Product | null>(null);
  const [stockMoveForm, setStockMoveForm] = useState({ quantityChanged: 1, movementType: 'IN' as 'IN' | 'OUT', reason: '' });
  const [stockMoveSubmitting, setStockMoveSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Inventory Management | Operations Hub';
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, lowStockFilter, categoryFilter]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `/products?search=${search}&category=${categoryFilter}`;
      if (lowStockFilter) url += '&lowStock=true';
      const res = await api.get(url);
      setProducts(res.data.data);
    } catch (error) {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const openAddProduct = () => {
    setEditMode(false);
    setFormData(initialForm);
    setIsSlideOverOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setEditMode(true);
    setCurrentId(p.id);
    setFormData({ ...p, location: p.location || '', reason: 'Manual Adjustment' });
    setIsSlideOverOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editMode && currentId) {
        await api.put(`/products/${currentId}`, formData);
        toast.success('Product Updated', `${formData.name} was updated successfully.`);
      } else {
        await api.post('/products', formData);
        toast.success('Product Added', `${formData.name} was added to the inventory.`);
      }
      setIsSlideOverOpen(false);
      fetchProducts();
    } catch (error: any) {
      toast.error(editMode ? 'Update Failed' : 'Creation Failed', error.response?.data?.error || 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Stock Movement handlers
  const openStockMove = (p: Product, type: 'IN' | 'OUT') => {
    setStockMoveProduct(p);
    setStockMoveForm({ quantityChanged: 1, movementType: type, reason: '' });
    setStockMoveOpen(true);
  };

  const handleStockMoveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockMoveProduct) return;
    setStockMoveSubmitting(true);
    try {
      await api.post(`/products/${stockMoveProduct.id}/stock-movements`, stockMoveForm);
      toast.success(
        stockMoveForm.movementType === 'IN' ? 'Stock Added' : 'Stock Removed',
        `${stockMoveForm.quantityChanged} units ${stockMoveForm.movementType === 'IN' ? 'added to' : 'removed from'} ${stockMoveProduct.name}.`
      );
      setStockMoveOpen(false);
      fetchProducts();
    } catch (error: any) {
      toast.error('Stock Movement Failed', error.response?.data?.error || 'Unknown error');
    } finally {
      setStockMoveSubmitting(false);
    }
  };

  const canEdit = ['ADMIN', 'WAREHOUSE'].includes(user?.role || '');

  const getStockHealthColor = (current: number, min: number) => {
    if (current <= 0) return 'bg-rose-500 shadow-glow-rose';
    if (current <= min) return 'bg-amber-500 shadow-glow-amber';
    return 'bg-emerald-500 shadow-glow-emerald';
  };

  const getStockHealthPercentage = (current: number, min: number) => {
    const max = min * 3;
    if (max === 0) return current > 0 ? 100 : 0;
    return Math.min(100, Math.max(0, (current / max) * 100));
  };

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [movements, setMovements] = useState<any[]>([]);

  const openHistory = async (p: Product) => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    try {
      const res = await api.get(`/products/${p.id}/movements`);
      setMovements(res.data);
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10">
      
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text"
              placeholder="Search products, SKU, location..."
              className="w-full bg-[#030814]/50 border border-white/10 text-white rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:border-emerald-500/50 transition-colors"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#030814]/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 appearance-none min-w-[150px]"
          >
            <option value="ALL">All Categories</option>
            <option value="Groceries">Groceries</option>
            <option value="Beverages">Beverages</option>
            <option value="Snacks">Snacks</option>
            <option value="Dairy">Dairy</option>
            <option value="Personal Care">Personal Care</option>
            <option value="Home Care">Home Care</option>
            <option value="Cooking Essentials">Cooking Essentials</option>
          </select>

          <Button 
            variant={lowStockFilter ? 'danger' : 'secondary'}
            onClick={() => setLowStockFilter(!lowStockFilter)}
            leftIcon={<Filter size={16} />}
          >
            Low Stock
          </Button>
        </div>
        
        {canEdit && (
          <Button onClick={openAddProduct} leftIcon={<Plus size={18} />}>
            Add Product
          </Button>
        )}
      </div>

      {/* Main Table */}
      <Card noPadding className="overflow-hidden border-white/10 bg-surface/40 backdrop-blur-md">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Product Info</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Unit Price</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Stock Health</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8">
                    <LoadingSkeleton rows={4} />
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <PackageSearch className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                    <h3 className="text-sm font-medium text-slate-300">No inventory found</h3>
                    <p className="mt-1 text-sm text-slate-500">{lowStockFilter ? 'No low stock items found.' : 'Try adjusting your search query.'}</p>
                  </td>
                </tr>
              ) : (
                products.map(p => {
                  const healthColor = getStockHealthColor(p.currentStock, p.minStockAlert);
                  const healthWidth = getStockHealthPercentage(p.currentStock, p.minStockAlert);
                  const isLow = p.currentStock <= p.minStockAlert;
                  
                  return (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">{p.name}</div>
                        <div className="text-xs font-mono text-slate-400 mt-0.5">{p.sku}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="neutral">{p.category}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-300">
                        {formatCurrency(p.unitPrice)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col gap-2 min-w-[120px]">
                          <div className="flex items-center justify-between text-sm">
                            <span className={`font-semibold ${isLow ? 'text-rose-400' : 'text-slate-300'}`}>
                              {p.currentStock} in stock
                            </span>
                            {isLow && <AlertCircle size={14} className="text-rose-500 shadow-glow-rose rounded-full" />}
                          </div>
                          {/* Visual Health Bar */}
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${healthColor} rounded-full transition-all duration-500`} 
                              style={{ width: `${healthWidth}%` }}
                            />
                          </div>
                          <div className="text-[10px] text-slate-500 tracking-wide uppercase">Min: {p.minStockAlert} &bull; Loc: {p.location || 'Unassigned'}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {canEdit && (
                            <button onClick={() => openStockMove(p, 'IN')} className="text-emerald-400 hover:text-emerald-300 p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-md transition-colors" title="Stock IN">
                              <ArrowUpCircle size={16} />
                            </button>
                          )}
                          {canEdit && (
                            <button onClick={() => openStockMove(p, 'OUT')} className="text-rose-400 hover:text-rose-300 p-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-md transition-colors" title="Stock OUT">
                              <ArrowDownCircle size={16} />
                            </button>
                          )}
                          <button onClick={() => openHistory(p)} className="text-indigo-400 hover:text-indigo-300 p-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-md transition-colors" title="Movement History">
                            <History size={16} />
                          </button>
                          {canEdit && (
                            <button onClick={() => openEditProduct(p)} className="text-cyan-400 hover:text-cyan-300 p-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 rounded-md transition-colors" title="Edit Product">
                              <Edit2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Stock Movement SlideOver */}
      <SlideOver isOpen={stockMoveOpen} onClose={() => setStockMoveOpen(false)} title={`Stock ${stockMoveForm.movementType === 'IN' ? 'IN' : 'OUT'} — ${stockMoveProduct?.name || ''}`}>
        <form onSubmit={handleStockMoveSubmit} className="space-y-6 flex flex-col h-full">
          <div className="flex-1 space-y-5">
            <div className="p-4 rounded-xl border border-white/5 bg-surface/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Product</span>
                <span className="text-sm font-medium text-white">{stockMoveProduct?.name}</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">SKU</span>
                <span className="text-sm font-mono text-slate-300">{stockMoveProduct?.sku}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Current Stock</span>
                <span className="text-sm font-bold text-white">{stockMoveProduct?.currentStock} units</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Movement Type</label>
              <select 
                value={stockMoveForm.movementType} 
                onChange={e => setStockMoveForm({...stockMoveForm, movementType: e.target.value as 'IN' | 'OUT'})}
                className="w-full glass-input appearance-none bg-slate-900/80"
              >
                <option value="IN">Stock IN (Add inventory)</option>
                <option value="OUT">Stock OUT (Remove inventory)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Quantity *</label>
              <input 
                required type="number" min="1" 
                value={stockMoveForm.quantityChanged} 
                onChange={e => setStockMoveForm({...stockMoveForm, quantityChanged: parseInt(e.target.value) || 1})} 
                className="w-full glass-input" 
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Reason *</label>
              <input 
                required type="text" 
                placeholder="e.g. New shipment received, Damaged goods..." 
                value={stockMoveForm.reason} 
                onChange={e => setStockMoveForm({...stockMoveForm, reason: e.target.value})} 
                className="w-full glass-input" 
              />
            </div>

            {stockMoveForm.movementType === 'OUT' && stockMoveProduct && stockMoveForm.quantityChanged > stockMoveProduct.currentStock && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                ⚠ Requested quantity ({stockMoveForm.quantityChanged}) exceeds current stock ({stockMoveProduct.currentStock}). This operation will be rejected by the server.
              </div>
            )}
          </div>

          <div className="pt-5 border-t border-white/10 flex justify-end gap-3 mt-auto pb-4">
            <Button type="button" variant="ghost" onClick={() => setStockMoveOpen(false)}>Cancel</Button>
            <Button 
              type="submit" 
              isLoading={stockMoveSubmitting}
              className={stockMoveForm.movementType === 'IN' ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400/30' : 'bg-rose-600 hover:bg-rose-500 border-rose-400/30'}
            >
              {stockMoveForm.movementType === 'IN' ? 'Add Stock' : 'Remove Stock'}
            </Button>
          </div>
        </form>
      </SlideOver>

      {/* History SlideOver */}
      <SlideOver isOpen={historyOpen} onClose={() => setHistoryOpen(false)} title="Stock Movement History">
        {historyLoading ? (
          <LoadingSkeleton rows={8} />
        ) : movements.length === 0 ? (
          <div className="text-center py-12">
            <History className="mx-auto h-12 w-12 text-slate-600 mb-4" />
            <p className="text-slate-400 text-sm">No stock movements recorded.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {movements.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-white/5 bg-surface/40 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-white mb-1">
                    <span className={m.movementType === 'IN' ? 'text-emerald-400' : 'text-rose-400'}>
                      {m.movementType === 'IN' ? '+' : '-'}{m.quantityChanged} units
                    </span>
                  </p>
                  <p className="text-xs text-slate-300">{m.reason}</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">{new Date(m.timestamp).toLocaleString()}</p>
                </div>
                <Badge variant={m.movementType === 'IN' ? 'success' : 'danger'}>{m.movementType}</Badge>
              </div>
            ))}
          </div>
        )}
      </SlideOver>

      {/* SlideOver Form */}
      <SlideOver 
        isOpen={isSlideOverOpen} 
        onClose={() => setIsSlideOverOpen(false)} 
        title={editMode ? 'Edit Product' : 'Add New Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-6 flex flex-col h-full">
          <div className="flex-1 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Product Name *</label>
              <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full glass-input" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">SKU *</label>
                <input required type="text" disabled={editMode} value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className={`w-full glass-input ${editMode ? 'opacity-50 cursor-not-allowed' : ''}`} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Category *</label>
                <input required type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full glass-input" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Unit Price (₹) *</label>
                <input required type="number" step="0.01" min="0" value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: parseFloat(e.target.value)})} className="w-full glass-input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Location</label>
                <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full glass-input" />
              </div>
            </div>

            <div className="p-4 bg-surface/50 rounded-xl border border-white/5 mt-6">
              <h4 className="text-sm font-semibold text-slate-200 mb-4">Stock Configuration</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Current Stock *</label>
                  <input required type="number" min="0" value={formData.currentStock} onChange={e => setFormData({...formData, currentStock: parseInt(e.target.value)})} className="w-full glass-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Min Alert Qty *</label>
                  <input required type="number" min="0" value={formData.minStockAlert} onChange={e => setFormData({...formData, minStockAlert: parseInt(e.target.value)})} className="w-full glass-input" />
                </div>
              </div>
              
              {editMode && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Reason for Adjustment *</label>
                  <input required type="text" placeholder="e.g. Manual count correction" value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})} className="w-full glass-input" />
                  <p className="mt-1.5 text-xs text-slate-500">Required when modifying stock levels manually.</p>
                </div>
              )}
            </div>
          </div>
          
          <div className="pt-5 border-t border-white/10 flex justify-end gap-3 mt-auto pb-4">
            <Button type="button" variant="ghost" onClick={() => setIsSlideOverOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {editMode ? 'Update Product' : 'Save Product'}
            </Button>
          </div>
        </form>
      </SlideOver>
    </div>
  );
};

export default Inventory;
