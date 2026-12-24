'use client';

import { useState } from 'react';
import MessageForm from './components/MessageForm';
import VoiceRecorder from './components/VoiceRecorder';
import ImageUploader from './components/ImageUploader';

type TabType = 'text' | 'voice' | 'image';

/**
 * Inbox Page
 *
 * Main entry point for message input interface.
 * Displays tabbed interface for text, voice, and image submission.
 */
export default function InboxPage() {
  const [activeTab, setActiveTab] = useState<TabType>('text');

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'text', label: 'Text Message', icon: '💬' },
    { id: 'voice', label: 'Voice Note', icon: '🎤' },
    { id: 'image', label: 'Upload Image', icon: '📸' },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Message Inbox
          </h1>
          <p className="text-gray-600">
            Send messages about plots, payments, complaints, and more. We'll process them automatically.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              aria-selected={activeTab === tab.id}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="mb-8">
          {activeTab === 'text' && (
            <MessageForm
              onSuccess={() => {
                console.log('Message sent successfully');
              }}
            />
          )}
          {activeTab === 'voice' && <VoiceRecorder />}
          {activeTab === 'image' && <ImageUploader />}
        </div>

        {/* Help Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto">
          <h3 className="font-semibold text-blue-900 mb-3">📋 What to Submit</h3>
          <ul className="text-sm text-blue-800 space-y-2">
            <li>✓ Plot bookings and sales</li>
            <li>✓ Payment and installment info</li>
            <li>✓ Customer complaints</li>
            <li>✓ Leads and inquiries</li>
            <li>✓ File movements</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
