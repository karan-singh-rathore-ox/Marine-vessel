'use client'

import React, { useState } from 'react'
import { Trash2, AlertTriangle } from 'lucide-react'

interface Inspection {
  id: string
  title: string
  type: string
  status: string
}

interface DeleteInspectionButtonProps {
  inspection: Inspection
  onDeleteSuccess: () => void
  className?: string
  showText?: boolean
}

const DeleteInspectionButton: React.FC<DeleteInspectionButtonProps> = ({
  inspection,
  onDeleteSuccess,
  className = "",
  showText = true
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/inspections?id=${inspection.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setShowConfirmModal(false)
        onDeleteSuccess() // Close modal and refresh data
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to delete inspection')
      }
    } catch (error) {
      console.error('Error deleting inspection:', error)
      alert('Network error - please try again')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setShowConfirmModal(true)}
        className={`inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 ${className}`}
        disabled={isDeleting}
      >
        <Trash2 className="h-4 w-4 mr-2" />
        {showText && (isDeleting ? 'Deleting...' : 'Delete Inspection')}
      </button>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[70]">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-red-100 rounded-full mr-3">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Delete Inspection
              </h3>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-600 mb-2">
                Are you sure you want to delete this inspection? This action cannot be undone.
              </p>
              
              <div className="bg-gray-50 rounded-lg p-3 mt-3">
                <div className="text-sm">
                  <div><strong>Title:</strong> {inspection.title}</div>
                  <div><strong>ID:</strong> {inspection.id}</div>
                  <div><strong>Type:</strong> {inspection.type}</div>
                  <div><strong>Status:</strong> {inspection.status}</div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                disabled={isDeleting}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-red-300 flex items-center"
              >
                {isDeleting && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
                <Trash2 className="h-4 w-4 mr-2" />
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default DeleteInspectionButton