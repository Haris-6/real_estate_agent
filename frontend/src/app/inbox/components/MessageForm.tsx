'use client';

import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { MessageFormState, MessageFormProps } from '@/lib/types';

/**
 * MessageForm Component
 *
 * Responsible for capturing and submitting text messages from users.
 * Handles validation, loading states, and error/success feedback.
 */
export function MessageForm({ onSuccess }: MessageFormProps = {}) {
  const [state, setState] = useState<MessageFormState>({
    senderName: '',
    senderPhone: '',
    message: '',
    loading: false,
    status: null,
  });

  const validateInput = useCallback((): { valid: boolean; error?: string } => {
    if (!state.message.trim()) {
      return { valid: false, error: 'Message cannot be empty' };
    }
    if (!state.senderPhone.trim()) {
      return { valid: false, error: 'Phone number is required' };
    }
    if (!state.senderName.trim()) {
      return { valid: false, error: 'Name is required' };
    }
    if (state.message.length > 2000) {
      return { valid: false, error: 'Message exceeds maximum length (2000 characters)' };
    }
    return { valid: true };
  }, [state.message, state.senderPhone, state.senderName]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const validation = validateInput();
      if (!validation.valid) {
        setState(prev => ({
          ...prev,
          status: { type: 'error', message: validation.error || 'Validation failed' },
        }));
        return;
      }

      setState(prev => ({ ...prev, loading: true }));

      try {
        const response = await apiClient.sendTextMessage(
          state.message.trim(),
          state.senderPhone.trim(),
          state.senderName.trim()
        );

        if (response.error) {
          setState(prev => ({
            ...prev,
            status: { type: 'error', message: response.messageId ? 'Message saved, but automatic processing failed. Please do not resend.' : response.error },
            loading: false,
          }));
          return;
        }

        setState(prev => ({
          ...prev,
          message: '',
          senderPhone: '',
          senderName: '',
          status: {
            type: 'success',
            message: `Message sent successfully (ID: ${response.messageId})`,
          },
          loading: false,
        }));

        onSuccess?.();
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
        setState(prev => ({
          ...prev,
          status: { type: 'error', message: errorMessage },
          loading: false,
        }));
      }
    },
    [state.message, state.senderPhone, state.senderName, validateInput, onSuccess]
  );

  const handleInputChange = useCallback(
    (field: keyof Omit<MessageFormState, 'loading' | 'status'>) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setState(prev => ({
          ...prev,
          [field]: e.target.value,
        }));
      },
    []
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6">Send Message</h1>

      <div>
        <label htmlFor="senderName" className="block text-sm font-medium mb-1">
          Your Name *
        </label>
        <input
          id="senderName"
          type="text"
          value={state.senderName}
          onChange={handleInputChange('senderName')}
          placeholder="Enter your name"
          disabled={state.loading}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          maxLength={100}
          required
        />
      </div>

      <div>
        <label htmlFor="senderPhone" className="block text-sm font-medium mb-1">
          Phone Number *
        </label>
        <input
          id="senderPhone"
          type="tel"
          value={state.senderPhone}
          onChange={handleInputChange('senderPhone')}
          placeholder="0321-XXXXXXX"
          disabled={state.loading}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          pattern="[0-9\-+() ]+"
          required
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium mb-1">
          Message *
        </label>
        <textarea
          id="message"
          value={state.message}
          onChange={handleInputChange('message')}
          placeholder="Enter your message in English or Roman Urdu"
          disabled={state.loading}
          className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          rows={4}
          maxLength={2000}
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          {state.message.length}/2000 characters
        </p>
      </div>

      <button
        type="submit"
        disabled={state.loading}
        className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 disabled:bg-gray-400 transition-colors"
      >
        {state.loading ? 'Sending...' : 'Send Message'}
      </button>

      {state.status && (
        <div
          className={`p-3 rounded-md ${
            state.status.type === 'success'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
          role="alert"
        >
          {state.status.message}
        </div>
      )}
    </form>
  );
}

export default MessageForm;
