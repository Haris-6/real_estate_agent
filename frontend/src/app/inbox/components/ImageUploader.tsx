'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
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

  const [image, setImage] = useState<File | null>(null);
  const preview = state.preview;
  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);

  const selectImage = (file?: File) => {
    if (!file || state.loading) return;
    const validation = validateFile(file);
    setImage(validation.valid ? file : null);
    setState({
      loading: false, extractedText: '', fileName: file.name,
      preview: validation.valid ? URL.createObjectURL(file) : null,
      status: validation.valid ? null : { type: 'error', message: validation.error || 'Invalid image' },
    });
  };

  const sendImage = async () => {
    if (!image || state.loading) return;
    setState(prev => ({ ...prev, loading: true, status: null }));
    try {
      const response = await apiClient.sendImageMessage(image);
      if (response.error && !response.messageId) throw new Error(response.error);
      setImage(null);
      setState(prev => ({
        ...prev, loading: false,
        extractedText: response.extractedText || response.extracted_text || '',
        status: response.error
          ? { type: 'error', message: 'Image saved, but automatic processing failed.' }
          : { type: 'success', message: 'Image sent successfully.' },
      }));
    } catch (error) {
      setState(prev => ({ ...prev, loading: false,
        status: { type: 'error', message: error instanceof Error ? error.message : 'Unable to send image.' },
      }));
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-blue-500', 'bg-blue-50');
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove('border-blue-500', 'bg-blue-50');
  }, []);

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Upload Image</h2>

      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={event => {
          handleDragLeave(event);
          event.preventDefault();
          selectImage(event.dataTransfer.files[0]);
        }}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition duration-200"
        role="button"
        tabIndex={0}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_MIME_TYPES.join(',')}
          onChange={event => {
            selectImage(event.target.files?.[0]);
            event.target.value = '';
          }}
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
            className="w-full h-40 object-contain rounded-md border border-gray-200"
          />
        </div>
      )}

      <button type="button" disabled={!image || state.loading} onClick={sendImage}
        className="mt-4 w-full rounded-md bg-blue-500 py-2 text-white hover:bg-blue-600 disabled:bg-gray-400">
        {state.loading ? 'Sending...' : 'Send Image'}
      </button>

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
