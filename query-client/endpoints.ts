export const ENDPOINTS = {
  ADVISOR: {
    /** GET history · POST question (streams) · DELETE clears */
    CHAT: '/advisor/chat',
    SUMMARY: '/advisor/summary',
    TIP: '/advisor/tip'
  },
  BILLING: { CANCEL: '/billing/cancel', SUBSCRIBE: '/billing/subscribe' },
  BILLS: {
    ACCEPT: (id: string) => `/bills/${id}/accept`,
    CREATE: '/bills',
    DELETE: (id: string) => `/bills/${id}`,
    DISMISS: (id: string) => `/bills/${id}/dismiss`,
    GET_ALL: '/bills',
    SUGGESTIONS: '/bills/suggestions',
    UPDATE: (id: string) => `/bills/${id}`
  },
  BUDGETS: {
    GET_ALL: '/budgets',
    UPDATE: (id: string) => `/budgets/${id}`
  },
  DEMO: { RESET: '/demo/reset' },
  GOALS: {
    CREATE: '/goals',
    GET_ALL: '/goals',
    UPDATE: (id: string) => `/goals/${id}`
  },
  INSIGHTS: { GET: '/insights' },
  ME: {
    API_KEY: '/me/api-key',
    GET: '/me',
    PLAN: '/me/plan',
    SUMMARY: '/me/summary',
    UPDATE: '/me'
  },
  NOTIFICATIONS: {
    CREATE: '/notifications',
    GET_ALL: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    READ_ALL: '/notifications/read-all',
    UNREAD_COUNT: '/notifications/unread-count'
  },
  SMS: { PARSE: '/sms/parse' },
  TRANSACTIONS: {
    DELETE: (id: string) => `/transactions/${id}`,
    GET_ALL: '/transactions',
    GET_BY_ID: (id: string) => `/transactions/${id}`,
    UPDATE: (id: string) => `/transactions/${id}`
  }
} as const
