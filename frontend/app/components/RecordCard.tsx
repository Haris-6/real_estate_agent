'use client';

interface RecordCardProps {
  record: any;
  status: string;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  isProcessing: boolean;
}

export default function RecordCard({
  record,
  status,
  onApprove,
  onReject,
  isProcessing,
}: RecordCardProps) {
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDepartmentColor = (dept: string) => {
    const colors: Record<string, string> = {
      SALES: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
      FINANCE: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      RECOVERY: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
      CUSTOMER_SERVICE: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
      MARKETING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      FILE_TRANSFER: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
    };
    return colors[dept] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
  };

  const getStatusColor = (st: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      APPROVED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
      REJECTED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    };
    return colors[st] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex gap-2 items-center mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDepartmentColor(record.department)}`}>
              {record.department.replace(/_/g, ' ')}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(record.approvalStatus)}`}>
              {record.approvalStatus}
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {formatDate(record.createdAt)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-xs text-gray-500 dark:text-gray-400">
            ID: {record.id.slice(0, 8)}...
          </p>
        </div>
      </div>

      {/* Record Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {record.phone && (
          <div>
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">Phone</p>
            <p className="text-sm text-gray-900 dark:text-white">{record.phone}</p>
          </div>
        )}
        {record.customerName && (
          <div>
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">Customer</p>
            <p className="text-sm text-gray-900 dark:text-white">{record.customerName}</p>
          </div>
        )}
        {record.actionType && (
          <div>
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">Action</p>
            <p className="text-sm text-gray-900 dark:text-white">{record.actionType}</p>
          </div>
        )}
        {record.amount && (
          <div>
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">Amount</p>
            <p className="text-sm text-gray-900 dark:text-white">PKR {record.amount.toLocaleString()}</p>
          </div>
        )}
      </div>

      {/* Extracted Data */}
      {record.rawExtractedData && (
        <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-900 rounded border border-gray-200 dark:border-gray-700">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase mb-2">
            Extracted Data
          </p>
          <pre className="text-xs text-gray-700 dark:text-gray-300 overflow-auto max-h-32">
            {JSON.stringify(record.rawExtractedData, null, 2)}
          </pre>
        </div>
      )}

      {/* Confidence & Clarification */}
      <div className="flex gap-4 mb-4 text-sm">
        {record.confidenceScore !== undefined && (
          <div>
            <span className="text-gray-600 dark:text-gray-400">
              Confidence: <span className="font-medium text-gray-900 dark:text-white">{(record.confidenceScore * 100).toFixed(0)}%</span>
            </span>
          </div>
        )}
        {record.needsClarification && (
          <div className="text-orange-600 dark:text-orange-400 font-medium">
            ⚠️ Needs Clarification
          </div>
        )}
      </div>

      {record.clarificationQuestion && (
        <div className="mb-4 p-3 bg-orange-50 dark:bg-orange-900/20 rounded border border-orange-200 dark:border-orange-800">
          <p className="text-xs font-medium text-orange-600 dark:text-orange-400 uppercase mb-1">
            Clarification Needed
          </p>
          <p className="text-sm text-orange-900 dark:text-orange-200">{record.clarificationQuestion}</p>
        </div>
      )}

      {/* Approval Notes (if already approved/rejected) */}
      {record.approvalNotes && record.approvalStatus !== 'PENDING' && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase mb-1">
            {record.approvalStatus} Notes
          </p>
          <p className="text-sm text-blue-900 dark:text-blue-200">{record.approvalNotes}</p>
        </div>
      )}

      {/* Action Buttons - Only show for PENDING records */}
      {status === 'PENDING' && (
        <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => onApprove(record.id)}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Processing...
              </>
            ) : (
              <>✅ Approve</>
            )}
          </button>
          <button
            onClick={() => onReject(record.id)}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Processing...
              </>
            ) : (
              <>❌ Reject</>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
