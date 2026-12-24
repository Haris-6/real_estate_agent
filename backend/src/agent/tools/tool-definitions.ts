export const plotLookupTool = {
  type: 'function',
  function: {
    name: 'lookup_plot',
    description: 'Look up plot information by plot number. Returns plot details like status, price, owner, etc.',
    parameters: {
      type: 'object',
      properties: {
        plotNumber: {
          type: 'string',
          description: 'The plot number (e.g., A-118, B-205, C-301)',
        },
      },
      required: ['plotNumber'],
      additionalProperties: false,
    },
  },
};

export const customerLookupTool = {
  type: 'function',
  function: {
    name: 'lookup_customer',
    description: 'Look up customer information by phone number. Returns customer details like name, email, plots owned, etc.',
    parameters: {
      type: 'object',
      properties: {
        phone: {
          type: 'string',
          description: 'The customer phone number (e.g., 0321-1111111, +92321-1111111)',
        },
      },
      required: ['phone'],
      additionalProperties: false,
    },
  },
};

export const paymentLookupTool = {
  type: 'function',
  function: {
    name: 'lookup_payment_history',
    description: 'Look up payment history for a customer. Returns recent payments, outstanding amounts, etc.',
    parameters: {
      type: 'object',
      properties: {
        customerId: {
          type: 'string',
          description: 'The customer ID (from lookup_customer)',
        },
        limit: {
          type: 'number',
          description: 'Number of recent payments to retrieve (default: 5)',
          default: 5,
        },
      },
      required: ['customerId'],
      additionalProperties: false,
    },
  },
};

export const AGENT_TOOLS = [plotLookupTool, customerLookupTool, paymentLookupTool];
