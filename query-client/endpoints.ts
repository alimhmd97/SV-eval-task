export const ENDPOINTS = {
  ADVISOR: { CHAT: '/advisor/chat', TIP: '/advisor/tip' },
  BILLS: { GET_ALL: '/bills' },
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
  ME: { GET: '/me', SUMMARY: '/me/summary', UPDATE: '/me' },
  NOTIFICATIONS: {
    CREATE: '/notifications',
    GET_ALL: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`
  },
  SMS: { PARSE: '/sms/parse' },
  TRANSACTIONS: {
    DELETE: (id: string) => `/transactions/${id}`,
    GET_ALL: '/transactions',
    GET_BY_ID: (id: string) => `/transactions/${id}`,
    UPDATE: (id: string) => `/transactions/${id}`
  }
} as const
