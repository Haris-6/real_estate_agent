/**
 * API Response Types
 */

export interface MessageResponse {
  message_id: string;
  status: string;
  transcribed_text?: string;
  extracted_text?: string;
  error?: string;
}

export interface RecordResponse {
  record_id: string;
  status: string;
  approval_status: string;
  department: string;
  plot_id?: string;
  customer_name?: string;
  amount?: number;
  confidence_score?: number;
  raw_extracted_data?: Record<string, unknown>;
  error?: string;
}

export interface PendingRecord {
  id: string;
  department: 'Sales' | 'Finance' | 'Recovery' | 'CustomerService' | 'Marketing' | 'FileTransfer';
  plot_id?: string;
  customer_name?: string;
  phone?: string;
  amount?: number;
  action_type?: string;
  confidence_score?: number;
  needs_clarification?: boolean;
  clarification_question?: string;
  created_at: string;
  approval_status: 'pending' | 'approved' | 'rejected';
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

/**
 * Form State Types
 */

export interface MessageFormState {
  senderName: string;
  senderPhone: string;
  message: string;
  loading: boolean;
  status: { type: 'success' | 'error'; message: string } | null;
}

export interface MessageFormProps {
  onSuccess?: () => void;
}

export interface VoiceRecorderState {
  recording: boolean;
  loading: boolean;
  transcribedText: string;
  status: { type: 'success' | 'error'; message: string } | null;
  duration: number;
}

export interface ImageUploaderState {
  loading: boolean;
  extractedText: string;
  preview: string | null;
  status: { type: 'success' | 'error'; message: string } | null;
  fileName: string;
}

/**
 * Record Management Types
 */

export interface RecordDetailState {
  record: PendingRecord | null;
  loading: boolean;
  submitting: boolean;
  status: { type: 'success' | 'error'; message: string } | null;
  editedData: Partial<PendingRecord>;
}

export interface ApprovalFormState {
  notes: string;
  submitting: boolean;
  status: { type: 'success' | 'error'; message: string } | null;
}
