export declare global {
  type API<T = undefined> = {
    data?: T
    errors?: Record<string, string[]> // field → messages (400/422)
    message?: string
    statusCode: number
    success: boolean
  }

  type CursorPage<T> = {
    items: T[]
    nextCursor: null | string
  }
}
