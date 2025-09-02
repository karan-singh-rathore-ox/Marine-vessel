import mongoose from 'mongoose'

export interface IWorkOrder {
  id: string
  title: string
  description: string
  
  // Asset Information
  assetId: string
  assetName: string
  assetLocation?: string
  
  // Work Classification
  workType: 'inspection' | 'preventive' | 'corrective' | 'emergency' | 'modification'
  priority: 'low' | 'medium' | 'high' | 'critical'
  category: 'electrical' | 'mechanical' | 'structural' | 'safety' | 'navigation' | 'cargo'
  status: 'draft' | 'open' | 'assigned' | 'in_progress' | 'on_hold' | 'completed' | 'closed' | 'cancelled'
  
  // Personnel
  requestedBy: string
  assignedTo?: string
  supervisorApproval?: string
  department?: string
  
  // Scheduling
  requestDate: Date
  scheduledStartDate?: Date
  scheduledEndDate?: Date
  actualStartDate?: Date
  actualEndDate?: Date
  estimatedHours?: number
  actualHours?: number
  
  // Location and Movement Tracking for KPIs
  location?: {
    area?: string
    deck?: string
    compartment?: string
    position?: {
      x?: number
      y?: number
      z?: number
    }
  }
  
  // Work Details
  procedures?: string[]
  safetyRequirements?: string[]
  permitToWork?: string
  isolationRequired?: boolean
  hotWorkPermit?: boolean
  confinedSpace?: boolean
  
  // Resources
  tools?: Array<{
    name?: string
    required?: boolean
    available?: boolean
  }>
  materials?: Array<{
    name?: string
    partNumber?: string
    quantity?: number
    unit?: string
    cost?: number
  }>
  
  // Completion Details
  workPerformed?: string
  findings?: string
  recommendations?: string
  followUpRequired?: boolean
  followUpWorkOrder?: string
  
  // Quality and Compliance
  inspectionRequired?: boolean
  testingRequired?: boolean
  certificationRequired?: boolean
  
  // Cost Tracking
  laborCost?: number
  materialCost?: number
  contractorCost?: number
  totalCost?: number
  
  // KPI Tracking Data
  metrics?: {
    stepsCount?: number
    timeSpent?: number
    travelTime?: number
    workTime?: number
    deckMovements?: Array<{
      from?: {
        deck?: string
        area?: string
        coordinates?: {
          x?: number
          y?: number
        }
      }
      to?: {
        deck?: string
        area?: string
        coordinates?: {
          x?: number
          y?: number
        }
      }
      timestamp?: Date
      steps?: number
      duration?: number
    }>
    positionLog?: Array<{
      deck?: string
      area?: string
      coordinates?: {
        x?: number
        y?: number
      }
      timestamp?: Date
      activity?: string
    }>
  }
  
  // Attachments and Photos
  attachments?: Array<{
    name?: string
    type?: string
    url?: string
    uploadDate?: Date
  }>
  
  // Comments and Updates
  comments?: Array<{
    author?: string
    comment?: string
    timestamp?: Date
    type?: 'info' | 'warning' | 'error' | 'update'
  }>
}

const WorkOrderSchema = new mongoose.Schema<IWorkOrder>({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  // Asset Information
  assetId: { type: String, required: true },
  assetName: { type: String, required: true },
  assetLocation: { type: String },
  
  // Work Classification
  workType: { 
    type: String, 
    enum: ['inspection', 'preventive', 'corrective', 'emergency', 'modification'], 
    required: true 
  },
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    required: true 
  },
  category: { 
    type: String, 
    enum: ['electrical', 'mechanical', 'structural', 'safety', 'navigation', 'cargo'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['draft', 'open', 'assigned', 'in_progress', 'on_hold', 'completed', 'closed', 'cancelled'], 
    default: 'draft' 
  },
  
  // Personnel
  requestedBy: { type: String, required: true },
  assignedTo: { type: String },
  supervisorApproval: { type: String },
  department: { type: String },
  
  // Scheduling
  requestDate: { type: Date, default: Date.now },
  scheduledStartDate: { type: Date },
  scheduledEndDate: { type: Date },
  actualStartDate: { type: Date },
  actualEndDate: { type: Date },
  estimatedHours: { type: Number },
  actualHours: { type: Number },
  
  // Location
  location: {
    area: { type: String },
    deck: { type: String },
    compartment: { type: String },
    position: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number }
    }
  },
  
  // Work Details
  procedures: [{ type: String }],
  safetyRequirements: [{ type: String }],
  permitToWork: { type: String },
  isolationRequired: { type: Boolean, default: false },
  hotWorkPermit: { type: Boolean, default: false },
  confinedSpace: { type: Boolean, default: false },
  
  // Resources
  tools: [{
    name: { type: String },
    required: { type: Boolean },
    available: { type: Boolean }
  }],
  materials: [{
    name: { type: String },
    partNumber: { type: String },
    quantity: { type: Number },
    unit: { type: String },
    cost: { type: Number }
  }],
  
  // Completion Details
  workPerformed: { type: String },
  findings: { type: String },
  recommendations: { type: String },
  followUpRequired: { type: Boolean, default: false },
  followUpWorkOrder: { type: String },
  
  // Quality and Compliance
  inspectionRequired: { type: Boolean, default: false },
  testingRequired: { type: Boolean, default: false },
  certificationRequired: { type: Boolean, default: false },
  
  // Cost Tracking
  laborCost: { type: Number, default: 0 },
  materialCost: { type: Number, default: 0 },
  contractorCost: { type: Number, default: 0 },
  totalCost: { type: Number, default: 0 },
  
  // KPI Tracking Data
  metrics: {
    stepsCount: { type: Number, default: 0 },
    timeSpent: { type: Number, default: 0 },
    travelTime: { type: Number, default: 0 },
    workTime: { type: Number, default: 0 },
    deckMovements: [{
      from: {
        deck: { type: String },
        area: { type: String },
        coordinates: {
          x: { type: Number },
          y: { type: Number }
        }
      },
      to: {
        deck: { type: String },
        area: { type: String },
        coordinates: {
          x: { type: Number },
          y: { type: Number }
        }
      },
      timestamp: { type: Date },
      steps: { type: Number },
      duration: { type: Number }
    }],
    positionLog: [{
      deck: { type: String },
      area: { type: String },
      coordinates: {
        x: { type: Number },
        y: { type: Number }
      },
      timestamp: { type: Date },
      activity: { type: String }
    }]
  },
  
  // Attachments and Photos
  attachments: [{
    name: { type: String },
    type: { type: String },
    url: { type: String },
    uploadDate: { type: Date }
  }],
  
  // Comments and Updates
  comments: [{
    author: { type: String },
    comment: { type: String },
    timestamp: { type: Date, default: Date.now },
    type: { type: String, enum: ['info', 'warning', 'error', 'update'] }
  }]
}, {
  timestamps: true
})

// Indexes for performance
WorkOrderSchema.index({ assetId: 1 })
WorkOrderSchema.index({ status: 1 })
WorkOrderSchema.index({ assignedTo: 1 })
WorkOrderSchema.index({ priority: 1 })
WorkOrderSchema.index({ scheduledStartDate: 1 })
WorkOrderSchema.index({ workType: 1, category: 1 })
WorkOrderSchema.index({ id: 1 })

export default mongoose.models.WorkOrder || mongoose.model<IWorkOrder>('WorkOrder', WorkOrderSchema)