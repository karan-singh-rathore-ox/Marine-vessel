import mongoose from 'mongoose'

export interface IKPIMetric {
  date: Date
  shift: 'day' | 'night'
  workOrderId: string
  assetId: string
  assetName?: string
  technician: string
  supervisor?: string
  department?: string
  
  // KPI 1: Counting Steps - Movement Efficiency
  totalSteps: number
  stepsBreakdown?: {
    toLocation?: number
    duringWork?: number
    betweenTasks?: number
    returning?: number
  }
  averageStepsPerMinute?: number
  stepsEfficiencyRating?: 'excellent' | 'good' | 'fair' | 'poor'
  
  // KPI 2: Position on Deck - Location Tracking
  deckPositions?: Array<{
    sequence?: number
    deck: string
    area: string
    compartment?: string
    coordinates?: {
      x?: number
      y?: number
      z?: number
    }
    arrivalTime?: Date
    departureTime?: Date
    duration?: number
    activity?: 'inspection' | 'maintenance' | 'travel' | 'preparation' | 'documentation'
    weatherConditions?: string
  }>
  
  // Position Analytics
  positionMetrics?: {
    totalDeckChanges?: number
    mostTimeSpentDeck?: string
    mostTimeSpentArea?: string
    uniqueAreasVisited?: number
    averageTimePerLocation?: number
    longestSingleStay?: number
    shortestSingleStay?: number
    verticalMovements?: number
  }
  
  // KPI 3: Time Taken - Efficiency Metrics
  totalTime: number
  plannedTime: number
  timeBreakdown?: {
    preparation?: number
    travel?: number
    actualWork?: number
    inspection?: number
    documentation?: number
    cleanup?: number
    delays?: number
  }
  
  // Time Efficiency Calculations
  efficiency?: number
  productivity?: number
  delayReasons?: Array<{
    reason?: string
    duration?: number
    category?: 'weather' | 'equipment' | 'materials' | 'safety' | 'coordination' | 'other'
  }>
  
  // Work Quality Metrics
  workQuality?: {
    firstTimeRight?: boolean
    reworkRequired?: boolean
    qualityScore?: number
    safetyIncidents?: number
    nearMisses?: number
  }
  
  // Environmental Factors
  workingConditions?: {
    weather?: string
    seaState?: number
    temperature?: number
    visibility?: string
    windSpeed?: number
  }
  
  // Equipment and Tools Usage
  toolsUsed?: Array<{
    name?: string
    timeUsed?: number
    efficiency?: 'high' | 'medium' | 'low'
  }>
  
  // Performance Benchmarks
  benchmarks?: {
    industryAverage?: {
      steps?: number
      time?: number
      efficiency?: number
    }
    vesselAverage?: {
      steps?: number
      time?: number
      efficiency?: number
    }
    personalBest?: {
      steps?: number
      time?: number
      efficiency?: number
    }
  }
  
  // Calculated KPI Scores
  kpiScores?: {
    stepsScore?: number
    positionScore?: number
    timeScore?: number
    overallScore?: number
  }
  
  // Notes and Observations
  notes?: string
  observations?: string[]
  improvements?: string[]
  
  // Validation Status
  validated?: boolean
  validatedBy?: string
  validationDate?: Date
}

