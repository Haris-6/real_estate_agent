'use client';

import { useState } from 'react';
import TextInput from './TextInput';
import VoiceInput from './VoiceInput';
import ImageInput from './ImageInput';
import ResponseDisplay from './ResponseDisplay';

type Tab = 'text' | 'voice' | 'image';

export default function MessageInput() {
  const [activeTab, setActiveTab] = useState<Tab>('text');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSuccess = (data: any) => {
    setResponse(data);
    setError(null);
    setTimeout(() => setResponse(null), 5000);
  };

  const handleError = (errorMsg: string) => {
    setError(errorMsg);
    setResponse(null);
    setTimeout(() => setError(null), 5000);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Send Message
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Send a message to Ethad Town real estate department
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
        {(['text', 'voice', 'image'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 font-medium text-sm capitalize transition-colors ${
              activeTab === tab
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            {tab === 'text' && '📝 Text'}
            {tab === 'voice' && '🎤 Voice'}
            {tab === 'image' && '🖼️ Image'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        {activeTab === 'text' && (
          <TextInput
            onSuccess={handleSuccess}
            onError={handleError}
            isLoading={loading}
            setLoading={setLoading}
          />
        )}

        {activeTab === 'voice' && (
          <VoiceInput
            onSuccess={handleSuccess}
            onError={handleError}
            isLoading={loading}
            setLoading={setLoading}
          />
        )}

        {activeTab === 'image' && (
          <ImageInput
            onSuccess={handleSuccess}
            onError={handleError}
            isLoading={loading}
            setLoading={setLoading}
          />
        )}
      </div>

      {/* Response Display */}
      {response && <ResponseDisplay type="success" data={response} />}
      {error && <ResponseDisplay type="error" message={error} />}
    </div>
  );
}
