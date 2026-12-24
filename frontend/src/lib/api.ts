const origin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');
const API_BASE_URL = origin.endsWith('/api') ? origin : origin + '/api';

async function readInboxResponse(response: Response) {
  const data = await response.json().catch(() => null);
  if (!data || typeof data !== 'object') {
    throw new Error('Unexpected response from the inbox service. Check the API address.');
  }
  if (!response.ok) {
    throw new Error([data.message || 'Could not submit message'].flat().join(' '));
  }
  return data;
}

export const apiClient = {
  async sendTextMessage(message: string, senderPhone: string, senderName: string) {
    const response = await fetch(`${API_BASE_URL}/inbox/text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        senderPhone,
        senderName,
      }),
    });
    return readInboxResponse(response);
  },

  async sendVoiceMessage(audioFile: File) {
    const formData = new FormData();
    formData.append('audio', audioFile);
    const response = await fetch(`${API_BASE_URL}/inbox/voice`, {
      method: 'POST',
      body: formData,
    });
    return readInboxResponse(response);
  },

  async sendImageMessage(imageFile: File) {
    const formData = new FormData();
    formData.append('image', imageFile);
    const response = await fetch(`${API_BASE_URL}/inbox/image`, {
      method: 'POST',
      body: formData,
    });
    return readInboxResponse(response);
  },

  async getPendingRecords() {
    const response = await fetch(`${API_BASE_URL}/records/pending`);
    return response.json();
  },

  async getRecord(id: string) {
    const response = await fetch(`${API_BASE_URL}/records/${id}`);
    return response.json();
  },

  async approveRecord(id: string, notes: string) {
    const response = await fetch(`${API_BASE_URL}/records/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    });
    return response.json();
  },

  async rejectRecord(id: string, reason: string) {
    const response = await fetch(`${API_BASE_URL}/records/${id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    return response.json();
  },
};