const KPIMetricSchema = new mongoose.Schema<IKPIMetric>({
  date: { type: Date, required: true },
  shift: { type: String, enum: ['day', 'night'], required: true },
  workOrderId: { type: String, required: true },
  assetId: { type: String, required: true },
  assetName: { type: String },
  technician: { type: String, required: true },
  supervisor: { type: String },
  department: { type: String },
  
  // KPI 1: Steps
  totalSteps: { type: Number, required: true, default: 0 },
  stepsBreakdown: {
    toLocation: { type: Number, default: 0 },
    duringWork: { type: Number, default: 0 },
    betweenTasks: { type: Number, default: 0 },
    returning: { type: Number, default: 0 }
  },
  averageStepsPerMinute: { type: Number },
  stepsEfficiencyRating: { 
    type: String, 
    enum: ['excellent', 'good', 'fair', 'poor'] 
  },
  
  // KPI 2: Position
  deckPositions: [{
    sequence: { type: Number },
    deck: { type: String, required: true },
    area: { type: String, required: true },
    compartment: { type: String },
    coordinates: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number }
    },
    arrivalTime: { type: Date },
    departureTime: { type: Date },
    duration: { type: Number },
    activity: { 
      type: String, 
      enum: ['inspection', 'maintenance', 'travel', 'preparation', 'documentation'] 
    },
    weatherConditions: { type: String }
  }],
  
  // Position Analytics
  positionMetrics: {
    totalDeckChanges: { type: Number, default: 0 },
    mostTimeSpentDeck: { type: String },
    mostTimeSpentArea: { type: String },
    uniqueAreasVisited: { type: Number, default: 0 },
    averageTimePerLocation: { type: Number },
    longestSingleStay: { type: Number },
    shortestSingleStay: { type: Number },
    verticalMovements: { type: Number, default: 0 }
  },
  
  // KPI 3: Time
  totalTime: { type: Number, required: true },
  plannedTime: { type: Number, required: true },
  timeBreakdown: {
    preparation: { type: Number, default: 0 },
    travel: { type: Number, default: 0 },
    actualWork: { type: Number, default: 0 },
    inspection: { type: Number, default: 0 },
    documentation: { type: Number, default: 0 },
    cleanup: { type: Number, default: 0 },
    delays: { type: Number, default: 0 }
  },
  
  // Time Efficiency Calculations
  efficiency: { type: Number },
  productivity: { type: Number },
  delayReasons: [{
    reason: { type: String },
    duration: { type: Number },
    category: { 
      type: String, 
      enum: ['weather', 'equipment', 'materials', 'safety', 'coordination', 'other'] 
    }
  }],
  
  // Work Quality Metrics
  workQuality: {
    firstTimeRight: { type: Boolean, default: true },
    reworkRequired: { type: Boolean, default: false },
    qualityScore: { type: Number, min: 1, max: 10 },
    safetyIncidents: { type: Number, default: 0 },
    nearMisses: { type: Number, default: 0 }
  },
  
  // Environmental Factors
  workingConditions: {
    weather: { type: String },
    seaState: { type: Number },
    temperature: { type: Number },
    visibility: { type: String },
    windSpeed: { type: Number }
  },
  
  // Equipment and Tools Usage
  toolsUsed: [{
    name: { type: String },
    timeUsed: { type: Number },
    efficiency: { type: String, enum: ['high', 'medium', 'low'] }
  }],
  
  // Performance Benchmarks
  benchmarks: {
    industryAverage: {
      steps: { type: Number },
      time: { type: Number },
      efficiency: { type: Number }
    },
    vesselAverage: {
      steps: { type: Number },
      time: { type: Number },
      efficiency: { type: Number }
    },
    personalBest: {
      steps: { type: Number },
      time: { type: Number },
      efficiency: { type: Number }
    }
  },
  
  // Calculated KPI Scores
  kpiScores: {
    stepsScore: { type: Number },
    positionScore: { type: Number },
    timeScore: { type: Number },
    overallScore: { type: Number }
  },
  
  // Notes and Observations
  notes: { type: String },
  observations: [{ type: String }],
  improvements: [{ type: String }],
  
  // Validation Status
  validated: { type: Boolean, default: false },
  validatedBy: { type: String },
  validationDate: { type: Date }
}, {
  timestamps: true
})

// Indexes for analytics and reporting
KPIMetricSchema.index({ date: 1 })
KPIMetricSchema.index({ technician: 1, date: 1 })
KPIMetricSchema.index({ workOrderId: 1 })
KPIMetricSchema.index({ assetId: 1 })
KPIMetricSchema.index({ 'kpiScores.overallScore': -1 })
KPIMetricSchema.index({ 'positionMetrics.mostTimeSpentDeck': 1 })

const KPIMetric = mongoose.models.KPIMetric || mongoose.model<IKPIMetric>('KPIMetric', KPIMetricSchema);

export default KPIMetric;