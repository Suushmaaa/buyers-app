// src/app/buyers/new/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewBuyerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: 'Chandigarh',
    propertyType: 'Apartment',
    bhk: '2',
    purpose: 'Buy',
    budgetMin: '',
    budgetMax: '',
    timeline: '0-3m',
    source: 'Website',
    notes: '',
    tags: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      // Prepare data
      const submitData = {
        ...formData,
        budgetMin: formData.budgetMin ? parseInt(formData.budgetMin) : null,
        budgetMax: formData.budgetMax ? parseInt(formData.budgetMax) : null,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
        bhk: ['Apartment', 'Villa'].includes(formData.propertyType) ? formData.bhk : undefined,
      };

      const response = await fetch('/api/buyers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
         credentials: 'include',
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (errorData.error && typeof errorData.error === 'object') {
          setErrors(errorData.error);
        } else {
          throw new Error(errorData.error || 'Failed to create buyer');
        }
        return;
      }

      // Success - redirect to buyers list
      router.push('/buyers');
    } catch (error) {
      console.error('Error creating buyer:', error);
      setErrors({ general: error instanceof Error ? error.message : 'Failed to create buyer' });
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

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <nav className="navbar">
        <div className="container">
          <div className="navbar-content">
            <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h1 style={{ fontSize: '24px', fontWeight: '600' }}>Buyer Leads</h1>
            </Link>
            <Link href="/buyers" className="btn">
              ← Back to List
            </Link>
          </div>
        </div>
      </nav>

      <div className="main-content">
        <div className="container">
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h2 style={{ marginBottom: '30px', fontSize: '24px', fontWeight: '600' }}>Add New Buyer</h2>

              {errors.general && (
                <div style={{ background: '#fee', color: '#c33', padding: '15px', borderRadius: '4px', marginBottom: '20px', border: '1px solid #fcc' }}>
                  {errors.general}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                  {/* Full Name */}
                  <div className="form-group">
                    <label htmlFor="fullName" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      className="form-control"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                    />
                    {errors.fullName && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.fullName}</div>}
                  </div>

                  {/* Email */}
                  <div className="form-group">
                    <label htmlFor="email" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="form-control"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                    {errors.email && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.email}</div>}
                  </div>

                  {/* Phone */}
                  <div className="form-group">
                    <label htmlFor="phone" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Phone *
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      className="form-control"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="10-15 digits"
                      required
                    />
                    {errors.phone && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.phone}</div>}
                  </div>

                  {/* City */}
                  <div className="form-group">
                    <label htmlFor="city" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      City *
                    </label>
                    <select
                      id="city"
                      name="city"
                      className="form-control"
                      value={formData.city}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Chandigarh">Chandigarh</option>
                      <option value="Mohali">Mohali</option>
                      <option value="Zirakpur">Zirakpur</option>
                      <option value="Panchkula">Panchkula</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Property Type */}
                  <div className="form-group">
                    <label htmlFor="propertyType" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Property Type *
                    </label>
                    <select
                      id="propertyType"
                      name="propertyType"
                      className="form-control"
                      value={formData.propertyType}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Apartment">Apartment</option>
                      <option value="Villa">Villa</option>
                      <option value="Plot">Plot</option>
                      <option value="Office">Office</option>
                      <option value="Retail">Retail</option>
                    </select>
                  </div>

                  {/* BHK - Only for Apartment/Villa */}
                  {['Apartment', 'Villa'].includes(formData.propertyType) && (
                    <div className="form-group">
                      <label htmlFor="bhk" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                        BHK *
                      </label>
                      <select
                        id="bhk"
                        name="bhk"
                        className="form-control"
                        value={formData.bhk}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="1">1 BHK</option>
                        <option value="2">2 BHK</option>
                        <option value="3">3 BHK</option>
                        <option value="4">4 BHK</option>
                        <option value="Studio">Studio</option>
                      </select>
                      {errors.bhk && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.bhk}</div>}
                    </div>
                  )}

                  {/* Purpose */}
                  <div className="form-group">
                    <label htmlFor="purpose" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Purpose *
                    </label>
                    <select
                      id="purpose"
                      name="purpose"
                      className="form-control"
                      value={formData.purpose}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Buy">Buy</option>
                      <option value="Rent">Rent</option>
                    </select>
                  </div>

                  {/* Budget Min */}
                  <div className="form-group">
                    <label htmlFor="budgetMin" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Budget Min (₹)
                    </label>
                    <input
                      type="number"
                      id="budgetMin"
                      name="budgetMin"
                      className="form-control"
                      value={formData.budgetMin}
                      onChange={handleInputChange}
                      placeholder="e.g., 5000000"
                      min="0"
                    />
                    {errors.budgetMin && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.budgetMin}</div>}
                  </div>

                  {/* Budget Max */}
                  <div className="form-group">
                    <label htmlFor="budgetMax" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Budget Max (₹)
                    </label>
                    <input
                      type="number"
                      id="budgetMax"
                      name="budgetMax"
                      className="form-control"
                      value={formData.budgetMax}
                      onChange={handleInputChange}
                      placeholder="e.g., 8000000"
                      min="0"
                    />
                    {errors.budgetMax && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.budgetMax}</div>}
                  </div>

                  {/* Timeline */}
                  <div className="form-group">
                    <label htmlFor="timeline" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Timeline *
                    </label>
                    <select
                      id="timeline"
                      name="timeline"
                      className="form-control"
                      value={formData.timeline}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="0-3m">0-3 months</option>
                      <option value="3-6m">3-6 months</option>
                      <option value=">6m">More than 6 months</option>
                      <option value="Exploring">Just exploring</option>
                    </select>
                  </div>

                  {/* Source */}
                  <div className="form-group">
                    <label htmlFor="source" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                      Source *
                    </label>
                    <select
                      id="source"
                      name="source"
                      className="form-control"
                      value={formData.source}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Website">Website</option>
                      <option value="Referral">Referral</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Call">Phone Call</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Notes - Full Width */}
                <div className="form-group" style={{ marginTop: '20px' }}>
                  <label htmlFor="notes" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                    Notes
                  </label>
                  <textarea
                    id="notes"
                    name="notes"
                    className="form-control"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    placeholder="Additional notes or requirements..."
                    maxLength={1000}
                  />
                  <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                    {formData.notes.length}/1000 characters
                  </div>
                  {errors.notes && <div style={{ color: '#c33', fontSize: '14px', marginTop: '5px' }}>{errors.notes}</div>}
                </div>

                {/* Tags - Full Width */}
                <div className="form-group" style={{ marginTop: '20px' }}>
                  <label htmlFor="tags" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                    Tags
                  </label>
                  <input
                    type="text"
                    id="tags"
                    name="tags"
                    className="form-control"
                    value={formData.tags}
                    onChange={handleInputChange}
                    placeholder="e.g., premium, urgent, investor (comma-separated)"
                  />
                  <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                    Separate multiple tags with commas
                  </div>
                </div>

                {/* Submit Buttons */}
                <div style={{ marginTop: '30px', display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                  <Link href="/buyers" className="btn" style={{ background: '#6c757d', textDecoration: 'none' }}>
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-green"
                    style={{ minWidth: '120px' }}
                  >
                    {loading ? 'Creating...' : 'Create Buyer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}