// src/app/buyers/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ImportExport from '@/components/ImportExport';
import { BuyerFilters } from '@/lib/validations';

interface Buyer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  propertyType: string;
  budgetMin: number | null;
  budgetMax: number | null;
  timeline: string;
  status: string;
  updatedAt: string;
}

interface BuyersResponse {
  data: Buyer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function BuyersPage() {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [filters, setFilters] = useState({
    search: '',
    city: '',
    propertyType: '',
    status: '',
    timeline: '',
  });
  
  const searchParams = useSearchParams();
  const router = useRouter();

  // Debounced search
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useMemo(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchTerm }));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    return debouncedSearch;
  }, [debouncedSearch]);

  // Fetch buyers
  const fetchBuyers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (filters.search) params.set('search', filters.search);
      if (filters.city) params.set('city', filters.city);
      if (filters.propertyType) params.set('propertyType', filters.propertyType);
      if (filters.status) params.set('status', filters.status);
      if (filters.timeline) params.set('timeline', filters.timeline);
      
      const page = parseInt(searchParams.get('page') || '1');
      params.set('page', page.toString());
      params.set('limit', '10');

      const response = await fetch(`/api/buyers?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch buyers');
      }

      const data: BuyersResponse = await response.json();
      setBuyers(data.data);
      setPagination(data.pagination);
    } catch (error) {
      console.error('Error fetching buyers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuyers();
  }, [filters, searchParams]);

  // Update URL when filters change
  const updateURL = (newFilters: Partial<typeof filters>) => {
    const params = new URLSearchParams();
    const updatedFilters = { ...filters, ...newFilters };
    
    Object.entries(updatedFilters).forEach(([key, value]) => {
      if (value && key !== 'search') {
        params.set(key, value);
      }
    });
    
    params.set('page', '1'); // Reset to page 1 when filtering
    router.push(`/buyers?${params.toString()}`);
  };

  const formatBudget = (min: number | null, max: number | null) => {
    if (!min && !max) return '-';
    if (min && max) return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`;
    if (min) return `₹${min.toLocaleString()}+`;
    if (max) return `Up to ₹${max.toLocaleString()}`;
    return '-';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  if (loading && buyers.length === 0) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <nav className="navbar">
        <div className="container">
          <div className="navbar-content">
            <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h1 style={{ fontSize: '24px', fontWeight: '600' }}>Buyer Leads</h1>
            </Link>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <ImportExport 
                onImportComplete={fetchBuyers}
                currentFilters={filters}
              />
              <Link href="/buyers/new" className="btn btn-green">
                Add New Buyer
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="main-content">
        <div className="container">
          {/* Filters */}
          <div style={{ background: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: '600' }}>Filters & Search</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Search</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by name, phone, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>City</label>
                <select
                  className="form-control"
                  value={filters.city}
                  onChange={(e) => updateURL({ city: e.target.value })}
                >
                  <option value="">All Cities</option>
                  <option value="Chandigarh">Chandigarh</option>
                  <option value="Mohali">Mohali</option>
                  <option value="Zirakpur">Zirakpur</option>
                  <option value="Panchkula">Panchkula</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Property Type</label>
                <select
                  className="form-control"
                  value={filters.propertyType}
                  onChange={(e) => updateURL({ propertyType: e.target.value })}
                >
                  <option value="">All Types</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa</option>
                  <option value="Plot">Plot</option>
                  <option value="Office">Office</option>
                  <option value="Retail">Retail</option>
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Status</label>
                <select
                  className="form-control"
                  value={filters.status}
                  onChange={(e) => updateURL({ status: e.target.value })}
                >
                  <option value="">All Status</option>
                  <option value="New">New</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Visited">Visited</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Converted">Converted</option>
                  <option value="Dropped">Dropped</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results */}
          <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #eee' }}>
              <h3 style={{ margin: 0, fontSize: '18px' }}>
                Buyers ({pagination.total} total)
              </h3>
            </div>
            
            {buyers.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                No buyers found. <Link href="/buyers/new" style={{ color: '#007bff' }}>Add the first one!</Link>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8f9fa' }}>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Phone</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>City</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Property</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Budget</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Timeline</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Status</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Updated</th>
                      <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #dee2e6' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {buyers.map((buyer) => (
                      <tr key={buyer.id} style={{ borderBottom: '1px solid #f8f9fa' }}>
                        <td style={{ padding: '12px' }}>
                          <div>
                            <div style={{ fontWeight: '500' }}>{buyer.fullName}</div>
                            {buyer.email && <div style={{ fontSize: '12px', color: '#666' }}>{buyer.email}</div>}
                          </div>
                        </td>
                        <td style={{ padding: '12px' }}>{buyer.phone}</td>
                        <td style={{ padding: '12px' }}>{buyer.city}</td>
                        <td style={{ padding: '12px' }}>{buyer.propertyType}</td>
                        <td style={{ padding: '12px' }}>{formatBudget(buyer.budgetMin, buyer.budgetMax)}</td>
                        <td style={{ padding: '12px' }}>{buyer.timeline}</td>
                        <td style={{ padding: '12px' }}>
                          <span style={{ 
                            padding: '4px 8px', 
                            borderRadius: '12px', 
                            fontSize: '12px',
                            background: buyer.status === 'New' ? '#e3f2fd' : 
                                       buyer.status === 'Converted' ? '#e8f5e8' : '#fff3cd',
                            color: buyer.status === 'New' ? '#1565c0' : 
                                   buyer.status === 'Converted' ? '#2e7d32' : '#856404'
                          }}>
                            {buyer.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px', fontSize: '14px', color: '#666' }}>
                          {formatDate(buyer.updatedAt)}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <Link 
                            href={`/buyers/${buyer.id}`} 
                            style={{ color: '#007bff', textDecoration: 'none', fontSize: '14px' }}
                          >
                            View/Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div style={{ padding: '20px', display: 'flex', justifyContent: 'center', gap: '10px', alignItems: 'center' }}>
                <Link
                  href={`/buyers?page=${Math.max(1, pagination.page - 1)}`}
                  className={pagination.page === 1 ? 'btn' : 'btn'}
                  style={{ opacity: pagination.page === 1 ? 0.5 : 1, pointerEvents: pagination.page === 1 ? 'none' : 'auto' }}
                >
                  Previous
                </Link>
                
                <span style={{ margin: '0 20px' }}>
                  Page {pagination.page} of {pagination.pages}
                </span>
                
                <Link
                  href={`/buyers?page=${Math.min(pagination.pages, pagination.page + 1)}`}
                  className="btn"
                  style={{ opacity: pagination.page >= pagination.pages ? 0.5 : 1, pointerEvents: pagination.page >= pagination.pages ? 'none' : 'auto' }}
                >
                  Next
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}