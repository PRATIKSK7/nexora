import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { ArrowLeft, Save, CheckCircle, Search, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { formatCurrency } from '../utils/currency';

interface Customer {
  id: number;
  name: string;
  businessName: string | null;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  unitPrice: number;
  currentStock: number;
}

const ChallanBuilder: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | ''>('');
  const [items, setItems] = useState<Array<{ productId: number; quantity: number }>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [productSearch, setProductSearch] = useState('');

  useEffect(() => {
    document.title = 'Create Challan | Operations Hub';
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers?limit=100'),
        api.get('/products?limit=100')
      ]);
      setCustomers(custRes.data.data);
      setProducts(prodRes.data.data);
    } catch (error) {
      toast.error('Failed to load initial data');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
    p.sku.toLowerCase().includes(productSearch.toLowerCase())
  ).slice(0, 5); // show top 5 matches

  const addItem = (product: Product) => {
    if (items.find(i => i.productId === product.id)) {
      toast.error('Product already added');
      return;
    }
    setItems([...items, { productId: product.id, quantity: 1 }]);
    setProductSearch('');
  };

  const updateQuantity = (productId: number, qty: number) => {
    if (qty < 1) return;
    setItems(items.map(i => i.productId === productId ? { ...i, quantity: qty } : i));
  };

  const removeItem = (productId: number) => {
    setItems(items.filter(i => i.productId !== productId));
  };

  const handleSubmit = async (status: 'DRAFT' | 'CONFIRMED') => {
    if (!selectedCustomerId) {
      toast.error('Validation Error', 'Please select a customer');
      return;
    }
    if (items.length === 0) {
      toast.error('Validation Error', 'Please add at least one product');
      return;
    }

    if (status === 'CONFIRMED' && !window.confirm('Are you sure you want to save and confirm this challan immediately? Stock will be permanently deducted.')) {
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/challans', {
        customerId: Number(selectedCustomerId),
        status,
        items
      });
      toast.success(status === 'DRAFT' ? 'Draft Saved' : 'Challan Confirmed', 'The challan has been created successfully.');
      navigate('/challans');
    } catch (error: any) {
      toast.error('Creation Failed', error.response?.data?.error || 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalValue = items.reduce((acc, item) => {
    const p = products.find(prod => prod.id === item.productId);
    return acc + (p ? p.unitPrice * item.quantity : 0);
  }, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/challans')} className="p-2 hover:bg-white/5 text-slate-400 hover:text-white rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">Create New Challan</h1>
          <p className="text-sm text-slate-400 tracking-wide mt-1">Complete the workflow to generate a new sales challan.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (Builder) */}
        <div className="lg:col-span-2 space-y-6">
          
          <Card className="border-white/10 bg-surface/40 backdrop-blur-md">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-white/5 pb-2">Step 1: Customer Selection</h3>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Select Customer *</label>
              <select 
                required 
                value={selectedCustomerId} 
                onChange={(e) => setSelectedCustomerId(e.target.value ? Number(e.target.value) : '')}
                className="w-full glass-input appearance-none"
              >
                <option value="">-- Choose a customer --</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.businessName ? `(${c.businessName})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </Card>

          <Card className="border-white/10 bg-surface/40 backdrop-blur-md">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-white/5 pb-2">Step 2: Add Products</h3>
            
            <div className="relative mb-6">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-500" />
              </div>
              <input 
                type="text" 
                placeholder="Search to add product..." 
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 glass-input"
              />
              
              {productSearch && filteredProducts.length > 0 && (
                <div className="absolute z-20 mt-2 w-full glass-panel shadow-2xl border-white/10 overflow-hidden">
                  {filteredProducts.map(p => (
                    <div 
                      key={p.id} 
                      onClick={() => addItem(p)}
                      className="px-4 py-3 hover:bg-white/5 cursor-pointer flex justify-between items-center transition-colors border-b border-white/5 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{p.name}</p>
                        <p className="text-xs font-mono text-slate-500">{p.sku}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-300">{formatCurrency(p.unitPrice)}</p>
                        <p className={`text-xs ${p.currentStock > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{p.currentStock} in stock</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-white/10 rounded-xl bg-slate-900/30">
                <p className="text-sm text-slate-500">No products added yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map(item => {
                  const product = products.find(p => p.id === item.productId);
                  if (!product) return null;
                  return (
                    <div key={item.productId} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-white/5 bg-slate-900/40 hover:bg-slate-900/60 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-white truncate">{product.name}</p>
                        <p className="text-xs font-mono text-slate-500">{product.sku} &bull; {formatCurrency(product.unitPrice)}</p>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <label className="text-xs text-slate-400 uppercase tracking-wider font-bold">Qty:</label>
                          <input 
                            type="number" 
                            min="1" 
                            value={item.quantity} 
                            onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value) || 1)}
                            className="w-20 glass-input px-2 py-1 text-center"
                          />
                        </div>
                        <div className="text-right w-24">
                          <p className="text-sm font-bold text-indigo-400">{formatCurrency(product.unitPrice * item.quantity)}</p>
                        </div>
                        <button 
                          onClick={() => removeItem(item.productId)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-md transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column (Summary & Actions) */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-white/10 bg-surface/40 backdrop-blur-md sticky top-28">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-white/5 pb-2">Step 3: Review</h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Total Items</span>
                <span className="text-sm font-bold text-white">{items.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Total Quantity</span>
                <span className="text-sm font-bold text-white">{items.reduce((acc, i) => acc + i.quantity, 0)} units</span>
              </div>
              <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-indigo-500/20">
                <span className="text-slate-300 font-medium">Order Total</span>
                <span className="text-xl font-bold text-indigo-400">{formatCurrency(totalValue)}</span>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/5">
              <Button 
                onClick={() => handleSubmit('DRAFT')} 
                isLoading={isSubmitting}
                className="w-full bg-slate-700 hover:bg-slate-600 border-none shadow-none text-white" 
                leftIcon={<Save size={18} />}
              >
                Save as Draft
              </Button>
              <Button 
                onClick={() => handleSubmit('CONFIRMED')} 
                isLoading={isSubmitting}
                className="w-full bg-emerald-600 hover:bg-emerald-500 border-emerald-400/30 shadow-glow-emerald text-white" 
                leftIcon={<CheckCircle size={18} />}
              >
                Confirm & Deduct Stock
              </Button>
              <p className="text-[10px] text-slate-500 text-center mt-2 px-4">
                Confirming will immediately deduct inventory quantities.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ChallanBuilder;
