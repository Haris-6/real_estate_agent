'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { PendingRecord } from '@/lib/types';
import Link from 'next/link';

/**
 * RecordList Component
 *
 * Displays list of pending records waiting for approval.
 * Shows summary information and links to detail view.
 */
export function RecordList() {
  const [records, setRecords] = useState<PendingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.getPendingRecords();

      if (Array.isArray(response)) {
        setRecords(response);
        setError(null);
      } else if (response.error) {
        setError(response.error);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch records';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
    const interval = setInterval(fetchRecords, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [fetchRecords]);

  const filteredRecords = records.filter(record => {
    if (filter === 'all') return true;
    return record.approval_status === filter;
  });

  const getDepartmentColor = (dept: string): string => {
    const colors: Record<string, string> = {
      Sales: 'bg-blue-100 text-blue-800',
      Finance: 'bg-green-100 text-green-800',
      Recovery: 'bg-red-100 text-red-800',
      CustomerService: 'bg-yellow-100 text-yellow-800',
      Marketing: 'bg-purple-100 text-purple-800',
      FileTransfer: 'bg-gray-100 text-gray-800',
    };
    return colors[dept] || 'bg-gray-100 text-gray-800';
  };

  const getStatusBadge = (status: string): string => {
    const badges: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading && records.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin">⏳ Loading records...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold">Pending Records</h1>
        <button
          onClick={fetchRecords}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 font-medium ${
              filter === f
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === 'all' && ` (${records.length})`}
            {f === 'pending' && ` (${records.filter(r => r.approval_status === 'pending').length})`}
            {f === 'approved' && ` (${records.filter(r => r.approval_status === 'approved').length})`}
            {f === 'rejected' && ` (${records.filter(r => r.approval_status === 'rejected').length})`}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-md mb-6">
          {error}
        </div>
      )}

      {filteredRecords.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">No records found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredRecords.map((record) => (
            <Link
              key={record.id}
              href={`/records/${record.id}`}
              className="block p-4 bg-white rounded-lg shadow hover:shadow-lg transition-shadow border border-gray-200"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {record.customer_name || 'Unknown Customer'}
                  </h2>
                  <p className="text-sm text-gray-600">{record.phone}</p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDepartmentColor(record.department)}`}>
                    {record.department}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(record.approval_status)}`}>
                    {record.approval_status.charAt(0).toUpperCase() + record.approval_status.slice(1)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                {record.plot_id && (
                  <div>
                    <span className="text-gray-600">Plot:</span>
                    <p className="font-medium">{record.plot_id}</p>
                  </div>
                )}
                {record.amount && (
                  <div>
                    <span className="text-gray-600">Amount:</span>
                    <p className="font-medium">Rs {record.amount.toLocaleString()}</p>
                  </div>
                )}
              </div>

              {record.action_type && (
                <p className="text-sm text-gray-600">
                  Action: <span className="font-medium">{record.action_type}</span>
                </p>
              )}

              {record.confidence_score && (
                <p className="text-xs text-gray-500 mt-2">
                  Confidence: {(record.confidence_score * 100).toFixed(1)}%
                </p>
              )}

              <p className="text-xs text-gray-500 mt-2">
                Created: {new Date(record.created_at).toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default RecordList;
