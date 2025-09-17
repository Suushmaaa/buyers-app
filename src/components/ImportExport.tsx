// src/components/ImportExport.tsx
'use client';

import { useState, useRef } from 'react';

interface ImportError {
  row: number;
  errors: string[];
}

interface ImportResult {
  success: boolean;
  message: string;
  errors?: ImportError[];
  importedCount?: number;
  totalRows?: number;
  validRows?: number;
}

interface ImportExportProps {
  onImportComplete?: () => void;
  currentFilters?: Record<string, string>;
}

export default function ImportExport({ onImportComplete, currentFilters = {} }: ImportExportProps) {
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [showImport, setShowImport] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/buyers/import', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      setImportResult(result);

      if (result.success && onImportComplete) {
        onImportComplete();
      }
    } catch (error) {
      console.error('Import error:', error);
      setImportResult({
        success: false,
        message: 'Failed to upload file. Please try again.',
      });
    } finally {
      setImporting(false);
      // Clear the input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExport = async () => {
    setExporting(true);

    try {
      // Build query params from current filters
      const params = new URLSearchParams();
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        }
      });

      const response = await fetch(`/api/buyers/export?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Get the CSV content and download it
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = response.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || 'buyers-export.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export data. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const downloadSampleCSV = () => {
    const sampleData = [
      {
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '9876543210',
        city: 'Chandigarh',
        propertyType: 'Apartment',
        bhk: '3',
        purpose: 'Buy',
        budgetMin: '5000000',
        budgetMax: '8000000',
        timeline: '0-3m',
        source: 'Website',
        notes: 'Looking for a spacious apartment',
        tags: 'premium, urgent',
        status: 'New'
      },
      {
        fullName: 'Jane Smith',
        email: 'jane@example.com',
        phone: '9876543211',
        city: 'Mohali',
        propertyType: 'Villa',
        bhk: '4',
        purpose: 'Buy',
        budgetMin: '10000000',
        budgetMax: '15000000',
        timeline: '3-6m',
        source: 'Referral',
        notes: 'Prefers corner plot',
        tags: 'investor',
        status: 'Qualified'
      }
    ];

    const csv = [
      'fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status',
      ...sampleData.map(row => 
        Object.values(row).map(value => `"${value}"`).join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sample-buyers-import.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
      {/* Export Button */}
      <button
        onClick={handleExport}
        disabled={exporting}
        className="btn"
        style={{ background: '#28a745' }}
      >
        {exporting ? 'Exporting...' : 'Export CSV'}
      </button>

      {/* Import Button */}
      <button
        onClick={() => setShowImport(!showImport)}
        className="btn"
        style={{ background: '#17a2b8' }}
      >
        Import CSV
      </button>

      {/* Import Section */}
      {showImport && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          background: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{ 
            background: 'white', 
            padding: '30px', 
            borderRadius: '8px', 
            maxWidth: '600px', 
            width: '90%', 
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>Import Buyers from CSV</h3>
              <button 
                onClick={() => {
                  setShowImport(false);
                  setImportResult(null);
                }}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '4px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>CSV Format Requirements:</h4>
              <ul style={{ margin: '0', paddingLeft: '20px', fontSize: '14px', color: '#666' }}>
                <li>Maximum 200 rows per import</li>
                <li>Required columns: fullName, phone, city, propertyType, purpose, timeline, source</li>
                <li>BHK is required for Apartment and Villa properties</li>
                <li>Budget fields should be numeric (without currency symbols)</li>
                <li>Tags should be comma-separated within the tags column</li>
              </ul>
              
              <button
                onClick={downloadSampleCSV}
                className="btn"
                style={{ marginTop: '10px', fontSize: '14px', padding: '8px 16px' }}
              >
                Download Sample CSV
              </button>
            </div>

            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                Choose CSV File
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={importing}
                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>

            {importing && (
              <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
                <div>Processing CSV file...</div>
                <div style={{ marginTop: '10px' }}>This may take a few moments for large files.</div>
              </div>
            )}

            {importResult && (
              <div style={{ 
                marginTop: '20px', 
                padding: '15px', 
                borderRadius: '4px',
                background: importResult.success ? '#d4edda' : '#f8d7da',
                border: importResult.success ? '1px solid #c3e6cb' : '1px solid #f5c6cb'
              }}>
                <h4 style={{ 
                  margin: '0 0 10px 0', 
                  color: importResult.success ? '#155724' : '#721c24',
                  fontSize: '16px'
                }}>
                  {importResult.success ? '✓ Import Successful' : '⚠ Import Issues'}
                </h4>
                
                <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}>
                  {importResult.message}
                </p>

                {importResult.importedCount !== undefined && (
                  <p style={{ margin: '0', fontSize: '14px' }}>
                    <strong>Imported:</strong> {importResult.importedCount} buyers
                  </p>
                )}

                {importResult.errors && importResult.errors.length > 0 && (
                  <div style={{ marginTop: '15px' }}>
                    <h5 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#721c24' }}>
                      Validation Errors:
                    </h5>
                    <div style={{ maxHeight: '200px', overflow: 'auto' }}>
                      {importResult.errors.map((error, index) => (
                        <div key={index} style={{ 
                          marginBottom: '8px', 
                          fontSize: '13px',
                          padding: '8px',
                          background: 'rgba(255,255,255,0.5)',
                          borderRadius: '3px'
                        }}>
                          <strong>Row {error.row}:</strong>
                          <ul style={{ margin: '5px 0 0 0', paddingLeft: '15px' }}>
                            {error.errors.map((err, i) => (
                              <li key={i}>{err}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}