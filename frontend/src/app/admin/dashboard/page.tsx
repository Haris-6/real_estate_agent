'use client';

import { useEffect, useRef, useState } from 'react';
import { ApprovalForm } from '../../records/components/ApprovalForm';

interface Record {
  id: string;
  department: string;
  customerName?: string;
  phone?: string;
  amount?: number;
  plotId?: string;
  customerId?: string;
  actionType?: string;
  confidenceScore?: number;
  needsClarification?: boolean;
  clarificationQuestion?: string;
  approvedByUserId?: string;
  approvedAt?: string;
  approvalNotes?: string;
  sentToDepartmentAt?: string;
  rawExtractedData?: object;
  approvalStatus: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [records, setRecords] = useState<Record[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = records.find(row => row.id === selectedId);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: string } | null>(null);

  const [saving, setSaving] = useState(false);
  const [failedId, setFailedId] = useState<string | null>(null);

  async function decide(id: string, action: 'approve' | 'reject', notes: string) {
    if (saving) return;
    setSaving(true);
    setFailedId(null);
    try {
      const token = localStorage.getItem('token');
      if (!token || !user?.id) throw new Error('Missing session');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiUrl}/api/records/${encodeURIComponent(id)}/${action}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ approvedByUserId: user.id, approvalNotes: notes.trim() }),
      });
      if (!response.ok) throw new Error('Decision failed');
      const updated = await response.json();
      const status = action === 'approve' ? 'APPROVED' : 'REJECTED';
      if (updated.id !== id || updated.approvalStatus !== status) throw new Error('Unexpected record');
      setRecords(rows => rows.map(row => row.id === id ? { ...row, ...updated, approvalStatus: status } : row));
    } catch {
      setFailedId(id);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const rows = new Map<string, Record>();
      const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
      let offset = 0;
      while (true) {
        const response = await fetch(`${apiUrl}/api/records?limit=100&offset=${offset}`, { headers });
        if (!response.ok) throw new Error('Records request failed');
        const data = await response.json();
        if (!Array.isArray(data?.records)) throw new Error('Invalid records response');
        for (const row of data.records) rows.set(row.id, row);
        offset += data.records.length;
        if (!data.records.length || offset >= data.total || data.total == null) break;
      }
      setRecords(Array.from(rows.values()));
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loadFailed) {
    return <p role="alert" className="p-6 text-red-700">Unable to load records. Please refresh or sign in again.</p>;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-gray-600 text-sm">Total Records</p>
            <p className="text-3xl font-bold text-blue-600">{records.length}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-gray-600 text-sm">Pending Approval</p>
            <p className="text-3xl font-bold text-yellow-600">
              {records.filter(r => r.approvalStatus === 'PENDING').length}
            </p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-gray-600 text-sm">Approved</p>
            <p className="text-3xl font-bold text-green-600">
              {records.filter(r => r.approvalStatus === 'APPROVED').length}
            </p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <p className="text-gray-600 text-sm">Rejected</p>
            <p className="text-3xl font-bold text-red-600">
              {records.filter(r => r.approvalStatus === 'REJECTED').length}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Records</h3>
        </div>

        {records.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No records found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Record #</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Customer</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Phone number</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-800">Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record, index) => (
                  <tr key={record.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{index + 1}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{record.customerName || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{record.phone || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{record.amount || '-'}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(record.approvalStatus)}`}>
                        {record.approvalStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(record.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button type="button" aria-haspopup="dialog"
                        className="rounded-md bg-blue-50 px-3 py-2 font-medium text-blue-800 hover:bg-blue-100 mb-1"
                        onClick={() => {
                          setSelectedId(record.id);
                          dialog.current?.showModal();
                        }}>
                        Review
                      </button>
                      {record.approvalStatus === 'PENDING' && (
                        <div>
                          <ApprovalForm compact recordId={record.id} submitting={saving}
                            onApprove={notes => decide(record.id, 'approve', notes)}
                            onReject={reason => decide(record.id, 'reject', reason)}
                          />
                          {failedId === record.id && (
                            <p role="alert" className="mt-2 text-red-700">Could not confirm the update. Refresh to check the status.</p>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <dialog ref={dialog} aria-labelledby="review-title" onClose={() => setSelectedId(null)}
        className="m-auto max-h-[85dvh] w-[94vw] max-w-2xl rounded-2xl bg-white text-gray-900 shadow-xl backdrop:bg-slate-950/50">
        <header className="sticky top-0 flex items-center justify-between gap-3 border-b border-gray-200 bg-white p-5">
          <h2 id="review-title" className="text-xl font-bold">Record review</h2>
          <button type="button" className="rounded-lg bg-gray-100 px-4 py-2 hover:bg-gray-200"
            onClick={() => dialog.current?.close()}>Close</button>
        </header>
        {selected && (
          <div className="space-y-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="break-all text-lg font-semibold">{selected.customerName || 'Unnamed customer'}</h3>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(selected.approvalStatus)}`}>
                {selected.approvalStatus}
              </span>
            </div>
            <dl className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
              {[
                ['Phone number', selected.phone],
                ['Amount', selected.amount?.toLocaleString()],
                ['Department', selected.department],
                ['Action', selected.actionType],
                ['Plot ID', selected.plotId],
                ['Customer ID', selected.customerId],
                ['Record ID', selected.id],
                ['Created', new Date(selected.createdAt).toLocaleString()],
                ['Confidence score', selected.confidenceScore],
                ['Needs clarification', selected.needsClarification == null ? null : selected.needsClarification ? 'Yes' : 'No'],
                ['Clarification question', selected.clarificationQuestion],
                ['Reviewer ID', selected.approvedByUserId],
                ['Decision date', selected.approvedAt && new Date(selected.approvedAt).toLocaleString()],
                ['Review notes', selected.approvalNotes],
                ['Sent to department', selected.sentToDepartmentAt && new Date(selected.sentToDepartmentAt).toLocaleString()],
              ].map(([label, value]) => value != null && value !== '' && (
                <div key={label} className="min-w-0">
                  <dt className="text-sm text-gray-600">{label}</dt>
                  <dd className="whitespace-pre-wrap break-words font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {selected.rawExtractedData && (
              <details key={selected.id}>
                <summary className="cursor-pointer font-medium text-blue-800">All extracted fields</summary>
                <pre className="mt-3 whitespace-pre-wrap break-all rounded-lg bg-gray-50 p-4 text-sm">{JSON.stringify(selected.rawExtractedData, null, 2)}</pre>
              </details>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
