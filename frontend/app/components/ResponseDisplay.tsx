'use client';

interface ResponseDisplayProps {
  type: 'success' | 'error';
  data?: any;
  message?: string;
}

export default function ResponseDisplay({
  type,
  data,
  message,
}: ResponseDisplayProps) {
  const isSuccess = type === 'success';

  return (
    <div
      className={`mt-6 p-4 rounded-lg border ${
        isSuccess
          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
          : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
      }`}
    >
      <div className="flex gap-3">
        {isSuccess ? (
          <svg
            className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        ) : (
          <svg
            className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        )}

        <div className="flex-1">
          <p
            className={`font-medium ${
              isSuccess
                ? 'text-green-900 dark:text-green-300'
                : 'text-red-900 dark:text-red-300'
            }`}
          >
            {isSuccess ? 'Message sent successfully!' : 'Error'}
          </p>

          {isSuccess && data ? (
            <div className="mt-2 space-y-1">
              <p
                className={`text-sm ${
                  isSuccess
                    ? 'text-green-800 dark:text-green-200'
                    : 'text-red-800 dark:text-red-200'
                }`}
              >
                <span className="font-medium">Message ID:</span> {data.messageId}
              </p>
              <p
                className={`text-sm ${
                  isSuccess
                    ? 'text-green-800 dark:text-green-200'
                    : 'text-red-800 dark:text-red-200'
                }`}
              >
                <span className="font-medium">Status:</span> {data.status}
              </p>
              {data.timestamp && (
                <p
                  className={`text-xs ${
                    isSuccess
                      ? 'text-green-700 dark:text-green-300'
                      : 'text-red-700 dark:text-red-300'
                  }`}
                >
                  {new Date(data.timestamp).toLocaleString()}
                </p>
              )}
            </div>
          ) : (
            <p
              className={`text-sm mt-1 ${
                isSuccess
                  ? 'text-green-800 dark:text-green-200'
                  : 'text-red-800 dark:text-red-200'
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
