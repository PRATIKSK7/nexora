import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, History, PackageSearch, AlertCircle, Box, AlertTriangle, ArrowLeftRight } from 'lucide-react';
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
  createdAt?: string;
  updatedAt?: string;
}

interface StockMovement {
  id: number;
  product: { name: string; sku: string };
  quantityChanged: number;
  movementType: 'IN' | 'OUT';
  reason: string;
  user: { name: string; role: string };
  timestamp: string;
}

const Inventory: React.FC = () => {
  const toast = useToast();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState({ totalProducts: 0, totalStock: 0, lowStock: 0, outOfStock: 0, lowStockProducts: [] as Product[] });
  
  const [search, setSearch] = useState('');
  const [stockStatus, setStockStatus] = useState('ALL');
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
  const [stockMoveForm, setStockMoveForm] = useState({ quantityChanged: 1, movementType: 'IN' as 'IN' | 'OUT', reason: '', productId: '' });
  const [stockMoveSubmitting, setStockMoveSubmitting] = useState(false);
  
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [globalMovements, setGlobalMovements] = useState<StockMovement[]>([]);
  const [movementsLoading, setMovementsLoading] = useState(false);

  useEffect(() => {
    document.title = 'Inventory Management | Operations Hub';
    fetchProducts();
    fetchStats();
    fetchGlobalMovements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, stockStatus, categoryFilter]);

  const fetchStats = async () => {
    try {
      const res = await api.get('/products/stats');
      setStats(res.data);
    } catch (error) {
      console.error('Failed to load stats');
    }
  };

  const fetchGlobalMovements = async () => {
    setMovementsLoading(true);
    try {
      const res = await api.get('/stock-movements');
      setGlobalMovements(res.data);
    } catch (error) {
      console.error('Failed to load global stock movements');
    } finally {
      setMovementsLoading(false);
    }
  };

  const fetchAllProducts = async () => {
    try {
      const res = await api.get('/products?limit=1000');
      setAllProducts(res.data.data);
    } catch (error) {
      console.error('Failed to load all products');
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = `/products?search=${search}&category=${categoryFilter}`;
      if (stockStatus !== 'ALL') url += `&stockStatus=${stockStatus}`;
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
      fetchStats();
      fetchGlobalMovements();
    } catch (error: any) {
      toast.error(editMode ? 'Update Failed' : 'Creation Failed', error.response?.data?.error || 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openGlobalStockMove = () => {
    fetchAllProducts();
    setStockMoveForm({ quantityChanged: 1, movementType: 'IN', reason: '', productId: '' });
    setStockMoveOpen(true);
  };

  const handleStockMoveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = stockMoveForm.productId;
    if (!pid) {
      toast.error('Validation Error', 'Please select a product');
      return;
    }
    
    setStockMoveSubmitting(true);
    try {
      await api.post(`/products/${pid}/stock-movements`, stockMoveForm);
      toast.success(
        stockMoveForm.movementType === 'IN' ? 'Stock Added' : 'Stock Removed',
        `${stockMoveForm.quantityChanged} units ${stockMoveForm.movementType === 'IN' ? 'added' : 'removed'}.`
      );
      setStockMoveOpen(false);
      fetchProducts();
      fetchStats();
      fetchGlobalMovements();
    } catch (error: any) {
      toast.error('Stock Movement Failed', error.response?.data?.error || 'Unknown error');
    } finally {
      setStockMoveSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10 pb-12">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Inventory Management</h1>
          <p className="text-slate-400 text-sm mt-1">Manage products, stock levels and stock movements.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={openGlobalStockMove} leftIcon={<ArrowLeftRight size={18} />}>
            Stock Movement
          </Button>
          <Button onClick={openAddProduct} leftIcon={<Plus size={18} />}>
            Add Product
          </Button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-surface/60 border-white/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors"></div>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Products</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalProducts}</h3>
            </div>
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <Box className="w-5 h-5 text-blue-400" />
            </div>
          </div>
        </Card>
        
        <Card className="bg-surface/60 border-white/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-colors"></div>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Stock</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalStock.toLocaleString()} <span className="text-sm font-normal text-slate-500">units</span></h3>
            </div>
            <div className="p-3 bg-indigo-500/10 rounded-xl">
              <PackageSearch className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-surface/60 border-white/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-colors"></div>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Low Stock</p>
              <h3 className="text-3xl font-bold text-white">{stats.lowStock} <span className="text-sm font-normal text-slate-500">products</span></h3>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-xl">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-surface/60 border-white/5 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl group-hover:bg-rose-500/20 transition-colors"></div>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Out of Stock</p>
              <h3 className="text-3xl font-bold text-white">{stats.outOfStock} <span className="text-sm font-normal text-slate-500">products</span></h3>
            </div>
            <div className="p-3 bg-rose-500/10 rounded-xl">
              <AlertCircle className="w-5 h-5 text-rose-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Search products by name or SKU..."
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
          <option value="Food">Food</option>
          <option value="Groceries">Groceries</option>
          <option value="Beverages">Beverages</option>
          <option value="Snacks">Snacks</option>
          <option value="Dairy">Dairy</option>
          <option value="Personal Care">Personal Care</option>
          <option value="Home Care">Home Care</option>
          <option value="Electronics">Electronics</option>
          <option value="Hardware">Hardware</option>
          <option value="Cooking Essentials">Cooking Essentials</option>
          <option value="Other">Other</option>
        </select>

        <select
          value={stockStatus}
          onChange={(e) => setStockStatus(e.target.value)}
          className="bg-[#030814]/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500/50 appearance-none min-w-[150px]"
        >
          <option value="ALL">All Statuses</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="LOW_STOCK">Low Stock</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
      </div>

      {/* PRODUCT TABLE */}
      <Card noPadding className="overflow-hidden border-white/10 bg-surface/40 backdrop-blur-md">
        <div className="p-4 border-b border-white/5 bg-slate-900/50">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <Box size={14} /> PRODUCT INVENTORY
          </h3>
        </div>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">SKU / Code</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Unit Price</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Stock</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Minimum Stock</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Location / Warehouse</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8">
                    <LoadingSkeleton rows={4} />
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <PackageSearch className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                    <h3 className="text-sm font-medium text-slate-300">No inventory found</h3>
                    <p className="mt-1 text-sm text-slate-500">Try adjusting your filters or search query.</p>
                  </td>
                </tr>
              ) : (
                products.map(p => {
                  return (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-white">{p.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-slate-400">
                        {p.sku}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant="neutral">{p.category}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-300">
                        {formatCurrency(p.unitPrice)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-indigo-400">
                        {p.currentStock}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                        {p.minStockAlert}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                        {p.location || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => openEditProduct(p)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-md transition-colors" title="Edit Product">
                          <Edit2 size={14} />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* STOCK MOVEMENT LOG */}
      <Card noPadding className="overflow-hidden border-white/10 bg-surface/40 backdrop-blur-md mt-8">
        <div className="p-4 border-b border-white/5 bg-slate-900/50">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
            <History size={14} /> STOCK MOVEMENT LOG
          </h3>
        </div>
        <div className="overflow-x-auto scrollbar-hide">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Quantity Changed</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Movement Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Reason</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Created By</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {movementsLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8">
                    <LoadingSkeleton rows={3} />
                  </td>
                </tr>
              ) : globalMovements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">
                    No stock movements recorded yet.
                  </td>
                </tr>
              ) : (
                globalMovements.map(m => (
                  <tr key={m.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">{m.product?.name || '-'}</div>
                      <div className="text-[10px] text-slate-500 uppercase">{m.product?.sku || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold">
                      <span className={m.movementType === 'IN' ? 'text-emerald-400' : 'text-rose-400'}>
                        {m.movementType === 'IN' ? '+' : '-'}{m.quantityChanged}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge variant={m.movementType === 'IN' ? 'success' : 'danger'}>{m.movementType}</Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {m.reason}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                      {m.user?.name || 'System'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">
                      {new Date(m.timestamp).toLocaleString(undefined, { 
                        year: 'numeric', month: 'short', day: 'numeric', 
                        hour: '2-digit', minute: '2-digit', hour12: true 
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Stock Movement SlideOver */}
      <SlideOver isOpen={stockMoveOpen} onClose={() => setStockMoveOpen(false)} title={`Stock Movement`}>
        <form onSubmit={handleStockMoveSubmit} className="space-y-6 flex flex-col h-full">
          <div className="flex-1 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Product *</label>
              <select 
                required
                value={stockMoveForm.productId}
                onChange={(e) => setStockMoveForm({...stockMoveForm, productId: e.target.value})}
                className="w-full glass-input appearance-none bg-slate-900/80"
              >
                <option value="" disabled>Select a product...</option>
                {allProducts.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.sku}) - Stock: {p.currentStock}</option>
                ))}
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
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Movement Type *</label>
              <select 
                value={stockMoveForm.movementType} 
                onChange={e => setStockMoveForm({...stockMoveForm, movementType: e.target.value as 'IN' | 'OUT'})}
                className="w-full glass-input appearance-none bg-slate-900/80"
              >
                <option value="IN">IN</option>
                <option value="OUT">OUT</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Reason *</label>
              <input 
                required type="text" 
                placeholder="e.g. Opening stock, Damaged goods..." 
                value={stockMoveForm.reason} 
                onChange={e => setStockMoveForm({...stockMoveForm, reason: e.target.value})} 
                className="w-full glass-input" 
              />
            </div>
            
            {/* Realtime stock check warning if OUT is selected */}
            {stockMoveForm.movementType === 'OUT' && stockMoveForm.quantityChanged > 0 && stockMoveForm.productId && (
              (() => {
                const p = allProducts.find(x => x.id.toString() === stockMoveForm.productId);
                if (p && stockMoveForm.quantityChanged > p.currentStock) {
                  return (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                      ⚠ Requested OUT quantity ({stockMoveForm.quantityChanged}) exceeds current stock ({p.currentStock}). The backend will reject this operation to prevent negative stock.
                    </div>
                  );
                }
                return null;
              })()
            )}
          </div>

          <div className="pt-5 border-t border-white/10 flex justify-end gap-3 mt-auto pb-4">
            <Button type="button" variant="ghost" onClick={() => setStockMoveOpen(false)}>Cancel</Button>
            <Button 
              type="submit" 
              isLoading={stockMoveSubmitting}
              className={stockMoveForm.movementType === 'IN' ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400/30 text-white' : 'bg-rose-600 hover:bg-rose-500 border-rose-400/30 text-white'}
            >
              Record Movement
            </Button>
          </div>
        </form>
      </SlideOver>

      {/* Add / Edit Form */}
      <SlideOver 
        isOpen={isSlideOverOpen} 
        onClose={() => setIsSlideOverOpen(false)} 
        title={editMode ? 'Edit Product' : 'Add Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-6 flex flex-col h-full">
          <div className="flex-1 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Product Name *</label>
              <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full glass-input" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">SKU / Code *</label>
              <input required type="text" disabled={editMode} value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className={`w-full glass-input ${editMode ? 'opacity-50 cursor-not-allowed' : ''}`} />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Category *</label>
              <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full glass-input appearance-none bg-slate-900/80">
                <option value="" disabled>Select Category</option>
                <option value="Food">Food</option>
                <option value="Groceries">Groceries</option>
                <option value="Beverages">Beverages</option>
                <option value="Snacks">Snacks</option>
                <option value="Dairy">Dairy</option>
                <option value="Personal Care">Personal Care</option>
                <option value="Home Care">Home Care</option>
                <option value="Electronics">Electronics</option>
                <option value="Hardware">Hardware</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Unit Price *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
                <input required type="number" step="0.01" min="0" value={formData.unitPrice || ''} onChange={e => setFormData({...formData, unitPrice: parseFloat(e.target.value) || 0})} className="w-full glass-input pl-8" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Current Stock *</label>
              <input required type="number" min="0" value={formData.currentStock === 0 && !editMode && formData.name === '' ? '' : formData.currentStock} onChange={e => setFormData({...formData, currentStock: parseInt(e.target.value) || 0})} className={`w-full glass-input ${editMode ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={editMode} />
              {editMode && <p className="text-xs text-amber-500 mt-1">To change stock, use the Stock Movement button.</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Minimum Stock Alert Quantity *</label>
              <input required type="number" min="0" value={formData.minStockAlert === 0 && formData.name === '' ? '' : formData.minStockAlert} onChange={e => setFormData({...formData, minStockAlert: parseInt(e.target.value) || 0})} className="w-full glass-input" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Location / Warehouse *</label>
              <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full glass-input" />
            </div>

          </div>
          
          <div className="pt-5 border-t border-white/10 flex justify-end gap-3 mt-auto pb-4">
            <Button type="button" variant="ghost" onClick={() => setIsSlideOverOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting} className="bg-indigo-600 hover:bg-indigo-500 text-white">
              {editMode ? 'Save Changes' : 'Add Product'}
            </Button>
          </div>
        </form>
      </SlideOver>
    </div>
  );
};

export default Inventory;
