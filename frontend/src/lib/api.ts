const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export const apiClient = {
  async sendTextMessage(message: string, senderPhone: string, senderName: string) {
    const response = await fetch(`${API_BASE_URL}/inbox/text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        sender_phone: senderPhone,
        sender_name: senderName,
      }),
    });
    return response.json();
  },

  async sendVoiceMessage(audioFile: File) {
    const formData = new FormData();
    formData.append('audio', audioFile);
    const response = await fetch(`${API_BASE_URL}/inbox/voice`, {
      method: 'POST',
      body: formData,
    });
    return response.json();
  },

  async sendImageMessage(imageFile: File) {
    const formData = new FormData();
    formData.append('image', imageFile);
    const response = await fetch(`${API_BASE_URL}/inbox/image`, {
      method: 'POST',
      body: formData,
    });
    return response.json();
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
