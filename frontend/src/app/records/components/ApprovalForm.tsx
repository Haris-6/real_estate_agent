'use client';

import { useState, useCallback } from 'react';

interface ApprovalFormProps {
  recordId: string;
  onApprove: (notes: string) => Promise<void>;
  onReject: (reason: string) => Promise<void>;
  submitting?: boolean;
  compact?: boolean;
}

/**
 * ApprovalForm Component
 *
 * Form for approving or rejecting a record.
 * Handles notes/reason capture and submission.
 */
export function ApprovalForm({
  recordId,
  onApprove,
  onReject,
  submitting = false,
  compact = false,
}: ApprovalFormProps) {
  const [mode, setMode] = useState<'view' | 'approve' | 'reject'>('view');
  const [notes, setNotes] = useState('');
  const [reason, setReason] = useState('');

  const handleApproveSubmit = useCallback(async () => {
    await onApprove(notes);
    setNotes('');
    setMode('view');
  }, [notes, onApprove]);

  const handleRejectSubmit = useCallback(async () => {
    await onReject(reason);
    setReason('');
    setMode('view');
  }, [reason, onReject]);

  if (compact && mode === 'view') {
    return (
      <div className="flex gap-2">
        <button disabled={submitting} onClick={() => setMode('approve')}
          className="rounded-md bg-green-500 hover:bg-green-600 px-3 py-2 text-white disabled:opacity-50">Approve</button>
        <button disabled={submitting} onClick={() => setMode('reject')}
          className="rounded-md bg-red-500 hover:bg-red-600 px-3 py-2 text-white disabled:opacity-50">Reject</button>
      </div>
    );
  }

  if (mode === 'view') {
    return (
      <div className="bg-white rounded-lg shadow p-6 space-y-3">
        <h3 className="font-semibold text-lg mb-4">Actions</h3>
        <button
          onClick={() => setMode('approve')}
          disabled={submitting}
          className="w-full px-4 py-3 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-400 font-medium transition-colors"
        >
          ✅ Approve Record
        </button>
        <button
          onClick={() => setMode('reject')}
          disabled={submitting}
          className="w-full px-4 py-3 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-gray-400 font-medium transition-colors"
        >
          ❌ Reject Record
        </button>
      </div>
    );
  }

  if (mode === 'approve') {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-semibold text-lg mb-4">Approve Record</h3>

        <div className="mb-4">
          <label htmlFor="approveNotes" className="block text-sm font-medium mb-2">
            Approval Notes (Optional)
          </label>
          <textarea
            id="approveNotes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any notes about this approval..."
            disabled={submitting}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
            rows={3}
            maxLength={500}
          />
          <p className="text-xs text-gray-500 mt-1">{notes.length}/500</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleApproveSubmit}
            disabled={submitting}
            className="flex-1 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-400 font-medium transition-colors"
          >
            {submitting ? 'Processing...' : 'Confirm Approval'}
          </button>
          <button
            onClick={() => {
              setMode('view');
              setNotes('');
            }}
            disabled={submitting}
            className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 disabled:bg-gray-200 font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="font-semibold text-lg mb-4">Reject Record</h3>

      <div className="mb-4">
        <label htmlFor="rejectReason" className="block text-sm font-medium mb-2">
          Rejection Reason *
        </label>
        <textarea
          id="rejectReason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Explain why this record is being rejected..."
          disabled={submitting}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-gray-100"
          rows={3}
          maxLength={500}
          required
        />
        <p className="text-xs text-gray-500 mt-1">{reason.length}/500</p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleRejectSubmit}
          disabled={submitting || !reason.trim()}
          className="flex-1 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 disabled:bg-gray-400 font-medium transition-colors"
        >
          {submitting ? 'Processing...' : 'Confirm Rejection'}
        </button>
        <button
          onClick={() => {
            setMode('view');
            setReason('');
          }}
          disabled={submitting}
          className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 disabled:bg-gray-200 font-medium transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default ApprovalForm;
