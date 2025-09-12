'use client'

import { useState } from 'react'

export interface ToastData {
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
}

export const useToast = () => {
  const [toast, setToast] = useState<ToastData | null>(null)

  const showToast = (message: string, type: ToastData['type'] = 'info') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000) // Auto hide after 3 seconds
  }

  const hideToast = () => {
    setToast(null)
  }

  return {
    toast,
    showToast,
    hideToast
  }
}