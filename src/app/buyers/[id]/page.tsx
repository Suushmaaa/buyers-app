// src/app/buyers/[id]/page.tsx
'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface BuyerDetail {
  id: string;
  fullName: string;
  email: string | null;
  phone: string;
  city: string;
  propertyType: string;
  bhk: string | null;
  purpose: string;
  budgetMin: number | null;
  budgetMax: number | null;
  timeline: string;
  source: string;
  status: string;
  notes: string | null;
  tags: string[] | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  history: Array<{
    id: string;
    changedAt: string;
    diff: any;
    changedByName: string | null;
    changedByEmail: string | null;
  }>;
}

export default function BuyerDetailPage({ params }: { params: Promise<{ id: string }> }) {

  const router = useRouter();
  const [buyer, setBuyer] = useState<BuyerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
    const unwrappedParams = use(params);
  const buyerId = unwrappedParams.id;

  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    propertyType: '',
    bhk: '',
    purpose: '',
    budgetMin: '',
    budgetMax: '',
    timeline: '',
    source: '',
    status: '',
    notes: '',
    tags: '',
  });

  // Fetch buyer data
  useEffect(() => {
    fetchBuyer();
  }, [buyerId]);

  const fetchBuyer = async () => {
    try {
      const response = await fetch(`/api/buyers/${buyerId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          router.push('/buyers');
          return;
        }
        throw new Error('Failed to fetch buyer');
      }

      const data = await response.json();
      setBuyer(data);
      
      // Populate form data
      setFormData({
        fullName: data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        city: data.city || '',
        propertyType: data.propertyType || '',
        bhk: data.bhk || '',
        purpose: data.purpose || '',
        budgetMin: data.budgetMin ? data.budgetMin.toString() : '',
        budgetMax: data.budgetMax ? data.budgetMax.toString() : '',
        timeline: data.timeline || '',
        source: data.source || '',
        status: data.status || '',
        notes: data.notes || '',
        tags: data.tags ? data.tags.join(', ') : '',
      });
    } catch (error) {
      console.error('Error fetching buyer:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setErrors({});

    try {
      // Prepare data
      const submitData = {
        id: buyer?.id,
        updatedAt: buyer ? new Date(buyer.updatedAt) : new Date(),
        fullName: formData.fullName,
        email: formData.email || null,
        phone: formData.phone,
        city: formData.city,
        propertyType: formData.propertyType,
        bhk: ['Apartment', 'Villa'].includes(formData.propertyType) ? formData.bhk : null,
        purpose: formData.purpose,
        budgetMin: formData.budgetMin ? parseInt(formData.budgetMin) : null,
        budgetMax: formData.budgetMax ? parseInt(formData.budgetMax) : null,
        timeline: formData.timeline,
        source: formData.source,
        status: formData.status,
        notes: formData.notes || null,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
      };

      const response = await fetch(`/api/buyers/${buyerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          // Concurrency conflict
          alert('This record has been modified by another user. The page will refresh with the latest data.');
          fetchBuyer();
          setEditing(false);
          return;
        }
        if (errorData.error && typeof errorData.error === 'object') {
          setErrors(errorData.error);
        } else {
          throw new Error(errorData.error || 'Failed to update buyer');
        }
        return;
      }

      // Success
      setEditing(false);
      fetchBuyer(); // Refresh data
    } catch (error) {
      console.error('Error updating buyer:', error);
      setErrors({ general: error instanceof Error ? error.message : 'Failed to update buyer' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this buyer? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/buyers/${buyerId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete buyer');
      }

      router.push('/buyers');
    } catch (error) {
      console.error('Error deleting buyer:', error);
      alert('Failed to delete buyer. Please try again.');
    }
  };

  const formatBudget = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Not specified';
    if (min && max) return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`;
    if (min) return `₹${min.toLocaleString()}+`;
    if (max) return `Up to ₹${max.toLocaleString()}`;
    return 'Not specified';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN');
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div>Loading buyer details...</div>
      </div>
    );
  }

  if (!buyer) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div>Buyer not found</div>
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
            <div style={{ display: 'flex', gap: '10px' }}>
              <Link href="/buyers" className="btn">
                ← Back to List
              </Link>
              {!editing && (
                <button onClick={() => setEditing(true)} className="btn">
                  Edit
                </button>
              )}
              {editing && (
                <>
                  <button onClick={() => setEditing(false)} className="btn" style={{ background: '#6c757d' }}>
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn btn-green">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="main-content">
        <div className="container">
          <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gap: '20px' }}>
            
            {/* Buyer Details */}
            <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: '600', margin: 0 }}>
                  {editing ? 'Edit Buyer' : 'Buyer Details'}
                </h2>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <span style={{ 
                    padding: '6px 12px', 
                    borderRadius: '15px', 
                    fontSize: '14px', 
                    fontWeight: '500',
                    background: buyer.status === 'New' ? '#e3f2fd' : 
                               buyer.status === 'Converted' ? '#e8f5e8' : '#fff3cd',
                    color: buyer.status === 'New' ? '#1565c0' : 
                           buyer.status === 'Converted' ? '#2e7d32' : '#856404'
                  }}>
                    {buyer.status}
                  </span>
                  
                  {!editing && (
                    <button onClick={handleDelete} className="btn btn-red" style={{ fontSize: '14px', padding: '8px 16px' }}>
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {errors.general && (
                <div style={{ background: '#fee', color: '#c33', padding: '15px', borderRadius: '4px', marginBottom: '20px', border: '1px solid #fcc' }}>
                  {errors.general}
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                {/* Basic Info */}
                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Full Name *</label>
                  {editing ? (
                    <input
                      type="text"
                      name="fullName"
                      className="form-control"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                    />
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.fullName}</div>
                  )}
                  {errors.fullName && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.fullName}</div>}
                </div>

                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Email</label>
                  {editing ? (
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.email || 'Not provided'}</div>
                  )}
                </div>

                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Phone *</label>
                  {editing ? (
                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                    />
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.phone}</div>
                  )}
                  {errors.phone && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.phone}</div>}
                </div>

                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>City</label>
                  {editing ? (
                    <select name="city" className="form-control" value={formData.city} onChange={handleInputChange}>
                      <option value="Chandigarh">Chandigarh</option>
                      <option value="Mohali">Mohali</option>
                      <option value="Zirakpur">Zirakpur</option>
                      <option value="Panchkula">Panchkula</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.city}</div>
                  )}
                </div>

                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Property Type</label>
                  {editing ? (
                    <select name="propertyType" className="form-control" value={formData.propertyType} onChange={handleInputChange}>
                      <option value="Apartment">Apartment</option>
                      <option value="Villa">Villa</option>
                      <option value="Plot">Plot</option>
                      <option value="Office">Office</option>
                      <option value="Retail">Retail</option>
                    </select>
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.propertyType}</div>
                  )}
                </div>

                {(['Apartment', 'Villa'].includes(editing ? formData.propertyType : buyer.propertyType)) && (
                  <div className="form-group">
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>BHK</label>
                    {editing ? (
                      <select name="bhk" className="form-control" value={formData.bhk} onChange={handleInputChange}>
                        <option value="1">1 BHK</option>
                        <option value="2">2 BHK</option>
                        <option value="3">3 BHK</option>
                        <option value="4">4 BHK</option>
                        <option value="Studio">Studio</option>
                      </select>
                    ) : (
                      <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.bhk} BHK</div>
                    )}
                  </div>
                )}

                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Purpose</label>
                  {editing ? (
                    <select name="purpose" className="form-control" value={formData.purpose} onChange={handleInputChange}>
                      <option value="Buy">Buy</option>
                      <option value="Rent">Rent</option>
                    </select>
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.purpose}</div>
                  )}
                </div>

                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Timeline</label>
                  {editing ? (
                    <select name="timeline" className="form-control" value={formData.timeline} onChange={handleInputChange}>
                      <option value="0-3m">0-3 months</option>
                      <option value="3-6m">3-6 months</option>
                      <option value=">6m">More than 6 months</option>
                      <option value="Exploring">Just exploring</option>
                    </select>
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.timeline}</div>
                  )}
                </div>

                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Source</label>
                  {editing ? (
                    <select name="source" className="form-control" value={formData.source} onChange={handleInputChange}>
                      <option value="Website">Website</option>
                      <option value="Referral">Referral</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Call">Phone Call</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.source}</div>
                  )}
                </div>

                <div className="form-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Status</label>
                  {editing ? (
                    <select name="status" className="form-control" value={formData.status} onChange={handleInputChange}>
                      <option value="New">New</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Visited">Visited</option>
                      <option value="Negotiation">Negotiation</option>
                      <option value="Converted">Converted</option>
                      <option value="Dropped">Dropped</option>
                    </select>
                  ) : (
                    <div style={{ padding: '10px 0', fontSize: '16px' }}>{buyer.status}</div>
                  )}
                </div>
              </div>

              {/* Budget - Full Width */}
              <div className="form-group" style={{ marginTop: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Budget Range</label>
                {editing ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div>
                      <label style={{ fontSize: '14px', marginBottom: '5px', display: 'block' }}>Min (₹)</label>
                      <input
                        type="number"
                        name="budgetMin"
                        className="form-control"
                        value={formData.budgetMin}
                        onChange={handleInputChange}
                        placeholder="e.g., 5000000"
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '14px', marginBottom: '5px', display: 'block' }}>Max (₹)</label>
                      <input
                        type="number"
                        name="budgetMax"
                        className="form-control"
                        value={formData.budgetMax}
                        onChange={handleInputChange}
                        placeholder="e.g., 8000000"
                      />
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '10px 0', fontSize: '16px' }}>{formatBudget(buyer.budgetMin, buyer.budgetMax)}</div>
                )}
              </div>

              {/* Notes - Full Width */}
              <div className="form-group" style={{ marginTop: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Notes</label>
                {editing ? (
                  <textarea
                    name="notes"
                    className="form-control"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Additional notes or requirements..."
                  />
                ) : (
                  <div style={{ padding: '10px 0', fontSize: '16px', whiteSpace: 'pre-wrap' }}>
                    {buyer.notes || 'No notes'}
                  </div>
                )}
              </div>

              {/* Tags - Full Width */}
              <div className="form-group" style={{ marginTop: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Tags</label>
                {editing ? (
                  <input
                    type="text"
                    name="tags"
                    className="form-control"
                    value={formData.tags}
                    onChange={handleInputChange}
                    placeholder="e.g., premium, urgent, investor (comma-separated)"
                  />
                ) : (
                  <div style={{ padding: '10px 0', fontSize: '16px' }}>
                    {buyer.tags && buyer.tags.length > 0 ? (
                      buyer.tags.map((tag, index) => (
                        <span key={index} style={{
                          display: 'inline-block',
                          background: '#e9ecef',
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '14px',
                          marginRight: '8px',
                          marginBottom: '4px'
                        }}>
                          {tag}
                        </span>
                      ))
                    ) : (
                      'No tags'
                    )}
                  </div>
                )}
              </div>

              {/* Metadata */}
              <div style={{ marginTop: '30px', padding: '15px', background: '#f8f9fa', borderRadius: '4px' }}>
                <div style={{ fontSize: '14px', color: '#666' }}>
                  <div><strong>Created:</strong> {formatDate(buyer.createdAt)}</div>
                  <div><strong>Last Updated:</strong> {formatDate(buyer.updatedAt)}</div>
                </div>
              </div>
            </div>

            {/* History */}
            {buyer.history && buyer.history.length > 0 && (
              <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: '600' }}>Recent Changes</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {buyer.history.map((change) => (
                    <div key={change.id} style={{ padding: '15px', border: '1px solid #eee', borderRadius: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span style={{ fontWeight: '500', fontSize: '14px' }}>
                          {change.changedByEmail || 'System'}
                        </span>
                        <span style={{ fontSize: '14px', color: '#666' }}>
                          {formatDate(change.changedAt)}
                        </span>
                      </div>
                      
                      <div style={{ fontSize: '14px', color: '#666' }}>
                        {change.diff.action === 'created' ? (
                          <span>Created buyer record</span>
                        ) : change.diff.action === 'updated' && change.diff.changes ? (
                          <div>
                            Updated fields: {Object.keys(change.diff.changes).join(', ')}
                          </div>
                        ) : (
                          <span>Modified buyer record</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}