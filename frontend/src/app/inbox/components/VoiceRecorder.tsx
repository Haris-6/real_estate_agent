'use client';

import { useState, useRef, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { VoiceRecorderState } from '@/lib/types';

/**
 * VoiceRecorder Component
 *
 * Records audio from microphone, sends to backend for transcription.
 * Handles audio stream management, state tracking, and error handling.
 */
export function VoiceRecorder() {
  const [state, setState] = useState<VoiceRecorderState>({
    recording: false,
    loading: false,
    transcribedText: '',
    status: null,
    duration: 0,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;
      chunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm',
      });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());

        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const file = new File([audioBlob], 'recording.webm', { type: 'audio/webm' });

        setState(prev => ({ ...prev, loading: true }));

        try {
          const response = await apiClient.sendVoiceMessage(file);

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
            transcribedText: response.transcribed_text || '',
            status: {
              type: 'success',
              message: 'Voice transcribed successfully',
            },
            loading: false,
          }));
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to transcribe';
          setState(prev => ({
            ...prev,
            status: { type: 'error', message: errorMessage },
            loading: false,
          }));
        }
      };

      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;

      setState(prev => ({ ...prev, recording: true, duration: 0 }));

      // Track duration
      durationIntervalRef.current = setInterval(() => {
        setState(prev => ({ ...prev, duration: prev.duration + 1 }));
      }, 1000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Microphone access denied';
      setState(prev => ({
        ...prev,
        status: { type: 'error', message: errorMessage },
      }));
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && state.recording) {
      mediaRecorderRef.current.stop();
      setState(prev => ({ ...prev, recording: false }));

      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
    }
  }, [state.recording]);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isDisabled = state.loading || state.recording;

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Record Voice Message</h2>

      {state.recording && (
        <div className="mb-4 p-3 bg-red-50 rounded-md">
          <p className="text-sm text-red-800">
            🔴 Recording: {formatDuration(state.duration)}
          </p>
        </div>
      )}

      <div className="flex gap-2 mb-4">
        <button
          onClick={startRecording}
          disabled={state.recording || state.loading}
          className="flex-1 bg-red-500 text-white py-2 rounded-md hover:bg-red-600 disabled:bg-gray-400 transition-colors"
          aria-label="Start recording"
        >
          {state.recording ? '⏹️ Recording...' : '🎤 Start Recording'}
        </button>
        <button
          onClick={stopRecording}
          disabled={!state.recording || state.loading}
          className="flex-1 bg-gray-500 text-white py-2 rounded-md hover:bg-gray-600 disabled:bg-gray-400 transition-colors"
          aria-label="Stop recording"
        >
          Stop
        </button>
      </div>

      {state.transcribedText && (
        <div className="mb-4 p-3 bg-blue-50 rounded-md">
          <p className="text-sm font-medium mb-2">Transcribed Text:</p>
          <p className="text-sm text-gray-800">{state.transcribedText}</p>
        </div>
      )}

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
    </div>
  );
}

export default VoiceRecorder;
