'use client';

import { useState, useRef } from 'react';

interface VoiceInputProps {
  onSuccess: (data: any) => void;
  onError: (error: string) => void;
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

export default function VoiceInput({
  onSuccess,
  onError,
  isLoading,
  setLoading,
}: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/mp3' });
        const file = new File([blob], `recording-${Date.now()}.mp3`, {
          type: 'audio/mp3',
        });
        setSelectedFile(file);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      onError('Failed to access microphone');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validFormats = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/webm', 'audio/flac'];
      if (!validFormats.includes(file.type)) {
        onError(`Unsupported format. Supported: mp3, wav, m4a, ogg, webm, flac`);
        return;
      }

      if (file.size > 25 * 1024 * 1024) {
        onError('File size exceeds 25MB limit');
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      onError('Please select or record an audio file');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('audio', selectedFile);

      const response = await fetch('http://localhost:3001/api/inbox/voice', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to upload voice');
      }

      const data = await response.json();
      onSuccess(data);
      setSelectedFile(null);
      setRecordingTime(0);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Recording Section */}
      <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
        <div className="flex flex-col items-center gap-4">
          {isRecording ? (
            <>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                <span className="text-lg font-medium text-gray-900 dark:text-white">
                  Recording...
                </span>
              </div>
              <div className="text-3xl font-mono font-bold text-gray-900 dark:text-white">
                {formatTime(recordingTime)}
              </div>
              <button
                type="button"
                onClick={stopRecording}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
              >
                Stop Recording
              </button>
            </>
          ) : (
            <>
              <svg
                className="w-12 h-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 18.75a6 6 0 006-6v-1.5m0 0a6 6 0 10-12 0v1.5m0 0A6.002 6.002 0 003 9m6.013 5.47l2.897 2.897m0 0a3 3 0 104.243 4.243m-4.243-4.243L9.9 21"
                />
              </svg>
              <span className="text-gray-600 dark:text-gray-400">
                Click to start recording
              </span>
              <button
                type="button"
                onClick={startRecording}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
              >
                🎤 Start Recording
              </button>
            </>
          )}
        </div>
      </div>

      {/* File Upload Section */}
      <div>
        <label htmlFor="audio-file" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Or Upload Audio File
        </label>
        <input
          id="audio-file"
          type="file"
          accept="audio/*"
          onChange={handleFileSelect}
          className="w-full"
        />
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Supported: MP3, WAV, M4A, OGG, WebM, FLAC (Max 25MB)
        </p>
      </div>

      {/* Selected File Display */}
      {selectedFile && (
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-900 dark:text-blue-300">
            <span className="font-medium">Selected:</span> {selectedFile.name}
          </p>
          <p className="text-xs text-blue-700 dark:text-blue-400 mt-1">
            Size: {(selectedFile.size / 1024 / 1024).toFixed(2)}MB
          </p>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !selectedFile}
        className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors duration-200 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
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
            Uploading...
          </span>
        ) : (
          'Upload Voice'
        )}
      </button>
    </form>
  );
}
