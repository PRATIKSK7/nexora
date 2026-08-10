import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';
import { Plus, Shield, Search, Power, Edit2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const Users: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'SALES'
  });

  useEffect(() => {
    document.title = 'User Management | Operations Hub';
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (error: any) {
      toast.error('Failed to fetch users', error.response?.data?.error || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (u?: any) => {
    if (u) {
      setEditingUser(u);
      setFormData({ name: u.name, email: u.email, password: '', role: u.role });
    } else {
      setEditingUser(null);
      setFormData({ name: '', email: '', password: '', role: 'SALES' });
    }
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, {
          name: formData.name,
          role: formData.role,
          ...(formData.password ? { password: formData.password } : {})
        });
        toast.success('User updated', 'Account details have been successfully modified.');
      } else {
        await api.post('/users', formData);
        toast.success('User created', 'New account has been provisioned.');
      }
      setShowModal(false);
      fetchUsers();
    } catch (error: any) {
      toast.error('Operation failed', error.response?.data?.error || error.message);
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    if (id === user?.id) {
      toast.warning('Not allowed', 'You cannot deactivate your own account.');
      return;
    }
    try {
      await api.patch(`/users/${id}/toggle-status`);
      toast.success('Status updated', `User account is now ${!currentStatus ? 'Active' : 'Inactive'}.`);
      fetchUsers();
    } catch (error: any) {
      toast.error('Failed to update status', error.response?.data?.error || error.message);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">System Users</h2>
          <p className="text-slate-400">Manage operations personnel and access controls.</p>
        </div>
        <Button 
          onClick={() => handleOpenModal()} 
          leftIcon={<Plus size={18} />} 
          className="shadow-glow-primary px-6"
        >
          Add User
        </Button>
      </div>

      <Card className="!p-0 border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/10 bg-white/5 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search users by name or email..."
              className="glass-input w-full pl-10 text-sm"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-white/10 text-xs uppercase tracking-wider text-slate-400 font-bold">
                <th className="p-4 pl-6">Personnel</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">Loading user records...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">No personnel found.</td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold border border-indigo-500/20">
                          {u.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-white">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border
                        ${u.role === 'ADMIN' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                          u.role === 'SALES' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 
                          u.role === 'WAREHOUSE' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                          'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                        }
                      `}>
                        <Shield size={10} />
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-emerald-500 shadow-glow-emerald' : 'bg-slate-500'}`} />
                        <span className={`text-xs font-medium ${u.isActive ? 'text-emerald-400' : 'text-slate-400'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 pr-6 text-right space-x-2">
                      <button 
                        onClick={() => handleOpenModal(u)}
                        className="p-2 bg-slate-800 text-slate-300 hover:text-white rounded-lg transition-colors border border-white/5"
                        title="Edit User"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleToggleStatus(u.id, u.isActive)}
                        className={`p-2 rounded-lg transition-colors border ${
                          u.isActive 
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20' 
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                        }`}
                        title={u.isActive ? "Deactivate User" : "Activate User"}
                        disabled={u.id === user?.id}
                      >
                        <Power size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md p-6 relative border-t border-white/20">
            <h3 className="text-xl font-bold text-white mb-6">
              {editingUser ? 'Edit Personnel' : 'Provision New Account'}
            </h3>
            
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold tracking-wider uppercase text-slate-400 mb-2">Full Name</label>
                <input 
                  type="text" 
                  required 
                  className="glass-input w-full"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold tracking-wider uppercase text-slate-400 mb-2">Email Address</label>
                <input 
                  type="email" 
                  required 
                  disabled={!!editingUser}
                  className="glass-input w-full disabled:opacity-50"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold tracking-wider uppercase text-slate-400 mb-2">
                  {editingUser ? 'Reset Password (optional)' : 'Temporary Password'}
                </label>
                <input 
                  type="password" 
                  required={!editingUser}
                  className="glass-input w-full"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold tracking-wider uppercase text-slate-400 mb-2">Access Role</label>
                <select 
                  className="glass-input w-full [&>option]:bg-slate-900"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value})}
                  disabled={editingUser?.id === user?.id} // Cannot change own role
                >
                  <option value="SALES">SALES - CRM & Orders</option>
                  <option value="WAREHOUSE">WAREHOUSE - Inventory</option>
                  <option value="ACCOUNTS">ACCOUNTS - Finance</option>
                  <option value="ADMIN">ADMIN - Full Access</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4 border-t border-white/10 mt-6">
                <Button 
                  type="button" 
                  variant="secondary" 
                  className="flex-1"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 shadow-glow-primary"
                >
                  {editingUser ? 'Save Changes' : 'Provision Account'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
