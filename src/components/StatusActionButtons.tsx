'use client'

import React, { useState } from 'react'
import { Clock, CheckCircle, Calendar } from 'lucide-react'

interface Inspection {
  _id?: string
  id: string
  title: string
  type: 'SOLAS' | 'MARPOL' | 'VIQ7' | 'Internal' | 'Class'
  assetId: string
  assetName: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'overdue'
  priority: 'low' | 'medium' | 'high' | 'critical'
  inspector: string
  scheduledDate: string
  completedDate?: string
  findings: number
  deficiencies: number
  complianceScore?: number
  nextDue?: string
}

interface StatusActionButtonsProps {
  inspection: Inspection
  onStatusUpdate: () => void // Callback to refresh data
}

const StatusActionButtons: React.FC<StatusActionButtonsProps> = ({ 
  inspection, 
  onStatusUpdate 
}) => {
  const [showRescheduleModal, setShowRescheduleModal] = useState(false)
  const [newScheduledDate, setNewScheduledDate] = useState('')
  const [loading, setLoading] = useState(false)

  const updateInspectionStatus = async (inspectionId: string, newStatus: string, scheduledDate?: string) => {
    setLoading(true)
    try {
      const updateData: any = {
        id: inspectionId,
        status: newStatus
      }
      
      if (scheduledDate) {
        updateData.scheduledDate = scheduledDate
      }

      const response = await fetch('/api/inspections', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        onStatusUpdate() // Refresh parent data
      } else {
        alert('Failed to update inspection status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Network error - please try again')
    } finally {
      setLoading(false)
    }
  }

  const handleReschedule = async () => {
    if (!newScheduledDate) {
      alert('Please select a new date')
      return
    }

    await updateInspectionStatus(inspection.id, 'scheduled', newScheduledDate)
    setShowRescheduleModal(false)
    setNewScheduledDate('')
  }

  return (
    <>
      <div className="flex items-center space-x-2">
        {inspection.status === 'scheduled' && (
          <button
            onClick={() => updateInspectionStatus(inspection.id, 'in_progress')}
            disabled={loading}
            className="inline-flex items-center px-3 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 disabled:bg-blue-300"
          >
            <Clock className="h-3 w-3 mr-1" />
            Start
          </button>
        )}
        
        {inspection.status === 'in_progress' && (
          <button
            onClick={() => updateInspectionStatus(inspection.id, 'completed')}
            disabled={loading}
            className="inline-flex items-center px-3 py-1 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 disabled:bg-green-300"
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            Complete
          </button>
        )}

        {inspection.status === 'overdue' && (
          <button
            onClick={() => setShowRescheduleModal(true)}
            disabled={loading}
            className="inline-flex items-center px-3 py-1 bg-orange-600 text-white text-xs rounded-md hover:bg-orange-700 disabled:bg-orange-300"
          >
            <Calendar className="h-3 w-3 mr-1" />
            Reschedule
          </button>
        )}
        
        {(inspection.status === 'completed' || inspection.status === 'in_progress') && (
          <button
            onClick={() => updateInspectionStatus(inspection.id, 'scheduled')}
            disabled={loading}
            className="inline-flex items-center px-3 py-1 bg-gray-500 text-white text-xs rounded-md hover:bg-gray-600 disabled:bg-gray-300"
          >
            <Calendar className="h-3 w-3 mr-1" />
            Reset
          </button>
        )}
      </div>

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Reschedule Inspection</h3>
            <p className="text-gray-600 mb-4">
              {inspection.title} ({inspection.id})
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Scheduled Date & Time
              </label>
              <input
                type="datetime-local"
                value={newScheduledDate}
                onChange={(e) => setNewScheduledDate(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowRescheduleModal(false)
                  setNewScheduledDate('')
                }}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleReschedule}
                disabled={loading || !newScheduledDate}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300"
              >
                {loading ? 'Updating...' : 'Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default StatusActionButtons