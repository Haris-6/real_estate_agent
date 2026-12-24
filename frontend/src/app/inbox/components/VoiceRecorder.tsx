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

  const [audio, setAudio] = useState<File | null>(null);
  const sendAudio = useCallback(async (file: File) => {
    setState(prev => ({ ...prev, loading: true, status: null, transcribedText: "" }));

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

      setAudio(null);
      setState(prev => ({
        ...prev,
        transcribedText: response.transcript || response.transcribed_text || '',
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
  }, []);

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

        await sendAudio(file);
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
  }, [sendAudio]);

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
          disabled={isDisabled || !!audio}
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

      <div className="mb-4 border-t border-gray-200 pt-4">
        <label className="block text-sm font-medium">
          Choose audio from your device
          <input type="file" accept=".mp3,.wav,.m4a,.ogg,.webm,.flac" disabled={isDisabled}
            className="mt-2 block w-full text-sm file:mr-3 file:rounded-md file:bg-blue-50 file:px-3 file:py-2 file:text-blue-800"
            onChange={event => {
              const file = event.target.files?.[0];
              if (!file) return;
              event.target.value = '';
              const valid = /\.(mp3|wav|m4a|ogg|webm|flac)$/i.test(file.name) && file.size > 0 && file.size <= 25 * 1024 * 1024;
              setAudio(valid ? file : null);
              setState(prev => ({ ...prev, transcribedText: '', status: valid ? null :
                { type: 'error', message: 'Choose a supported, nonempty audio file up to 25 MB.' } }));
            }} />
        </label>
        <p className="mt-2 text-xs text-gray-600">MP3, WAV, M4A, OGG, WebM or FLAC ? Max 25 MB</p>
        {audio && <>
          <p className="my-3 break-all text-sm">{audio.name}</p>
          <div className="flex gap-2">
            <button disabled={isDisabled} onClick={() => sendAudio(audio)}
              className="flex-1 rounded-md bg-blue-500 py-2 text-white hover:bg-blue-600 disabled:bg-gray-400">
              {state.loading ? 'Sending...' : 'Send Audio'}
            </button>
            <button disabled={isDisabled} onClick={() => setAudio(null)} className="rounded-md bg-gray-100 px-3">Remove</button>
          </div>
        </>}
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
