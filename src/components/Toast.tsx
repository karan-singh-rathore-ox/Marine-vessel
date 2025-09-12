'use client'

import React from 'react'
import { AlertTriangle, X, CheckCircle, Info } from 'lucide-react'

interface ToastProps {
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  onClose: () => void
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const getToastStyles = () => {
    switch (type) {
      case 'warning':
        return 'bg-yellow-100 border border-yellow-400 text-yellow-800'
      case 'error':
        return 'bg-red-100 border border-red-400 text-red-800'
      case 'success':
        return 'bg-green-100 border border-green-400 text-green-800'
      default:
        return 'bg-blue-100 border border-blue-400 text-blue-800'
    }
  }

  const getIcon = () => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="h-5 w-5" />
      case 'error':
        return <X className="h-5 w-5" />
      case 'success':
        return <CheckCircle className="h-5 w-5" />
      default:
        return <Info className="h-5 w-5" />
    }
  }

  return (
    <div className="fixed top-4 right-4 z-[80] animate-slide-in">
      <div className={`p-4 rounded-lg shadow-lg max-w-sm ${getToastStyles()}`}>
        <div className="flex items-center">
          <div className="flex-shrink-0">
            {getIcon()}
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium">{message}</p>
          </div>
          <div className="ml-auto pl-3">
            <button
              onClick={onClose}
              className="text-current hover:opacity-75 focus:outline-none"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Toast