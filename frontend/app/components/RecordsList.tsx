'use client';

import { useState } from 'react';
import RecordCard from './RecordCard';

interface RecordsListProps {
  records: any[];
  status: string;
  onApproveReject: () => void;
}

export default function RecordsList({ records, status, onApproveReject }: RecordsListProps) {
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleApprove = async (recordId: string) => {
    setProcessingId(recordId);
    try {
      const response = await fetch(`http://localhost:3001/api/records/${recordId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approvedByUserId: 'admin-user',
          approvalNotes: 'Approved from dashboard',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to approve record');
      }

      onApproveReject();
    } catch (error) {
      console.error('Error approving record:', error);
      alert(error instanceof Error ? error.message : 'Failed to approve record');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (recordId: string) => {
    setProcessingId(recordId);
    try {
      const response = await fetch(`http://localhost:3001/api/records/${recordId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approvedByUserId: 'admin-user',
          approvalNotes: 'Rejected from dashboard',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to reject record');
      }

      onApproveReject();
    } catch (error) {
      console.error('Error rejecting record:', error);
      alert(error instanceof Error ? error.message : 'Failed to reject record');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {records.map((record) => (
        <RecordCard
          key={record.id}
          record={record}
          status={status}
          onApprove={handleApprove}
          onReject={handleReject}
          isProcessing={processingId === record.id}
        />
      ))}
    </div>
  );
}
