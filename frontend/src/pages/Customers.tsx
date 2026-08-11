import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Search, Plus, Edit2, FileText, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { SlideOver } from '../components/ui/SlideOver';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

interface Customer {
  id: number;
  name: string;
  mobile: string;
  email: string | null;
  businessName: string | null;
  customerType: string;
  status: string;
  address: string | null;
  followUpDate: string | null;
  notes: string | null;
}

const Customers: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const [loading, setLoading] = useState(false);
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  
  // Form State
  const initialForm = {
    name: '', mobile: '', email: '', businessName: '', gstNumber: '', customerType: 'Retail', status: 'Lead', address: '', followUpDate: '', notes: ''
  };
  const [formData, setFormData] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);

  useEffect(() => {
    document.title = 'Customer Relations | Operations Hub';
    fetchCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, typeFilter, page]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/customers`, {
        params: {
          search,
          status: statusFilter,
          customerType: typeFilter,
          page,
          limit
        }
      });
      setCustomers(res.data.data);
      setTotalPages(res.data.pagination.totalPages || 1);
    } catch (error) {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const openAddCustomer = () => {
    setEditMode(false);
    setFormData(initialForm);
    setIsSlideOverOpen(true);
  };

  const openEditCustomer = (c: Customer) => {
    setEditMode(true);
    setCurrentId(c.id);
    setFormData({
      name: c.name,
      mobile: c.mobile,
      email: c.email || '',
      businessName: c.businessName || '',
      gstNumber: (c as any).gstNumber || '',
      customerType: c.customerType,
      status: c.status,
      address: c.address || '',
      followUpDate: c.followUpDate ? c.followUpDate.split('T')[0] : '',
      notes: c.notes || ''
    });
    setIsSlideOverOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editMode && currentId) {
        await api.put(`/customers/${currentId}`, formData);
        toast.success('Customer Updated', `${formData.name} has been updated.`);
        fetchCustomers();
      } else {
        await api.post('/customers', formData);
        toast.success('Customer Created', `${formData.name} has been added to the CRM.`);
        setPage(1);
        fetchCustomers();
      }
      setIsSlideOverOpen(false);
    } catch (error: any) {
      toast.error(editMode ? 'Update Failed' : 'Creation Failed', error.response?.data?.error || 'Unknown error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canEdit = ['ADMIN', 'SALES'].includes(user?.role || '');

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10">
      
      {/* Top Bar with Filters */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full xl:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input 
              type="text" 
              placeholder="Search customers..." 
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="block w-full pl-10 pr-3 py-2.5 glass-input"
            />
          </div>

          {/* Status Filter */}
          <select 
            value={statusFilter} 
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="w-full sm:w-40 py-2.5 px-3 glass-input appearance-none bg-slate-900/80 text-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="Lead">Lead</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          {/* Type Filter */}
          <select 
            value={typeFilter} 
            onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
            className="w-full sm:w-48 py-2.5 px-3 glass-input appearance-none bg-slate-900/80 text-sm"
          >
            <option value="ALL">All Customer Types</option>
            <option value="Retail">Retail</option>
            <option value="Wholesale">Wholesale</option>
            <option value="Distributor">Distributor</option>
          </select>
        </div>
        
        {canEdit && (
          <Button onClick={openAddCustomer} leftIcon={<Plus size={18} />}>
            Add Customer
          </Button>
        )}
      </div>

      {/* Main Table */}
      <Card noPadding className="overflow-hidden border-white/10 bg-surface/40 backdrop-blur-md">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-slate-900/80">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Business</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status & Type</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider sticky right-0 bg-slate-900/90 z-10 w-24 border-l border-white/5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 relative">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8">
                    <LoadingSkeleton rows={4} />
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <User className="mx-auto h-12 w-12 text-slate-500 mb-4" />
                    <h3 className="text-sm font-medium text-slate-300">No customers found</h3>
                    <p className="mt-1 text-sm text-slate-500">Try adjusting your filters.</p>
                  </td>
                </tr>
              ) : (
                customers.map(c => (
                  <tr key={c.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-bold text-sm shadow-glow-primary">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-white">{c.name}</div>
                          <div className="text-[10px] text-slate-400 tracking-wider uppercase">ID: #{c.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-300 font-medium">{c.mobile}</div>
                      <div className="text-xs text-slate-500">{c.email || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-300">{c.businessName || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-2 items-start">
                        <Badge variant={c.status === 'Active' ? 'success' : c.status === 'Lead' ? 'info' : 'neutral'}>
                          {c.status}
                        </Badge>
                        <Badge variant="primary">{c.customerType}</Badge>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium sticky right-0 bg-[#070d1c]/80 backdrop-blur-md group-hover:bg-[#0b1329]/90 transition-colors z-10 border-l border-white/5">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/customers/${c.id}`} className="text-indigo-400 hover:text-white p-1.5 bg-white/5 hover:bg-indigo-500/40 border border-transparent hover:border-indigo-500/50 rounded transition-colors" title="View Detail">
                          <FileText size={16} />
                        </Link>
                        {canEdit && (
                          <button onClick={() => openEditCustomer(c)} className="text-cyan-400 hover:text-white p-1.5 bg-white/5 hover:bg-cyan-500/40 border border-transparent hover:border-cyan-500/50 rounded transition-colors" title="Edit Customer">
                            <Edit2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {!loading && customers.length > 0 && (
          <div className="px-6 py-4 border-t border-white/5 bg-slate-900/30 flex items-center justify-between">
            <span className="text-sm text-slate-400">
              Page <span className="font-medium text-white">{page}</span> of <span className="font-medium text-white">{totalPages}</span>
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors border border-white/10"
              >
                <ChevronLeft size={18} />
              </button>
              <button 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors border border-white/10"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* SlideOver Form */}
      <SlideOver 
        isOpen={isSlideOverOpen} 
        onClose={() => setIsSlideOverOpen(false)} 
        title={editMode ? 'Edit Customer' : 'Add New Customer'}
      >
        <form onSubmit={handleSubmit} className="space-y-6 flex flex-col h-full">
          <div className="flex-1 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name *</label>
              <input required type="text" minLength={2} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full glass-input" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Mobile *</label>
                <input required type="tel" pattern="[0-9]{10}" title="10 digit mobile number" placeholder="9876543210" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} className="w-full glass-input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
                <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full glass-input" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Business Name</label>
                <input type="text" value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} className="w-full glass-input" />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-sm font-medium text-slate-300 mb-1.5">GST Number (Optional)</label>
                <input type="text" pattern="^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$" title="Valid Indian GST Number format" placeholder="29ABCDE1234F1Z5" value={formData.gstNumber} onChange={e => setFormData({...formData, gstNumber: e.target.value})} className="w-full glass-input" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Customer Type *</label>
                <select required value={formData.customerType} onChange={e => setFormData({...formData, customerType: e.target.value})} className="w-full glass-input appearance-none bg-slate-900/80">
                  <option value="Retail">Retail</option>
                  <option value="Wholesale">Wholesale</option>
                  <option value="Distributor">Distributor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Status *</label>
                <select required value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full glass-input appearance-none bg-slate-900/80">
                  <option value="Lead">Lead</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Address</label>
              <textarea rows={2} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full glass-input resize-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Follow-up Date</label>
              <input type="date" value={formData.followUpDate} onChange={e => setFormData({...formData, followUpDate: e.target.value})} className="w-full glass-input" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Notes</label>
              <textarea rows={3} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full glass-input resize-none" />
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex justify-end gap-3 mt-auto">
            <Button variant="secondary" onClick={() => setIsSlideOverOpen(false)} type="button">Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : editMode ? 'Update Customer' : 'Create Customer'}</Button>
          </div>
        </form>
      </SlideOver>

    </div>
  );
};

export default Customers;
