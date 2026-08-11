import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import { ArrowLeft, Calendar, Mail, Phone, MapPin, Building2, User, CheckCircle, Clock, FileText } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';

interface FollowUp {
  id: number;
  notes: string;
  createdBy: number;
  createdAt: string;
}

interface Customer {
  id: number;
  name: string;
  mobile: string;
  email: string | null;
  businessName: string | null;
  customerType: string;
  status: string;
  address: string | null;
  gstNumber: string | null;
  followUpDate: string | null;
  notes: string | null;
  createdAt: string;
  followUps: FollowUp[];
}

const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [followUpNote, setFollowUpNote] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCustomer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchCustomer = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/customers/${id}`);
      setCustomer(res.data);
      document.title = `${res.data.name} | Operations Hub`;
    } catch (error) {
      toast.error('Failed to load customer details');
      navigate('/customers');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpNote.trim()) return;
    
    setIsSubmitting(true);
    try {
      await api.post(`/customers/${id}/follow-up`, {
        notes: followUpNote,
        followUpDate: followUpDate || null
      });
      toast.success('Follow-up Added', 'The note has been logged successfully.');
      setFollowUpNote('');
      setFollowUpDate('');
      fetchCustomer(); // Refresh to get the new follow-up
    } catch (error: any) {
      toast.error('Action Failed', error.response?.data?.error || 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-6"><LoadingSkeleton rows={10} /></div>;
  }

  if (!customer) return null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative z-10 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/customers')} className="p-2 hover:bg-white/5 text-slate-400 hover:text-white rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            {customer.name}
            <Badge variant={customer.status === 'Active' ? 'success' : customer.status === 'Lead' ? 'info' : 'neutral'}>
              {customer.status}
            </Badge>
          </h1>
          <p className="text-sm text-slate-400 tracking-wide mt-1">Customer ID: #{customer.id} &bull; Joined {new Date(customer.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Details */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-white/10 bg-surface/40 backdrop-blur-md">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-white/5 pb-2">Customer Overview</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Building2 size={16} className="text-indigo-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Business Name</p>
                  <p className="text-sm text-slate-200 font-medium">{customer.businessName || '-'}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5"><Badge variant="primary">{customer.customerType}</Badge></p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone size={16} className="text-emerald-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Mobile</p>
                  <p className="text-sm text-slate-200">{customer.mobile}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={16} className="text-cyan-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Email</p>
                  <p className="text-sm text-slate-200">{customer.email || '-'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-rose-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Address</p>
                  <p className="text-sm text-slate-200">{customer.address || '-'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="text-amber-400 mt-0.5 font-bold px-1 text-xs">GST</div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">GST Number</p>
                  <p className="text-sm text-slate-200">{customer.gstNumber || 'Not provided'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar size={16} className="text-purple-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Follow-up Date</p>
                  <p className="text-sm text-slate-200">{customer.followUpDate ? new Date(customer.followUpDate).toLocaleDateString() : 'None set'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText size={16} className="text-indigo-400 mt-0.5" />
                <div>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Notes</p>
                  <p className="text-sm text-slate-200 whitespace-pre-wrap">{customer.notes || 'No notes available'}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Follow-ups */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-white/10 bg-surface/40 backdrop-blur-md">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-white/5 pb-2">Add Follow-up</h3>
            <form onSubmit={handleAddFollowUp} className="space-y-4">
              <div>
                <textarea 
                  required 
                  rows={3} 
                  placeholder="Enter interaction notes, meeting summaries, or requirements..." 
                  value={followUpNote}
                  onChange={e => setFollowUpNote(e.target.value)}
                  className="w-full glass-input"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1 uppercase tracking-wider">Next Follow-up Date (Optional)</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input 
                      type="date" 
                      value={followUpDate}
                      onChange={e => setFollowUpDate(e.target.value)}
                      className="pl-9 pr-3 py-1.5 text-sm glass-input" 
                    />
                  </div>
                </div>
                <Button type="submit" isLoading={isSubmitting} className="w-full sm:w-auto">
                  Log Activity
                </Button>
              </div>
            </form>
          </Card>

          <div className="bg-slate-900/30 border border-white/5 rounded-2xl p-6">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-6 flex items-center gap-2">
              <Clock size={14} /> Activity History
            </h3>
            
            {customer.followUps.length === 0 ? (
              <div className="text-center py-8">
                <User className="mx-auto h-8 w-8 text-slate-600 mb-3" />
                <p className="text-sm text-slate-400">No activity logged yet.</p>
              </div>
            ) : (
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-800 before:to-transparent">
                {customer.followUps.map((fu) => (
                  <div key={fu.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-900 bg-indigo-500/20 text-indigo-400 shadow-glow-primary shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      <CheckCircle size={16} />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-white/5 bg-surface/50 shadow-glass transition-all hover:bg-surfaceHover">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Note Logged</span>
                        <time className="text-[10px] text-slate-500 font-mono">{new Date(fu.createdAt).toLocaleString()}</time>
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{fu.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetail;
