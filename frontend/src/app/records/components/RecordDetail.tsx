'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { PendingRecord, RecordDetailState } from '@/lib/types';
import ApprovalForm from './ApprovalForm';
import { useRouter } from 'next/navigation';

interface RecordDetailProps {
  recordId: string;
}

/**
 * RecordDetail Component
 *
 * Shows full record details with ability to edit and approve/reject.
 * Handles data loading, editing state, and submission.
 */
export function RecordDetail({ recordId }: RecordDetailProps) {
  const router = useRouter();
  const [state, setState] = useState<RecordDetailState>({
    record: null,
    loading: true,
    submitting: false,
    status: null,
    editedData: {},
  });

  const fetchRecord = useCallback(async () => {
    try {
      const response = await apiClient.getRecord(recordId);

      if (response.error) {
        setState(prev => ({
          ...prev,
          status: { type: 'error', message: response.error },
          loading: false,
        }));
        return;
      }

      setState(prev => ({
        ...prev,
        record: response,
        loading: false,
        editedData: {},
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch record';
      setState(prev => ({
        ...prev,
        status: { type: 'error', message: errorMessage },
        loading: false,
      }));
    }
  }, [recordId]);

  useEffect(() => {
    fetchRecord();
  }, [fetchRecord]);

  const handleEdit = useCallback(
    (field: keyof PendingRecord, value: unknown) => {
      setState(prev => ({
        ...prev,
        editedData: {
          ...prev.editedData,
          [field]: value,
        },
      }));
    },
    []
  );

  const handleApprove = useCallback(
    async (notes: string) => {
      if (!state.record) return;

      setState(prev => ({ ...prev, submitting: true }));

      try {
        const response = await apiClient.approveRecord(state.record.id, notes);

        if (response.error) {
          setState(prev => ({
            ...prev,
            status: { type: 'error', message: response.error },
            submitting: false,
          }));
          return;
        }

        setState(prev => ({
          ...prev,
          status: { type: 'success', message: 'Record approved successfully' },
          submitting: false,
        }));

        // Redirect after success
        setTimeout(() => {
          router.push('/records');
        }, 1500);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to approve';
        setState(prev => ({
          ...prev,
          status: { type: 'error', message: errorMessage },
          submitting: false,
        }));
      }
    },
    [state.record, router]
  );

  const handleReject = useCallback(
    async (reason: string) => {
      if (!state.record) return;

      setState(prev => ({ ...prev, submitting: true }));

      try {
        const response = await apiClient.rejectRecord(state.record.id, reason);

        if (response.error) {
          setState(prev => ({
            ...prev,
            status: { type: 'error', message: response.error },
            submitting: false,
          }));
          return;
        }

        setState(prev => ({
          ...prev,
          status: { type: 'success', message: 'Record rejected' },
          submitting: false,
        }));

        setTimeout(() => {
          router.push('/records');
        }, 1500);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to reject';
        setState(prev => ({
          ...prev,
          status: { type: 'error', message: errorMessage },
          submitting: false,
        }));
      }
    },
    [state.record, router]
  );

  if (state.loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin">⏳ Loading record details...</div>
      </div>
    );
  }

  if (!state.record) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-red-100 text-red-800 p-4 rounded-md">
          Record not found
        </div>
      </div>
    );
  }

  const record = state.record;
  const isApproved = record.approval_status === 'approved';

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800 mb-4"
        >
          ← Back to Records
        </button>
        <h1 className="text-3xl font-bold">{record.customer_name || 'Unknown'}</h1>
      </div>

      {state.status && (
        <div
          className={`mb-6 p-4 rounded-md ${
            state.status.type === 'success'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
          role="alert"
        >
          {state.status.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Record Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 text-sm">Department</p>
                <p className="font-semibold">{record.department}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Status</p>
                <p className="font-semibold capitalize">{record.approval_status}</p>
              </div>
              {record.plot_id && (
                <div>
                  <p className="text-gray-600 text-sm">Plot ID</p>
                  <p className="font-semibold">{record.plot_id}</p>
                </div>
              )}
              {record.amount && (
                <div>
                  <p className="text-gray-600 text-sm">Amount</p>
                  <p className="font-semibold">Rs {record.amount.toLocaleString()}</p>
                </div>
              )}
              {record.phone && (
                <div className="col-span-2">
                  <p className="text-gray-600 text-sm">Phone</p>
                  <p className="font-semibold">{record.phone}</p>
                </div>
              )}
              {record.action_type && (
                <div className="col-span-2">
                  <p className="text-gray-600 text-sm">Action Type</p>
                  <p className="font-semibold">{record.action_type}</p>
                </div>
              )}
            </div>
          </div>

          {/* AI Confidence */}
          {record.confidence_score && (
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold mb-3">AI Processing</h3>
              <div>
                <p className="text-sm text-gray-600">Confidence Score</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-full rounded-full ${
                        record.confidence_score > 0.8
                          ? 'bg-green-500'
                          : record.confidence_score > 0.6
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${record.confidence_score * 100}%` }}
                    />
                  </div>
                  <span className="font-semibold">
                    {(record.confidence_score * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Clarification Note */}
          {record.needs_clarification && record.clarification_question && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-semibold text-yellow-900 mb-2">⚠️ Clarification Needed</h3>
              <p className="text-yellow-800">{record.clarification_question}</p>
            </div>
          )}
        </div>

        {/* Approval Panel */}
        <div className="lg:col-span-1">
          {!isApproved ? (
            <ApprovalForm
              recordId={record.id}
              onApprove={handleApprove}
              onReject={handleReject}
              submitting={state.submitting}
            />
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h3 className="font-semibold text-green-900 mb-2">✅ Approved</h3>
              <p className="text-sm text-green-800">
                This record has been approved and processed.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div className="mt-6 text-xs text-gray-500 bg-gray-50 p-4 rounded">
        <p>ID: {record.id}</p>
        <p>Created: {new Date(record.created_at).toLocaleString()}</p>
      </div>
    </div>
  );
}

export default RecordDetail;
