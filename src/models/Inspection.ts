import mongoose from 'mongoose'

export interface IInspection {
  id: string
  title: string
  description?: string
  type: 'SOLAS' | 'MARPOL' | 'VIQ7' | 'Internal' | 'Class' | 'Port_State' | 'Flag_State' | 'ISM'
  
  // Asset Information
  assetId: string
  assetName: string
  assetLocation?: string
  
  // Inspection Classification
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'scheduled' | 'in_progress' | 'completed' | 'overdue' | 'cancelled'
  category: 'safety' | 'environmental' | 'structural' | 'operational' | 'security' | 'statutory'
  
  // Personnel and Authority
  inspector: string
  inspectorCompany?: string
  inspectorCertificate?: string
  witnessedBy?: string
  approvedBy?: string
  
  // Scheduling
  scheduledDate: Date
  scheduledDuration?: number // in hours
  actualStartDate?: Date
  actualEndDate?: Date
  actualDuration?: number // in hours
  nextDue?: Date
  frequency?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually' | 'biannual' | '5_year'
  
  // Inspection Location
  location?: {
    area?: string
    deck?: string
    compartment?: string
    coordinates?: {
      x?: number
      y?: number
      z?: number
    }
  }
  
  // Environmental Conditions
  conditions?: {
    weather?: string
    temperature?: number
    seaState?: number
    windSpeed?: number
    visibility?: string
    vesselStatus?: 'at_sea' | 'at_anchor' | 'in_port' | 'at_berth' | 'dry_dock'
  }
  
  // Inspection Results
  findings: number
  deficiencies: number
  observations: number
  complianceScore?: number // 0-100
  overallRating?: 'excellent' | 'good' | 'satisfactory' | 'marginal' | 'poor'
  
  // Detailed Findings
  inspectionItems?: Array<{
    itemNumber?: number
    description?: string
    requirement?: string // Regulation or standard reference
    status?: 'satisfactory' | 'deficiency' | 'observation' | 'not_applicable'
    severity?: 'minor' | 'major' | 'critical'
    comments?: string
    correctionRequired?: boolean
    correctiveAction?: string
    targetDate?: Date
    responsiblePerson?: string
    photos?: string[]
  }>
  
  // Deficiencies Detail
  deficiencyDetails?: Array<{
    deficiencyNumber?: string
    nature?: string
    regulation?: string
    description?: string
    correctiveAction?: string
    targetCompletionDate?: Date
    actualCompletionDate?: Date
    responsibleOfficer?: string
    status?: 'open' | 'in_progress' | 'completed' | 'verified'
    verifiedBy?: string
    verificationDate?: Date
  }>
  
  // Compliance and Regulatory
  regulatoryFramework?: string
  applicableConventions?: string[]
  certificatesAffected?: Array<{
    certificateName?: string
    certificateNumber?: string
    issueDate?: Date
    expiryDate?: Date
    status?: 'valid' | 'suspended' | 'withdrawn' | 'expired'
  }>
  
  // Follow-up Actions
  followUpRequired?: boolean
  followUpInspectionId?: string
  reinspectionRequired?: boolean
  reinspectionDate?: Date
  
  // Documentation
  inspectionReport?: {
    reportNumber?: string
    reportDate?: Date
    reportUrl?: string
    reportStatus?: 'draft' | 'final' | 'approved' | 'distributed'
  }
  
  attachments?: Array<{
    name?: string
    type?: 'photo' | 'document' | 'drawing' | 'certificate' | 'report'
    url?: string
    uploadDate?: Date
    description?: string
  }>
  
  // Risk Assessment
  riskAssessment?: {
    riskLevel?: 'low' | 'medium' | 'high' | 'critical'
    likelihood?: number // 1-5
    consequence?: number // 1-5
    riskScore?: number
    mitigationMeasures?: string[]
  }
  
  // Quality Assurance
  reviewedBy?: string
  reviewDate?: Date
  qualityScore?: number // 1-10
  inspectorPerformance?: {
    thoroughness?: number // 1-10
    accuracy?: number // 1-10
    timeliness?: number // 1-10
    professionalism?: number // 1-10
  }
  
  // Comments and Notes
  inspectorComments?: string
  managementComments?: string
  lessonLearned?: string[]
  recommendations?: string[]
  
  // Metrics for KPI Integration
  metrics?: {
    preparationTime?: number // minutes
    inspectionTime?: number // minutes
    reportingTime?: number // minutes
    stepsCount?: number
    areasInspected?: number
    itemsChecked?: number
    deficiencyRate?: number // percentage
  }
}

