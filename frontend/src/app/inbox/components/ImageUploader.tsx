'use client';

import { useState, useRef, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { ImageUploaderState } from '@/lib/types';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * ImageUploader Component
 *
 * Handles image uploads, validates file type and size,
 * sends to backend for OCR text extraction.
 */
export function ImageUploader() {
  const [state, setState] = useState<ImageUploaderState>({
    loading: false,
    extractedText: '',
    preview: null,
    status: null,
    fileName: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback(
    (file: File): { valid: boolean; error?: string } => {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return { valid: false, error: 'Only JPG, PNG, and WebP images allowed' };
      }
      if (file.size > MAX_FILE_SIZE) {
        return { valid: false, error: 'File size must be less than 10MB' };
      }
      return { valid: true };
    },
    []
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const validation = validateFile(file);
      if (!validation.valid) {
        setState(prev => ({
          ...prev,
          status: { type: 'error', message: validation.error || 'Invalid file' },
        }));
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (event) => {
        setState(prev => ({
          ...prev,
          preview: event.target?.result as string,
          fileName: file.name,
        }));
      };
      reader.readAsDataURL(file);

      setState(prev => ({ ...prev, loading: true }));

      try {
        const response = await apiClient.sendImageMessage(file);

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
          extractedText: response.extracted_text || '',
          status: {
            type: 'success',
            message: 'Text extracted successfully',
          },
          loading: false,
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to extract text';
        setState(prev => ({
          ...prev,
          status: { type: 'error', message: errorMessage },
          loading: false,
        }));
      }
    },
    [validateFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-blue-500', 'bg-blue-50');
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        const mockEvent = {
          target: { files: dataTransfer.files },
        } as unknown as React.ChangeEvent<HTMLInputElement>;
        handleFileSelect(mockEvent);
      }
    },
    [handleFileSelect]
  );

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Upload Image</h2>

      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition duration-200"
        role="button"
        tabIndex={0}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_MIME_TYPES.join(',')}
          onChange={handleFileSelect}
          disabled={state.loading}
          className="hidden"
          aria-label="Upload image"
        />
        <p className="text-gray-600">📸 Click to upload or drag image here</p>
        <p className="text-xs text-gray-500 mt-2">JPG, PNG, or WebP • Max 10MB</p>
      </div>

      {state.preview && (
        <div className="mt-4">
          <p className="text-sm font-medium mb-2">Preview: {state.fileName}</p>
          <img
            src={state.preview}
            alt="Preview"
            className="w-full h-40 object-cover rounded-md border border-gray-200"
          />
        </div>
      )}

      {state.extractedText && (
        <div className="mt-4 p-3 bg-blue-50 rounded-md border border-blue-200">
          <p className="text-sm font-medium mb-2 text-blue-900">Extracted Text:</p>
          <p className="text-sm text-gray-800">{state.extractedText}</p>
        </div>
      )}

      {state.status && (
        <div
          className={`mt-4 p-3 rounded-md ${
            state.status.type === 'success'
              ? 'bg-green-100 text-green-800 border border-green-300'
              : 'bg-red-100 text-red-800 border border-red-300'
          }`}
          role="alert"
        >
          {state.status.message}
        </div>
      )}
    </div>
  );
}

export default ImageUploader;
