export const testData = {
  textMessages: {
    sales: {
      message: 'I want to buy a property in Ethad Town. Can you tell me about available units in the Sales department?',
      senderPhone: '+923001234567',
      senderName: 'Ahmed Khan',
    },
    finance: {
      message: 'I need to pay my installment. What is my current balance and due date for payment?',
      senderPhone: '+923009876543',
      senderName: 'Fatima Ali',
    },
    recovery: {
      message: 'I am unable to pay this month due to financial issues. Can we reschedule my payment?',
      senderPhone: '+923005551111',
      senderName: 'Hassan Raza',
    },
    customerService: {
      message: 'The water supply in my unit has been cut off. This is an urgent issue. Please help me.',
      senderPhone: '+923005552222',
      senderName: 'Ayesha Shah',
    },
    marketing: {
      message: 'I am interested in knowing more about the upcoming Ethad Town projects and offers.',
      senderPhone: '+923005553333',
      senderName: 'Muhammad Tariq',
    },
  },

  voiceMessages: {
    // These would be actual audio files in a real scenario
    // For testing, we use mock buffer data
    sales: {
      filename: 'voice-sales.mp3',
      mimetype: 'audio/mpeg',
      buffer: Buffer.from('mock audio data for sales inquiry'),
    },
    finance: {
      filename: 'voice-payment.wav',
      mimetype: 'audio/wav',
      buffer: Buffer.from('mock audio data for payment query'),
    },
  },

  imageMessages: {
    // Mock image buffers for testing
    sampleImage: {
      filename: 'sample-image.jpg',
      mimetype: 'image/jpeg',
      buffer: Buffer.from('mock image data'),
    },
    samplePng: {
      filename: 'sample-image.png',
      mimetype: 'image/png',
      buffer: Buffer.from('mock png image data'),
    },
  },

  approvalWorkflow: {
    approveDto: {
      approverName: 'Staff User 1',
      approverEmail: 'staff1@ethad.com',
      notes: 'Verified and approved',
    },
    rejectDto: {
      approverName: 'Staff User 2',
      approverEmail: 'staff2@ethad.com',
      notes: 'Requires more information',
    },
  },

  expectedDepartments: {
    sales: 'Sales',
    finance: 'Finance',
    recovery: 'Recovery',
    customerService: 'Customer Service',
    marketing: 'Marketing',
  },
};