const InspectionSchema = new mongoose.Schema<IInspection>({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  type: { 
    type: String, 
    enum: ['SOLAS', 'MARPOL', 'VIQ7', 'Internal', 'Class', 'Port_State', 'Flag_State', 'ISM'], 
    required: true 
  },
  
  // Asset Information
  assetId: { type: String, required: true },
  assetName: { type: String, required: true },
  assetLocation: { type: String },
  
  // Inspection Classification
  priority: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    required: true 
  },
  status: { 
    type: String, 
    enum: ['scheduled', 'in_progress', 'completed', 'overdue', 'cancelled'], 
    default: 'scheduled' 
  },
  category: { 
    type: String, 
    enum: ['safety', 'environmental', 'structural', 'operational', 'security', 'statutory'] 
  },
  
  // Personnel
  inspector: { type: String, required: true },
  inspectorCompany: { type: String },
  inspectorCertificate: { type: String },
  witnessedBy: { type: String },
  approvedBy: { type: String },
  
  // Scheduling
  scheduledDate: { type: Date, required: true },
  scheduledDuration: { type: Number },
  actualStartDate: { type: Date },
  actualEndDate: { type: Date },
  actualDuration: { type: Number },
  nextDue: { type: Date },
  frequency: { 
    type: String, 
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'annually', 'biannual', '5_year'] 
  },
  
  // Location
  location: {
    area: { type: String },
    deck: { type: String },
    compartment: { type: String },
    coordinates: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number }
    }
  },
  
  // Environmental Conditions
  conditions: {
    weather: { type: String },
    temperature: { type: Number },
    seaState: { type: Number },
    windSpeed: { type: Number },
    visibility: { type: String },
    vesselStatus: { 
      type: String, 
      enum: ['at_sea', 'at_anchor', 'in_port', 'at_berth', 'dry_dock'] 
    }
  },
  
  // Results
  findings: { type: Number, default: 0 },
  deficiencies: { type: Number, default: 0 },
  observations: { type: Number, default: 0 },
  complianceScore: { type: Number, min: 0, max: 100 },
  overallRating: { 
    type: String, 
    enum: ['excellent', 'good', 'satisfactory', 'marginal', 'poor'] 
  },
  
  // Detailed Findings
  inspectionItems: [{
    itemNumber: { type: Number },
    description: { type: String },
    requirement: { type: String },
    status: { 
      type: String, 
      enum: ['satisfactory', 'deficiency', 'observation', 'not_applicable'] 
    },
    severity: { type: String, enum: ['minor', 'major', 'critical'] },
    comments: { type: String },
    correctionRequired: { type: Boolean, default: false },
    correctiveAction: { type: String },
    targetDate: { type: Date },
    responsiblePerson: { type: String },
    photos: [{ type: String }]
  }],
  
  // Deficiencies Detail
  deficiencyDetails: [{
    deficiencyNumber: { type: String },
    nature: { type: String },
    regulation: { type: String },
    description: { type: String },
    correctiveAction: { type: String },
    targetCompletionDate: { type: Date },
    actualCompletionDate: { type: Date },
    responsibleOfficer: { type: String },
    status: { 
      type: String, 
      enum: ['open', 'in_progress', 'completed', 'verified'], 
      default: 'open' 
    },
    verifiedBy: { type: String },
    verificationDate: { type: Date }
  }],
  
  // Compliance
  regulatoryFramework: { type: String },
  applicableConventions: [{ type: String }],
  certificatesAffected: [{
    certificateName: { type: String },
    certificateNumber: { type: String },
    issueDate: { type: Date },
    expiryDate: { type: Date },
    status: { 
      type: String, 
      enum: ['valid', 'suspended', 'withdrawn', 'expired'] 
    }
  }],
  
  // Follow-up
  followUpRequired: { type: Boolean, default: false },
  followUpInspectionId: { type: String },
  reinspectionRequired: { type: Boolean, default: false },
  reinspectionDate: { type: Date },
  
  // Documentation
  inspectionReport: {
    reportNumber: { type: String },
    reportDate: { type: Date },
    reportUrl: { type: String },
    reportStatus: { 
      type: String, 
      enum: ['draft', 'final', 'approved', 'distributed'] 
    }
  },
  
  attachments: [{
    name: { type: String },
    type: { 
      type: String, 
      enum: ['photo', 'document', 'drawing', 'certificate', 'report'] 
    },
    url: { type: String },
    uploadDate: { type: Date },
    description: { type: String }
  }],
  
  // Risk Assessment
  riskAssessment: {
    riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
    likelihood: { type: Number, min: 1, max: 5 },
    consequence: { type: Number, min: 1, max: 5 },
    riskScore: { type: Number },
    mitigationMeasures: [{ type: String }]
  },
  
  // Quality Assurance
  reviewedBy: { type: String },
  reviewDate: { type: Date },
  qualityScore: { type: Number, min: 1, max: 10 },
  inspectorPerformance: {
    thoroughness: { type: Number, min: 1, max: 10 },
    accuracy: { type: Number, min: 1, max: 10 },
    timeliness: { type: Number, min: 1, max: 10 },
    professionalism: { type: Number, min: 1, max: 10 }
  },
  
  // Comments
  inspectorComments: { type: String },
  managementComments: { type: String },
  lessonLearned: [{ type: String }],
  recommendations: [{ type: String }],
  
  // Metrics
  metrics: {
    preparationTime: { type: Number },
    inspectionTime: { type: Number },
    reportingTime: { type: Number },
    stepsCount: { type: Number },
    areasInspected: { type: Number },
    itemsChecked: { type: Number },
    deficiencyRate: { type: Number }
  }
}, {
  timestamps: true
})

// Indexes for performance
InspectionSchema.index({ assetId: 1 })
InspectionSchema.index({ status: 1 })
InspectionSchema.index({ type: 1 })
InspectionSchema.index({ inspector: 1 })
InspectionSchema.index({ scheduledDate: 1 })
InspectionSchema.index({ priority: 1 })
InspectionSchema.index({ complianceScore: -1 })
InspectionSchema.index({ nextDue: 1 })
InspectionSchema.index({ id: 1 })

const Inspection = mongoose.models.Inspection || mongoose.model<IInspection>('Inspection', InspectionSchema);

export default Inspection;