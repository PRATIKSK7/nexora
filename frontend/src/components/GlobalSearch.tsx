import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, Users, Package, FileText, X, Clock } from 'lucide-react';
import api from '../api/axios';
import { formatCurrency } from '../utils/currency';

interface SearchResult {
  type: 'CUSTOMER' | 'PRODUCT' | 'CHALLAN';
  id: number | string;
  title: string;
  subtitle: string;
  meta1?: string;
  meta2?: string;
}

export const GlobalSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<{ customers: SearchResult[], products: SearchResult[], challans: SearchResult[] }>({ customers: [], products: [], challans: [] });
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Load recent searches on mount
  useEffect(() => {
    const saved = localStorage.getItem('ops_recent_searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse recent searches');
      }
    }
  }, []);

  const saveRecentSearch = (term: string) => {
    if (!term.trim()) return;
    const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('ops_recent_searches', JSON.stringify(updated));
  };

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setSelectedIndex(-1);
    inputRef.current?.blur();
  }, []);

  // Keyboard shortcut CMD+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  // Click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced Search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ customers: [], products: [], challans: [] });
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setSelectedIndex(-1);

    const timer = setTimeout(async () => {
      try {
        const [custRes, prodRes, chalRes] = await Promise.all([
          api.get(`/customers?search=${encodeURIComponent(query)}&limit=5`),
          api.get(`/products?search=${encodeURIComponent(query)}&limit=5`),
          api.get(`/challans?search=${encodeURIComponent(query)}&limit=5`)
        ]);

        const mappedCustomers: SearchResult[] = custRes.data.data.map((c: any) => ({
          type: 'CUSTOMER',
          id: c.id,
          title: c.businessName || c.name,
          subtitle: `${c.name} • ${c.mobile}`,
          meta1: c.status
        }));

        const mappedProducts: SearchResult[] = prodRes.data.data.map((p: any) => ({
          type: 'PRODUCT',
          id: p.id,
          title: p.name,
          subtitle: p.sku,
          meta1: `${p.currentStock} units`,
          meta2: formatCurrency(p.unitPrice)
        }));

        const mappedChallans: SearchResult[] = chalRes.data.data.map((c: any) => ({
          type: 'CHALLAN',
          id: c.id,
          title: c.challanNumber,
          subtitle: c.customer?.businessName || c.customer?.name || 'Unknown Customer',
          meta1: c.status,
          meta2: `${c.totalQuantity} items`
        }));

        setResults({
          customers: mappedCustomers,
          products: mappedProducts,
          challans: mappedChallans
        });
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  // Flatten results for keyboard navigation
  const flatResults = [...results.customers, ...results.products, ...results.challans];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < flatResults.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && flatResults[selectedIndex]) {
        handleNavigate(flatResults[selectedIndex]);
      } else if (query.trim().length >= 2) {
        saveRecentSearch(query.trim());
      }
    }
  };

  const handleNavigate = (result: SearchResult) => {
    saveRecentSearch(query.trim());
    if (result.type === 'CUSTOMER') navigate(`/customers/${result.id}`);
    if (result.type === 'PRODUCT') navigate(`/products`); // Assuming modal or page
    if (result.type === 'CHALLAN') navigate(`/challans/${result.id}`);
    handleClose();
  };

  const hasResults = flatResults.length > 0;
  const showRecent = query.trim().length === 0 && recentSearches.length > 0;
  const showEmpty = query.trim().length >= 2 && !isLoading && !hasResults;

  return (
    <div className="relative hidden md:flex items-center flex-1 max-w-md" ref={containerRef}>
      <div className={`absolute left-3 transition-colors duration-300 ${isOpen || query ? 'text-indigo-400' : 'text-slate-400'}`}>
        {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
      </div>
      
      <input 
        ref={inputRef}
        type="text" 
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Search customers, products, challans..." 
        aria-label="Global search"
        className={`w-full bg-[#030814]/50 border text-white text-sm rounded-full pl-10 pr-12 py-2.5 focus:outline-none transition-all placeholder-slate-500 shadow-inner ${
          isOpen ? 'border-indigo-500/70 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'border-white/10'
        }`}
      />
      
      <div className="absolute right-3 flex items-center gap-1">
        {query && (
          <button onClick={() => setQuery('')} aria-label="Clear search" className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors mr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
            <X size={14} aria-hidden="true" />
          </button>
        )}
        {!query && (
          <kbd className="hidden lg:inline-flex items-center justify-center px-2 py-0.5 text-[10px] font-medium text-slate-400 bg-slate-800 rounded border border-slate-700 font-sans">
            ⌘K
          </kbd>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (query.trim().length >= 2 || showRecent) && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-[rgba(7,14,30,0.96)] backdrop-blur-[20px] border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.45)] overflow-hidden z-50 flex flex-col max-h-[80vh]">
          
          <div className="overflow-y-auto p-2 scrollbar-hide">
            
            {/* Recent Searches */}
            {showRecent && (
              <div className="p-2">
                <p className="px-3 py-2 text-[10px] font-bold tracking-widest text-slate-500 uppercase">Recent Searches</p>
                <div className="flex flex-col gap-1">
                  {recentSearches.map((term, i) => (
                    <button 
                      key={i} 
                      onClick={() => { setQuery(term); inputRef.current?.focus(); }}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group"
                    >
                      <Clock size={14} className="text-slate-500 group-hover:text-slate-300" />
                      <span className="text-sm text-slate-300 group-hover:text-white flex-1">{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {showEmpty && (
              <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-4 border border-white/10 shadow-inner">
                  <Search size={24} className="text-slate-500" />
                </div>
                <h4 className="text-slate-200 font-bold mb-2">No results found</h4>
                <p className="text-sm text-slate-500 max-w-[250px]">
                  No customers, products, or challans match "{query}".
                </p>
              </div>
            )}

            {/* Results list */}
            {hasResults && (
              <div className="flex flex-col gap-4 p-2">
                
                {/* Customers */}
                {results.customers.length > 0 && (
                  <div>
                    <p className="px-3 mb-2 text-[10px] font-bold tracking-widest text-cyan-500 uppercase flex items-center gap-2">
                      <Users size={12} /> Customers
                    </p>
                    <div className="flex flex-col gap-1">
                      {results.customers.map((c) => {
                        const globalIndex = flatResults.indexOf(c);
                        const isSelected = globalIndex === selectedIndex;
                        return (
                          <button
                            key={`c-${c.id}`}
                            onClick={() => handleNavigate(c)}
                            onMouseEnter={() => setSelectedIndex(globalIndex)}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-all text-left ${isSelected ? 'bg-cyan-500/10 border border-cyan-500/20 shadow-[inset_0_0_20px_rgba(6,182,212,0.05)]' : 'border border-transparent hover:bg-white/5'}`}
                          >
                            <div className={`p-2 rounded-lg ${isSelected ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-400'}`}>
                              <Users size={16} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-200'}`}>{c.title}</p>
                              <p className="text-xs text-slate-400 truncate">{c.subtitle}</p>
                            </div>
                            {c.meta1 && (
                              <span className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase tracking-wider ${c.meta1 === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                                {c.meta1}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Products */}
                {results.products.length > 0 && (
                  <div>
                    <p className="px-3 mb-2 text-[10px] font-bold tracking-widest text-emerald-500 uppercase flex items-center gap-2">
                      <Package size={12} /> Products
                    </p>
                    <div className="flex flex-col gap-1">
                      {results.products.map((p) => {
                        const globalIndex = flatResults.indexOf(p);
                        const isSelected = globalIndex === selectedIndex;
                        return (
                          <button
                            key={`p-${p.id}`}
                            onClick={() => handleNavigate(p)}
                            onMouseEnter={() => setSelectedIndex(globalIndex)}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-all text-left ${isSelected ? 'bg-emerald-500/10 border border-emerald-500/20 shadow-[inset_0_0_20px_rgba(16,185,129,0.05)]' : 'border border-transparent hover:bg-white/5'}`}
                          >
                            <div className={`p-2 rounded-lg ${isSelected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                              <Package size={16} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-200'}`}>{p.title}</p>
                              <p className="text-xs text-slate-400 truncate">{p.subtitle}</p>
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className="text-xs font-bold text-slate-300">{p.meta2}</span>
                              <span className="text-[10px] text-emerald-400 font-semibold">{p.meta1}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Challans */}
                {results.challans.length > 0 && (
                  <div>
                    <p className="px-3 mb-2 text-[10px] font-bold tracking-widest text-amber-500 uppercase flex items-center gap-2">
                      <FileText size={12} /> Challans
                    </p>
                    <div className="flex flex-col gap-1">
                      {results.challans.map((c) => {
                        const globalIndex = flatResults.indexOf(c);
                        const isSelected = globalIndex === selectedIndex;
                        return (
                          <button
                            key={`ch-${c.id}`}
                            onClick={() => handleNavigate(c)}
                            onMouseEnter={() => setSelectedIndex(globalIndex)}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-all text-left ${isSelected ? 'bg-amber-500/10 border border-amber-500/20 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]' : 'border border-transparent hover:bg-white/5'}`}
                          >
                            <div className={`p-2 rounded-lg ${isSelected ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'}`}>
                              <FileText size={16} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-200'}`}>{c.title}</p>
                              <p className="text-xs text-slate-400 truncate">{c.subtitle}</p>
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
                                c.meta1 === 'CONFIRMED' ? 'bg-emerald-500/20 text-emerald-400' :
                                c.meta1 === 'DRAFT' ? 'bg-amber-500/20 text-amber-400' :
                                'bg-rose-500/20 text-rose-400'
                              }`}>
                                {c.meta1}
                              </span>
                              <span className="text-[10px] text-slate-500">{c.meta2}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                
              </div>
            )}
          </div>
          
          {/* Footer loading state */}
          {isLoading && (
            <div className="p-3 border-t border-white/5 bg-white/[0.02] flex items-center gap-2 justify-center">
              <Loader2 size={12} className="animate-spin text-indigo-400" />
              <span className="text-xs font-medium text-slate-400">Searching operations...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
