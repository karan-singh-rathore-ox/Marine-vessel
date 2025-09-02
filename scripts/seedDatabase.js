const mongoose = require('mongoose');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/marine-vessel-management';

// Asset Schema
const AssetSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String },
  level: { type: Number, required: true },
  parentId: { type: String, default: null },
  assetType: { 
    type: String, 
    enum: ['vessel', 'area', 'system', 'equipment', 'component'], 
    required: true 
  },
  location: { type: String },
  manufacturer: { type: String },
  model: { type: String },
  serialNumber: { type: String },
  installationDate: { type: Date },
  criticalityRating: { 
    type: String, 
    enum: ['low', 'medium', 'high', 'critical'], 
    default: 'medium' 
  },
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'maintenance', 'retired'], 
    default: 'active' 
  },
  inspectionFrequency: { type: String },
  lastInspection: { type: Date },
  nextInspection: { type: Date },
  position: {
    deck: { type: String },
    area: { type: String },
    coordinates: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number }
    }
  },
  riskFactors: [{ type: String }]
}, { timestamps: true });

// WorkOrder Schema
const WorkOrderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  assetId: { type: String, required: true },
  assetName: { type: String, required: true },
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
    enum: ['draft', 'open', 'assigned', 'in_progress', 'completed', 'closed', 'cancelled','scheduled','overdue'], 
    default: 'draft' 
  },
  requestedBy: { type: String, required: true },
  assignedTo: { type: String },
  department: { type: String },
  requestDate: { type: Date, default: Date.now },
  scheduledStartDate: { type: Date },
  actualStartDate: { type: Date },
  actualEndDate: { type: Date },
  estimatedHours: { type: Number },
  actualHours: { type: Number },
  location: {
    area: { type: String },
    deck: { type: String },
    position: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number }
    }
  },
  workPerformed: { type: String },
  findings: { type: String },
  recommendations: { type: String },
  laborCost: { type: Number, default: 0 },
  materialCost: { type: Number, default: 0 },
  totalCost: { type: Number, default: 0 },
  metrics: {
    stepsCount: { type: Number, default: 0 },
    timeSpent: { type: Number, default: 0 },
    travelTime: { type: Number, default: 0 },
    workTime: { type: Number, default: 0 }
  }
}, { timestamps: true });

// KPI Metric Schema
const KPIMetricSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  shift: { type: String, enum: ['day', 'night'], required: true },
  workOrderId: { type: String, required: true },
  assetId: { type: String, required: true },
  assetName: { type: String },
  technician: { type: String, required: true },
  supervisor: { type: String },
  department: { type: String },
  totalSteps: { type: Number, required: true },
  stepsBreakdown: {
    toLocation: { type: Number },
    duringWork: { type: Number },
    betweenTasks: { type: Number },
    returning: { type: Number }
  },
  averageStepsPerMinute: { type: Number },
  stepsEfficiencyRating: { 
    type: String, 
    enum: ['excellent', 'good', 'fair', 'poor'] 
  },
  deckPositions: [{
    sequence: { type: Number },
    deck: { type: String },
    area: { type: String },
    compartment: { type: String },
    coordinates: {
      x: { type: Number },
      y: { type: Number },
      z: { type: Number }
    },
    arrivalTime: { type: Date },
    departureTime: { type: Date },
    duration: { type: Number },
    activity: { type: String },
    weatherConditions: { type: String }
  }],
  positionMetrics: {
    totalDeckChanges: { type: Number },
    mostTimeSpentDeck: { type: String },
    mostTimeSpentArea: { type: String },
    uniqueAreasVisited: { type: Number },
    averageTimePerLocation: { type: Number },
    longestSingleStay: { type: Number },
    shortestSingleStay: { type: Number },
    verticalMovements: { type: Number }
  },
  totalTime: { type: Number, required: true },
  plannedTime: { type: Number, required: true },
  timeBreakdown: {
    preparation: { type: Number },
    travel: { type: Number },
    actualWork: { type: Number },
    inspection: { type: Number },
    documentation: { type: Number },
    cleanup: { type: Number },
    delays: { type: Number }
  },
  efficiency: { type: Number },
  productivity: { type: Number },
  delayReasons: [{
    reason: { type: String },
    duration: { type: Number },
    category: { type: String }
  }],
  workQuality: {
    firstTimeRight: { type: Boolean },
    reworkRequired: { type: Boolean },
    qualityScore: { type: Number },
    safetyIncidents: { type: Number },
    nearMisses: { type: Number }
  },
  workingConditions: {
    weather: { type: String },
    seaState: { type: Number },
    temperature: { type: Number },
    visibility: { type: String },
    windSpeed: { type: Number }
  },
  toolsUsed: [{
    name: { type: String },
    timeUsed: { type: Number },
    efficiency: { type: String }
  }],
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
  kpiScores: {
    stepsScore: { type: Number },
    positionScore: { type: Number },
    timeScore: { type: Number },
    overallScore: { type: Number }
  },
  notes: { type: String },
  observations: [{ type: String }],
  improvements: [{ type: String }],
  validated: { type: Boolean, default: false },
  validatedBy: { type: String },
  validationDate: { type: Date }
}, { timestamps: true });

// Inspection Schema
const InspectionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  type: { 
    type: String, 
    enum: ['SOLAS', 'MARPOL', 'VIQ7', 'Internal', 'Class', 'Port_State', 'Flag_State', 'ISM'], 
    required: true 
  },
  assetId: { type: String, required: true },
  assetName: { type: String, required: true },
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
  inspector: { type: String, required: true },
  inspectorCompany: { type: String },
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
  location: {
    area: { type: String },
    deck: { type: String },
    compartment: { type: String }
  },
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
  findings: { type: Number, default: 0 },
  deficiencies: { type: Number, default: 0 },
  observations: { type: Number, default: 0 },
  complianceScore: { type: Number, min: 0, max: 100 },
  overallRating: { 
    type: String, 
    enum: ['excellent', 'good', 'satisfactory', 'marginal', 'poor'] 
  },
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
    targetDate: { type: Date }
  }],
  deficiencyDetails: [{
    deficiencyNumber: { type: String },
    nature: { type: String },
    regulation: { type: String },
    description: { type: String },
    correctiveAction: { type: String },
    targetCompletionDate: { type: Date },
    responsibleOfficer: { type: String },
    status: { 
      type: String, 
      enum: ['open', 'in_progress', 'completed', 'verified'], 
      default: 'open' 
    }
  }],
  regulatoryFramework: { type: String },
  applicableConventions: [{ type: String }],
  inspectorComments: { type: String },
  managementComments: { type: String },
  recommendations: [{ type: String }],
  metrics: {
    preparationTime: { type: Number },
    inspectionTime: { type: Number },
    reportingTime: { type: Number },
    stepsCount: { type: Number },
    areasInspected: { type: Number },
    itemsChecked: { type: Number },
    deficiencyRate: { type: Number }
  }
}, { timestamps: true });

// Create models
const Asset = mongoose.models.Asset || mongoose.model('Asset', AssetSchema);
const WorkOrder = mongoose.models.WorkOrder || mongoose.model('WorkOrder', WorkOrderSchema);
const KPIMetric = mongoose.models.KPIMetric || mongoose.model('KPIMetric', KPIMetricSchema);
const Inspection = mongoose.models.Inspection || mongoose.model('Inspection', InspectionSchema);

// COMPLETE ASSET DATA - All 39 Maritime Assets
const completeAssetData = [
  // Level 1: Vessel
  {
    id: "VES-001",
    name: "M/T Ocean Pioneer",
    description: "Double Hull Oil/Chemical Tanker - 75,000 DWT",
    level: 1,
    parentId: null,
    assetType: "vessel",
    location: "International Waters",
    manufacturer: "Hyundai Heavy Industries",
    model: "VLCC-2020",
    serialNumber: "HHI-2020-39",
    installationDate: new Date("2020-06-15"),
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "annual",
    position: {
      deck: "All Decks",
      coordinates: { x: 0, y: 0, z: 0 }
    },
    riskFactors: ["Fire", "Explosion", "Pollution", "Collision"]
  },

  // Level 2: Areas (7 items)
  {
    id: "LOC-BRIDGE",
    name: "Bridge & Navigation Area",
    description: "Wheelhouse, Chart Room, and Navigation Equipment Area",
    level: 2,
    parentId: "VES-001",
    assetType: "area",
    location: "Upper Deck - Superstructure",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Navigation Deck", area: "Bridge" },
    riskFactors: ["Navigation Failure", "Communication Loss"]
  },
  {
    id: "LOC-DECK",
    name: "Main Deck & Weather Deck",
    description: "Main Deck, Superstructure, and Open Working Areas",
    level: 2,
    parentId: "VES-001",
    assetType: "area",
    location: "Main Deck Level",
    criticalityRating: "high",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Main Deck", area: "Weather Deck" },
    riskFactors: ["Weather Damage", "Structural Failure"]
  },
  {
    id: "LOC-CARGO",
    name: "Cargo Area",
    description: "Cargo Tanks, Manifolds, and Associated Spaces",
    level: 2,
    parentId: "VES-001",
    assetType: "area",
    location: "Cargo Section - Tanks 1-12",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Tank Top", area: "Cargo Area" },
    riskFactors: ["Fire", "Explosion", "Chemical Exposure"]
  },
  {
    id: "LOC-PUMP",
    name: "Cargo Pump Room",
    description: "Cargo Pump Room and Associated Equipment",
    level: 2,
    parentId: "VES-001",
    assetType: "area",
    location: "Aft Cargo Section",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Tank Top", area: "Pump Room" },
    riskFactors: ["Fire", "Explosion", "Toxic Gas"]
  },
  {
    id: "LOC-ENG",
    name: "Engine Room & Machinery Spaces",
    description: "Main Engine Room, Auxiliary Machinery, and Workshop",
    level: 2,
    parentId: "VES-001",
    assetType: "area",
    location: "Aft Section - Engine Room",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Engine Room", area: "Machinery Space" },
    riskFactors: ["Fire", "Machinery Failure", "Hot Surfaces"]
  },
  {
    id: "LOC-STEER",
    name: "Steering Gear Room",
    description: "Steering Gear Compartment and Related Equipment",
    level: 2,
    parentId: "VES-001",
    assetType: "area",
    location: "Stern - Below Main Deck",
    criticalityRating: "high",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Steering Deck", area: "Stern" },
    riskFactors: ["Hydraulic Failure", "Steering Loss"]
  },
  {
    id: "LOC-ACCOM",
    name: "Accommodation & Service Spaces",
    description: "Crew Quarters, Galley, Hospital, and Recreation Areas",
    level: 2,
    parentId: "VES-001",
    assetType: "area",
    location: "Superstructure",
    criticalityRating: "medium",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Accommodation", area: "Superstructure" },
    riskFactors: ["Fire", "Medical Emergency"]
  },

  // Level 3: Systems (10 items)
  {
    id: "SYS-NAV",
    name: "Navigation & Communication System",
    description: "ECDIS, GNSS, VDR, AIS, GMDSS, and Communication Equipment",
    level: 3,
    parentId: "LOC-BRIDGE",
    assetType: "system",
    location: "Bridge - Navigation Console",
    manufacturer: "Furuno/JRC",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Navigation Deck", area: "Bridge Console" },
    riskFactors: ["Navigation Error", "Communication Failure"]
  },
  {
    id: "SYS-MOOR",
    name: "Mooring & Anchoring System",
    description: "Winches, Windlass, Mooring Lines, and Anchor Equipment",
    level: 3,
    parentId: "LOC-DECK",
    assetType: "system",
    location: "Forecastle & Aft Deck",
    manufacturer: "MacGregor",
    criticalityRating: "high",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Main Deck", area: "Forecastle" },
    riskFactors: ["Line Failure", "Winch Malfunction"]
  },
  {
    id: "SYS-CARGO",
    name: "Cargo Transfer System",
    description: "Cargo Pipelines, Manifolds, Hoses, and Loading Arms",
    level: 3,
    parentId: "LOC-CARGO",
    assetType: "system",
    location: "Cargo Manifold - Port & Starboard",
    manufacturer: "FMC Technologies",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Main Deck", area: "Cargo Manifold" },
    riskFactors: ["Spillage", "Fire", "Explosion"]
  },
  {
    id: "SYS-IGS",
    name: "Inert Gas System",
    description: "IGS Generators, Deck Water Seals, P/V Breakers",
    level: 3,
    parentId: "LOC-CARGO",
    assetType: "system",
    location: "IGS Room - Funnel Casing",
    manufacturer: "Alfa Laval",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Upper Deck", area: "IGS Room" },
    riskFactors: ["Oxygen Deficiency", "Fire"]
  },
  {
    id: "SYS-PUMP",
    name: "Cargo & Ballast Pump System",
    description: "Cargo Pumps, Stripping Pumps, and Ballast Pumps",
    level: 3,
    parentId: "LOC-PUMP",
    assetType: "system",
    location: "Pump Room",
    manufacturer: "Framo",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Pump Room", area: "Pump Bay" },
    riskFactors: ["Pump Failure", "Leakage", "Fire"]
  },
  {
    id: "SYS-PROP",
    name: "Main Propulsion System",
    description: "Main Engine, Reduction Gearbox, Propeller, and Shaft",
    level: 3,
    parentId: "LOC-ENG",
    assetType: "system",
    location: "Engine Room - Main Engine Platform",
    manufacturer: "MAN B&W",
    model: "6G70ME-C9.5",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Engine Room", area: "Main Engine" },
    riskFactors: ["Engine Failure", "Fire"]
  },
  {
    id: "SYS-ELEC",
    name: "Electrical Power System",
    description: "Generators, Main Switchboard, Emergency Generator",
    level: 3,
    parentId: "LOC-ENG",
    assetType: "system",
    location: "Engine Room - Electrical Workshop",
    manufacturer: "Wartsila/ABB",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Engine Room", area: "Electrical Room" },
    riskFactors: ["Power Failure", "Electrical Fire"]
  },
  {
    id: "SYS-FIRE",
    name: "Fire Detection & Suppression System",
    description: "Fire Pumps, Sprinkler System, CO2 System, Fire Detection",
    level: 3,
    parentId: "LOC-ENG",
    assetType: "system",
    location: "Engine Room - Safety Station",
    manufacturer: "Consilium/Marioff",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Engine Room", area: "Fire Station" },
    riskFactors: ["Fire Spread", "System Failure"]
  },
  {
    id: "SYS-STEER",
    name: "Steering Gear System",
    description: "Hydraulic Steering Gear, Rudder, and Control Systems",
    level: 3,
    parentId: "LOC-STEER",
    assetType: "system",
    location: "Steering Gear Room",
    manufacturer: "Rolls-Royce",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Steering Deck", area: "Hydraulic Unit" },
    riskFactors: ["Steering Failure", "Hydraulic Leak"]
  },
  {
    id: "SYS-LIFE",
    name: "Life-Saving Appliances",
    description: "Lifeboats, Life Rafts, Immersion Suits, and Survival Equipment",
    level: 3,
    parentId: "LOC-ACCOM",
    assetType: "system",
    location: "Boat Deck - Port & Starboard",
    manufacturer: "Norsafe/Viking",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Boat Deck", area: "Lifeboat Station" },
    riskFactors: ["Emergency Evacuation Failure"]
  },

  // Level 4: Equipment (10 items)
  {
    id: "EQ-RADAR-001",
    name: "X-Band Radar Unit",
    description: "Primary Navigation Radar - 25kW X-Band",
    level: 4,
    parentId: "SYS-NAV",
    assetType: "equipment",
    manufacturer: "Furuno",
    model: "FAR-3220",
    serialNumber: "FR-2023-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "monthly",
    position: { deck: "Radar Mast", area: "Antenna Platform" }
  },
  {
    id: "EQ-MANIFOLD-001",
    name: "Port Cargo Manifold",
    description: "16-inch Cargo Manifold with Remotely Operated Valves",
    level: 4,
    parentId: "SYS-CARGO",
    assetType: "equipment",
    manufacturer: "FMC Technologies",
    model: "CM-400-16",
    serialNumber: "FMC-2020-CM-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Main Deck", area: "Port Manifold" }
  },
  {
    id: "EQ-ENG-001",
    name: "Main Engine",
    description: "MAN B&W 6G70ME-C9.5 Two-Stroke Engine",
    level: 4,
    parentId: "SYS-PROP",
    assetType: "equipment",
    manufacturer: "MAN Energy Solutions",
    model: "6G70ME-C9.5",
    serialNumber: "MAN-2020-ME-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Engine Room", area: "Main Engine Platform" }
  },
  {
    id: "EQ-EGEN-001",
    name: "Emergency Generator",
    description: "Wartsila Emergency Diesel Generator Set",
    level: 4,
    parentId: "SYS-ELEC",
    assetType: "equipment",
    manufacturer: "Wartsila",
    model: "W26-440kW",
    serialNumber: "WTS-2020-EG-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Upper Deck", area: "Emergency Generator Room" }
  },
  {
    id: "EQ-PUMP-001",
    name: "Cargo Pump No. 1",
    description: "Framo Centrifugal Cargo Pump",
    level: 4,
    parentId: "SYS-PUMP",
    assetType: "equipment",
    manufacturer: "Framo",
    model: "CP-2500",
    serialNumber: "FR-2020-CP-001",
    criticalityRating: "high",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Pump Room", area: "Pump Bay 1" }
  },
  {
    id: "EQ-FPUMP-001",
    name: "Main Fire Pump",
    description: "Centrifugal Fire Pump - Main Fire Fighting System",
    level: 4,
    parentId: "SYS-FIRE",
    assetType: "equipment",
    manufacturer: "Grundfos",
    model: "FP-180-300",
    serialNumber: "GR-2020-FP-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Engine Room", area: "Fire Pump Room" }
  },
  {
    id: "EQ-BOAT-001",
    name: "Port Lifeboat",
    description: "Totally Enclosed Motor Lifeboat - 25 Persons",
    level: 4,
    parentId: "SYS-LIFE",
    assetType: "equipment",
    manufacturer: "Norsafe",
    model: "GES-25",
    serialNumber: "NS-2020-LB-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "monthly",
    position: { deck: "Boat Deck", area: "Port Lifeboat Station" }
  },
  {
    id: "EQ-GEAR-001",
    name: "Main Steering Gear",
    description: "Electro-Hydraulic Steering Gear Unit",
    level: 4,
    parentId: "SYS-STEER",
    assetType: "equipment",
    manufacturer: "Rolls-Royce",
    model: "Aquamaster-200",
    serialNumber: "RR-2020-SG-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Steering Deck", area: "Main Unit" }
  },
  {
    id: "EQ-WINDLASS-001",
    name: "Combined Windlass",
    description: "Electric Combined Anchor Windlass & Mooring Winch",
    level: 4,
    parentId: "SYS-MOOR",
    assetType: "equipment",
    manufacturer: "MacGregor",
    model: "VTW-40",
    serialNumber: "MG-2020-WL-001",
    criticalityRating: "high",
    status: "active",
    inspectionFrequency: "monthly",
    position: { deck: "Forecastle", area: "Windlass Platform" }
  },
  {
    id: "EQ-IGS-001",
    name: "Inert Gas Generator",
    description: "Flue Gas Type Inert Gas Generator",
    level: 4,
    parentId: "SYS-IGS",
    assetType: "equipment",
    manufacturer: "Alfa Laval",
    model: "IGG-1200",
    serialNumber: "AL-2020-IGS-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "daily",
    position: { deck: "Upper Deck", area: "IGS Generator Room" }
  },

  // Level 5: Components (11 items)
  {
    id: "COMP-ANT-001",
    name: "Radar Antenna Assembly",
    description: "X-Band Slotted Waveguide Antenna",
    level: 5,
    parentId: "EQ-RADAR-001",
    assetType: "component",
    manufacturer: "Furuno",
    model: "ANT-25kW-X",
    serialNumber: "FR-ANT-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "quarterly",
    position: { deck: "Radar Mast", area: "Antenna" }
  },
  {
    id: "COMP-TURBO-001",
    name: "Turbocharger Unit",
    description: "Main Engine Turbocharger - Exhaust Gas Driven",
    level: 5,
    parentId: "EQ-ENG-001",
    assetType: "component",
    manufacturer: "ABB Turbocharging",
    model: "A265-L",
    serialNumber: "ABB-TC-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "monthly",
    position: { deck: "Engine Room", area: "Main Engine Top" }
  },
  {
    id: "COMP-IMP-001",
    name: "Cargo Pump Impeller",
    description: "Bronze Impeller - Chemical Resistant Coating",
    level: 5,
    parentId: "EQ-PUMP-001",
    assetType: "component",
    manufacturer: "Framo",
    model: "IMP-2500-BR",
    serialNumber: "FR-IMP-001",
    criticalityRating: "high",
    status: "active",
    inspectionFrequency: "annually",
    position: { deck: "Pump Room", area: "Pump 1 Casing" }
  },
  {
    id: "COMP-ALT-001",
    name: "Alternator Assembly",
    description: "Synchronous Alternator - 440kW, 440V, 60Hz",
    level: 5,
    parentId: "EQ-EGEN-001",
    assetType: "component",
    manufacturer: "Stamford",
    model: "UCI274F",
    serialNumber: "STF-ALT-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "quarterly",
    position: { deck: "Upper Deck", area: "E-Gen Alternator" }
  },
  {
    id: "COMP-FPIMP-001",
    name: "Fire Pump Impeller",
    description: "Bronze Impeller - Seawater Service",
    level: 5,
    parentId: "EQ-FPUMP-001",
    assetType: "component",
    manufacturer: "Grundfos",
    model: "IMP-FP-180",
    serialNumber: "GR-FPIMP-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "annually",
    position: { deck: "Engine Room", area: "Fire Pump Casing" }
  },
  {
    id: "COMP-LBENG-001",
    name: "Lifeboat Diesel Engine",
    description: "Water-Cooled Diesel Engine for Lifeboat Propulsion",
    level: 5,
    parentId: "EQ-BOAT-001",
    assetType: "component",
    manufacturer: "Norsafe/Yanmar",
    model: "3YM30",
    serialNumber: "YM-LB-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "monthly",
    position: { deck: "Boat Deck", area: "Lifeboat Engine" }
  },
  {
    id: "COMP-CYL-001",
    name: "Hydraulic Steering Cylinder",
    description: "Main Hydraulic Ram - Port Side",
    level: 5,
    parentId: "EQ-GEAR-001",
    assetType: "component",
    manufacturer: "Rolls-Royce",
    model: "HC-200-P",
    serialNumber: "RR-CYL-P-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "monthly",
    position: { deck: "Steering Deck", area: "Port Cylinder" }
  },
  {
    id: "COMP-WLMOT-001",
    name: "Windlass Electric Motor",
    description: "AC Electric Motor - Variable Speed Drive",
    level: 5,
    parentId: "EQ-WINDLASS-001",
    assetType: "component",
    manufacturer: "Siemens",
    model: "1LA7166-4AA60",
    serialNumber: "SIE-WLM-001",
    criticalityRating: "high",
    status: "active",
    inspectionFrequency: "quarterly",
    position: { deck: "Forecastle", area: "Windlass Motor" }
  },
  {
    id: "COMP-BLOWER-001",
    name: "IGS Circulation Blower",
    description: "Centrifugal Blower for Inert Gas Circulation",
    level: 5,
    parentId: "EQ-IGS-001",
    assetType: "component",
    manufacturer: "Alfa Laval",
    model: "BL-IGS-1200",
    serialNumber: "AL-BL-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "monthly",
    position: { deck: "Upper Deck", area: "IGS Blower" }
  },
  {
    id: "COMP-VALVE-001",
    name: "Cargo Manifold Valve",
    description: "16-inch Butterfly Valve - Pneumatic Operation",
    level: 5,
    parentId: "EQ-MANIFOLD-001",
    assetType: "component",
    manufacturer: "Bray",
    model: "S20-16-SS316",
    serialNumber: "BR-MV-001",
    criticalityRating: "critical",
    status: "active",
    inspectionFrequency: "weekly",
    position: { deck: "Main Deck", area: "Port Manifold Valve" }
  },
  {
    id: "COMP-BATT-001",
    name: "Emergency Generator Battery Bank",
    description: "Lead-Acid Battery Bank for E-Gen Starting",
    level: 5,
    parentId: "EQ-EGEN-001",
    assetType: "component",
    manufacturer: "Exide",
    model: "ES3000-24V",
    serialNumber: "EX-BATT-001",
    criticalityRating: "high",
    status: "active",
    inspectionFrequency: "monthly",
    position: { deck: "Upper Deck", area: "E-Gen Battery Room" }
  }
];

// COMPREHENSIVE WORK ORDERS - 10 Different Statuses & Types
const workOrdersData = [
  {
    id: "WO-2025-001",
    title: "Cargo Pump No.1 Mechanical Seal Replacement",
    description: "Replace worn mechanical seal on cargo pump causing excessive leakage. Scheduled maintenance to prevent operational failure.",
    assetId: "EQ-PUMP-001",
    assetName: "Cargo Pump No. 1",
    workType: "corrective",
    priority: "high",
    category: "mechanical",
    status: "completed",
    requestedBy: "Chief Officer",
    assignedTo: "2nd Engineer",
    department: "Engine Department",
    requestDate: new Date("2025-01-15"),
    scheduledStartDate: new Date("2025-01-16T08:00:00"),
    actualStartDate: new Date("2025-01-16T08:15:00"),
    actualEndDate: new Date("2025-01-16T13:45:00"),
    estimatedHours: 6,
    actualHours: 5.5,
    location: {
      area: "Pump Room",
      deck: "Pump Room",
      position: { x: 175, y: 3, z: 0 }
    },
    workPerformed: "Replaced mechanical seal and O-rings, tested pump operation successfully. No leakage observed after testing.",
    findings: "Mechanical seal completely worn out, causing 2L/min leakage. O-rings hardened due to chemical exposure.",
    recommendations: "Monitor seal condition monthly, consider upgrading to higher-grade seal material for chemical resistance",
    laborCost: 220,
    materialCost: 450,
    totalCost: 670,
    metrics: {
      stepsCount: 1250,
      timeSpent: 330,
      travelTime: 45,
      workTime: 285
    }
  },
  {
    id: "WO-2025-002",
    title: "Navigation Equipment Monthly Inspection",
    description: "Monthly inspection of all bridge navigation equipment per SOLAS requirements and manufacturer specifications",
    assetId: "SYS-NAV",
    assetName: "Navigation & Communication System",
    workType: "inspection",
    priority: "medium",
    category: "navigation",
    status: "completed",
    requestedBy: "Captain",
    assignedTo: "Chief Officer",
    department: "Deck Department",
    requestDate: new Date("2025-01-20"),
    scheduledStartDate: new Date("2025-01-20T14:00:00"),
    actualStartDate: new Date("2025-01-20T14:00:00"),
    actualEndDate: new Date("2025-01-20T16:00:00"),
    estimatedHours: 2,
    actualHours: 2,
    location: {
      area: "Bridge",
      deck: "Navigation Deck",
      position: { x: 137, y: 0, z: 20 }
    },
    workPerformed: "All navigation equipment tested and calibrated according to manufacturer specifications. GPS accuracy verified, radar performance confirmed.",
    findings: "All systems operational within normal parameters. Minor compass deviation noted and corrected.",
    recommendations: "Continue monthly inspections as scheduled",
    totalCost: 0,
    metrics: {
      stepsCount: 890,
      timeSpent: 120
    }
  },
  {
    id: "WO-2025-003",
    title: "Main Engine Turbocharger Cleaning",
    description: "Scheduled cleaning of main engine turbocharger compressor side to maintain optimal performance",
    assetId: "COMP-TURBO-001",
    assetName: "Turbocharger Unit",
    workType: "preventive",
    priority: "medium",
    category: "mechanical",
    status: "in_progress",
    requestedBy: "Chief Engineer",
    assignedTo: "3rd Engineer",
    department: "Engine Department",
    requestDate: new Date("2025-01-22"),
    scheduledStartDate: new Date("2025-01-25T09:00:00"),
    actualStartDate: new Date("2025-01-25T09:15:00"),
    estimatedHours: 8,
    location: {
      area: "Main Engine",
      deck: "Engine Room",
      position: { x: 100, y: 50, z: -10 }
    },
    laborCost: 320,
    materialCost: 150,
    totalCost: 470,
    metrics: {
      stepsCount: 1180,
      timeSpent: 240
    }
  },
  {
    id: "WO-2025-004",
    title: "Fire Pump Weekly Test",
    description: "Weekly operational test of main fire pump system including pressure test and flow verification",
    assetId: "EQ-FPUMP-001",
    assetName: "Main Fire Pump",
    workType: "inspection",
    priority: "critical",
    category: "safety",
    status: "scheduled",
    requestedBy: "Chief Officer",
    assignedTo: "Bosun",
    department: "Deck Department",
    requestDate: new Date("2025-01-23"),
    scheduledStartDate: new Date("2025-01-26T10:00:00"),
    estimatedHours: 1,
    location: {
      area: "Fire Pump Room",
      deck: "Engine Room",
      position: { x: 80, y: 20, z: -15 }
    }
  },
  {
    id: "WO-2025-005",
    title: "Lifeboat Monthly Inspection & Test",
    description: "Monthly inspection and lowering test of port lifeboat as per SOLAS requirements",
    assetId: "EQ-BOAT-001",
    assetName: "Port Lifeboat",
    workType: "inspection",
    priority: "critical",
    category: "safety",
    status: "overdue",
    requestedBy: "Safety Officer",
    assignedTo: "Bosun",
    department: "Deck Department",
    requestDate: new Date("2025-01-10"),
    scheduledStartDate: new Date("2025-01-15T08:00:00"),
    estimatedHours: 3,
    location: {
      area: "Lifeboat Station",
      deck: "Boat Deck",
      position: { x: 200, y: -30, z: 15 }
    }
  },
  {
    id: "WO-2025-006",
    title: "Main Engine Oil Change",
    description: "Scheduled oil change for main engine including filter replacement and oil analysis",
    assetId: "EQ-ENG-001",
    assetName: "Main Engine",
    workType: "preventive",
    priority: "medium",
    category: "mechanical",
    status: "assigned",
    requestedBy: "Chief Engineer",
    assignedTo: "2nd Engineer",
    department: "Engine Department",
    requestDate: new Date("2025-01-24"),
    scheduledStartDate: new Date("2025-01-27T06:00:00"),
    estimatedHours: 4,
    location: {
      area: "Main Engine",
      deck: "Engine Room",
      position: { x: 100, y: 50, z: -10 }
    },
    laborCost: 160,
    materialCost: 850,
    totalCost: 1010
  },
  {
    id: "WO-2025-007",
    title: "Emergency Generator Load Test",
    description: "Monthly load test of emergency generator as required by SOLAS regulations",
    assetId: "EQ-EGEN-001",
    assetName: "Emergency Generator",
    workType: "inspection",
    priority: "high",
    category: "electrical",
    status: "open",
    requestedBy: "Chief Engineer",
    assignedTo: "Electrician",
    department: "Engine Department",
    requestDate: new Date("2025-01-25"),
    scheduledStartDate: new Date("2025-01-28T14:00:00"),
    estimatedHours: 2,
    location: {
      area: "Emergency Generator Room",
      deck: "Upper Deck",
      position: { x: 150, y: 40, z: 10 }
    }
  },
  {
    id: "WO-2025-008",
    title: "Cargo Manifold Valve Servicing",
    description: "Quarterly servicing of pneumatic cargo manifold valves including seal replacement",
    assetId: "COMP-VALVE-001",
    assetName: "Cargo Manifold Valve",
    workType: "preventive",
    priority: "high",
    category: "cargo",
    status: "draft",
    requestedBy: "Chief Officer",
    assignedTo: "Pumpman",
    department: "Deck Department",
    requestDate: new Date("2025-01-26"),
    scheduledStartDate: new Date("2025-01-30T08:00:00"),
    estimatedHours: 6,
    location: {
      area: "Port Manifold",
      deck: "Main Deck",
      position: { x: 180, y: -20, z: 5 }
    },
    laborCost: 240,
    materialCost: 320,
    totalCost: 560
  },
  {
    id: "WO-2025-009",
    title: "Steering Gear Hydraulic System Check",
    description: "Weekly inspection of steering gear hydraulic system including pressure and fluid level checks",
    assetId: "SYS-STEER",
    assetName: "Steering Gear System",
    workType: "inspection",
    priority: "critical",
    category: "mechanical",
    status: "completed",
    requestedBy: "Chief Officer",
    assignedTo: "AB Seaman",
    department: "Deck Department",
    requestDate: new Date("2025-01-18"),
    scheduledStartDate: new Date("2025-01-19T16:00:00"),
    actualStartDate: new Date("2025-01-19T16:00:00"),
    actualEndDate: new Date("2025-01-19T17:30:00"),
    estimatedHours: 1.5,
    actualHours: 1.5,
    location: {
      area: "Steering Gear Room",
      deck: "Steering Deck",
      position: { x: 50, y: 150, z: -5 }
    },
    workPerformed: "Hydraulic system pressure checked and found within normal range. Fluid levels topped up.",
    findings: "System operating normally, minor hydraulic fluid seepage noted on starboard cylinder",
    totalCost: 25,
    metrics: {
      stepsCount: 450,
      timeSpent: 90
    }
  },
  {
    id: "WO-2025-010",
    title: "Windlass Motor Bearing Replacement",
    description: "Emergency replacement of windlass motor bearings due to excessive vibration and noise",
    assetId: "COMP-WLMOT-001",
    assetName: "Windlass Electric Motor",
    workType: "emergency",
    priority: "critical",
    category: "mechanical",
    status: "cancelled",
    requestedBy: "Bosun",
    assignedTo: "Electrician",
    department: "Deck Department",
    requestDate: new Date("2025-01-21"),
    scheduledStartDate: new Date("2025-01-22T07:00:00"),
    estimatedHours: 5,
    location: {
      area: "Windlass Platform",
      deck: "Forecastle",
      position: { x: 220, y: 0, z: 8 }
    },
    workPerformed: "Work cancelled - determined motor replacement more cost effective",
    findings: "Motor bearings severely damaged, multiple bearing races cracked",
    recommendations: "Replace entire motor unit - order new motor for next port",
    laborCost: 0,
    materialCost: 0,
    totalCost: 0
  }
];

// COMPREHENSIVE INSPECTIONS - 8 Different Types & Statuses
const inspectionsData = [
  {
    id: "INS-2025-001",
    title: "SOLAS Safety Equipment Annual Survey",
    description: "Annual inspection of all SOLAS safety equipment including LSA, FFA, and navigation equipment as required by SOLAS Convention",
    type: "SOLAS",
    assetId: "SYS-LIFE",
    assetName: "Life-Saving Appliances",
    priority: "critical",
    status: "completed",
    category: "safety",
    inspector: "Port State Inspector - John Anderson",
    inspectorCompany: "Maritime Safety Authority",
    scheduledDate: new Date("2025-01-15T09:00:00"),
    actualStartDate: new Date("2025-01-15T09:15:00"),
    actualEndDate: new Date("2025-01-15T16:30:00"),
    actualDuration: 7.25,
    nextDue: new Date("2026-01-15"),
    frequency: "annually",
    location: {
      area: "Various",
      deck: "All Decks"
    },
    conditions: {
      weather: "Clear",
      temperature: 18,
      seaState: 2,
      windSpeed: 12,
      visibility: "Good",
      vesselStatus: "at_berth"
    },
    findings: 15,
    deficiencies: 3,
    observations: 5,
    complianceScore: 88,
    overallRating: "satisfactory",
    inspectionItems: [
      {
        itemNumber: 1,
        description: "Lifeboat launching mechanism",
        requirement: "SOLAS III/20",
        status: "satisfactory",
        comments: "Mechanism operates smoothly, greased properly"
      },
      {
        itemNumber: 2,
        description: "Life jacket storage and accessibility",
        requirement: "SOLAS III/22",
        status: "deficiency",
        severity: "minor",
        comments: "Two life jackets missing inspection dates",
        correctionRequired: true,
        correctiveAction: "Update inspection dates on all life jackets",
        targetDate: new Date("2025-01-20")
      }
    ],
    deficiencyDetails: [
      {
        deficiencyNumber: "DEF-001",
        nature: "Equipment",
        regulation: "SOLAS III/22",
        description: "Life jacket inspection dates not updated",
        correctiveAction: "Update all life jacket inspection dates and create maintenance schedule",
        targetCompletionDate: new Date("2025-01-20"),
        responsibleOfficer: "Safety Officer",
        status: "open"
      }
    ],
    regulatoryFramework: "SOLAS Convention",
    applicableConventions: ["SOLAS", "LSA Code"],
    inspectorComments: "Generally good condition of safety equipment. Crew knowledge satisfactory.",
    managementComments: "Will implement corrective actions immediately.",
    recommendations: ["Establish monthly safety equipment rounds", "Improve documentation procedures"],
    metrics: {
      preparationTime: 30,
      inspectionTime: 420,
      reportingTime: 45,
      stepsCount: 2100,
      areasInspected: 8,
      itemsChecked: 47,
      deficiencyRate: 6.4
    }
  },
  {
    id: "INS-2025-002",
    title: "MARPOL Annex I - Oil Pollution Prevention",
    description: "Inspection of oil pollution prevention systems and procedures in accordance with MARPOL Annex I requirements",
    type: "MARPOL",
    assetId: "SYS-CARGO",
    assetName: "Cargo Transfer System",
    priority: "critical",
    status: "completed",
    category: "environmental",
    inspector: "Flag State Surveyor - Maria Rodriguez",
    inspectorCompany: "Liberian Registry",
    scheduledDate: new Date("2025-01-18T10:00:00"),
    actualStartDate: new Date("2025-01-18T10:00:00"),
    actualEndDate: new Date("2025-01-18T14:30:00"),
    actualDuration: 4.5,
    nextDue: new Date("2025-07-18"),
    frequency: "biannual",
    location: {
      area: "Cargo Area",
      deck: "Main Deck"
    },
    conditions: {
      weather: "Overcast",
      temperature: 15,
      seaState: 1,
      windSpeed: 8,
      vesselStatus: "at_berth"
    },
    findings: 8,
    deficiencies: 1,
    observations: 3,
    complianceScore: 95,
    overallRating: "good",
    inspectionItems: [
      {
        itemNumber: 1,
        description: "Oil discharge monitoring system",
        requirement: "MARPOL Annex I Reg. 31",
        status: "satisfactory",
        comments: "ODM system calibrated and operational"
      },
      {
        itemNumber: 2,
        description: "Cargo tank overflow prevention",
        requirement: "MARPOL Annex I Reg. 31",
        status: "deficiency",
        severity: "minor",
        comments: "One overflow alarm sensor requires recalibration",
        correctionRequired: true,
        correctiveAction: "Recalibrate overflow alarm sensor Tank #3",
        targetDate: new Date("2025-01-22")
      }
    ],
    regulatoryFramework: "MARPOL Convention",
    applicableConventions: ["MARPOL Annex I"],
    inspectorComments: "Excellent pollution prevention procedures. Crew well-trained.",
    recommendations: ["Regular calibration schedule for all sensors"],
    metrics: {
      preparationTime: 20,
      inspectionTime: 240,
      reportingTime: 30,
      stepsCount: 1450,
      areasInspected: 5,
      itemsChecked: 28
    }
  },
  {
    id: "INS-2025-003",
    title: "VIQ 7 - Vessel Inspection Questionnaire",
    description: "Oil company vetting inspection covering vessel operations and maintenance standards",
    type: "VIQ7",
    assetId: "VES-001",
    assetName: "M/T Ocean Pioneer",
    priority: "high",
    status: "in_progress",
    category: "operational",
    inspector: "Shell Marine Advisor - David Thompson",
    inspectorCompany: "Shell Trading International",
    scheduledDate: new Date("2025-01-25T08:00:00"),
    actualStartDate: new Date("2025-01-25T08:00:00"),
    scheduledDuration: 8,
    location: {
      area: "Various",
      deck: "All Decks"
    },
    conditions: {
      weather: "Light Rain",
      temperature: 12,
      seaState: 3,
      windSpeed: 15,
      vesselStatus: "at_berth"
    },
    findings: 0,
    deficiencies: 0,
    observations: 0,
    applicableConventions: ["VIQ 7", "OCIMF Guidelines"],
    inspectorComments: "Inspection in progress. Initial assessment positive.",
    metrics: {
      preparationTime: 45
    }
  },
  {
    id: "INS-2025-004",
    title: "Internal Safety Audit - Engine Room",
    description: "Monthly internal safety audit focusing on engine room procedures and equipment safety compliance",
    type: "Internal",
    assetId: "LOC-ENG",
    assetName: "Engine Room & Machinery Spaces",
    priority: "medium",
    status: "scheduled",
    category: "safety",
    inspector: "Safety Officer - Robert Kim",
    scheduledDate: new Date("2025-01-28T14:00:00"),
    scheduledDuration: 3,
    frequency: "monthly",
    location: {
      area: "Engine Room",
      deck: "Engine Room"
    },
    findings: 0,
    deficiencies: 0,
    observations: 0
  },
  {
    id: "INS-2025-005",
    title: "Class Intermediate Survey - Main Engine",
    description: "Classification society intermediate survey of main propulsion engine and associated systems",
    type: "Class",
    assetId: "EQ-ENG-001",
    assetName: "Main Engine",
    priority: "critical",
    status: "scheduled",
    category: "structural",
    inspector: "DNV GL Surveyor - Hans Mueller",
    inspectorCompany: "DNV GL",
    scheduledDate: new Date("2025-02-01T09:00:00"),
    scheduledDuration: 6,
    nextDue: new Date("2027-02-01"),
    frequency: "biannual",
    location: {
      area: "Main Engine",
      deck: "Engine Room"
    },
    findings: 0,
    deficiencies: 0,
    observations: 0,
    regulatoryFramework: "Class Rules",
    applicableConventions: ["SOLAS", "Class Rules"]
  },
  {
    id: "INS-2025-006",
    title: "Port State Control Inspection",
    description: "Routine port state control inspection by local maritime authority covering vessel certificates and operations",
    type: "Port_State",
    assetId: "VES-001",
    assetName: "M/T Ocean Pioneer",
    priority: "critical",
    status: "overdue",
    category: "statutory",
    inspector: "Port State Inspector - Ahmed Hassan",
    inspectorCompany: "UAE Maritime Authority",
    scheduledDate: new Date("2025-01-10T10:00:00"),
    scheduledDuration: 4,
    location: {
      area: "Various",
      deck: "All Decks"
    },
    findings: 0,
    deficiencies: 0,
    observations: 0,
    regulatoryFramework: "Paris MOU",
    applicableConventions: ["SOLAS", "MARPOL", "STCW"]
  },
  {
    id: "INS-2025-007",
    title: "ISM Audit - Safety Management System",
    description: "Annual ISM audit of the vessel's Safety Management System implementation and effectiveness",
    type: "ISM",
    assetId: "VES-001",
    assetName: "M/T Ocean Pioneer",
    priority: "high",
    status: "completed",
    category: "operational",
    inspector: "Flag State Auditor - Captain Lisa Chen",
    inspectorCompany: "Liberian Registry",
    scheduledDate: new Date("2025-01-12T08:00:00"),
    actualStartDate: new Date("2025-01-12T08:30:00"),
    actualEndDate: new Date("2025-01-12T17:00:00"),
    actualDuration: 8.5,
    nextDue: new Date("2026-01-12"),
    frequency: "annually",
    location: {
      area: "Various",
      deck: "All Decks"
    },
    conditions: {
      weather: "Fair",
      temperature: 20,
      seaState: 2,
      windSpeed: 15,
      vesselStatus: "at_berth"
    },
    findings: 12,
    deficiencies: 0,
    observations: 8,
    complianceScore: 96,
    overallRating: "excellent",
    regulatoryFramework: "ISM Code",
    applicableConventions: ["ISM Code", "SOLAS"],
    inspectorComments: "Excellent SMS implementation. Crew well-trained and procedures followed.",
    managementComments: "Proud of crew performance and SMS effectiveness.",
    recommendations: ["Continue current high standards", "Share best practices with fleet"],
    metrics: {
      preparationTime: 60,
      inspectionTime: 480,
      reportingTime: 30,
      stepsCount: 3200,
      areasInspected: 12,
      itemsChecked: 85,
      deficiencyRate: 0
    }
  },
  {
    id: "INS-2025-008",
    title: "Flag State Annual Inspection",
    description: "Annual flag state inspection covering all statutory certificates and vessel compliance",
    type: "Flag_State",
    assetId: "VES-001",
    assetName: "M/T Ocean Pioneer",
    priority: "critical",
    status: "scheduled",
    category: "statutory",
    inspector: "Flag State Inspector - Captain James Wilson",
    inspectorCompany: "Liberian Registry",
    scheduledDate: new Date("2025-02-05T08:00:00"),
    scheduledDuration: 6,
    nextDue: new Date("2026-02-05"),
    frequency: "annually",
    location: {
      area: "Various",
      deck: "All Decks"
    },
    findings: 0,
    deficiencies: 0,
    observations: 0,
    regulatoryFramework: "Flag State Requirements",
    applicableConventions: ["SOLAS", "MARPOL", "STCW", "MLC"]
  }
];

// Enhanced KPI Generation Function
const generateKPIData = () => {
  const kpiData = [];
  const technicians = [
    'John Smith', 'Mike Johnson', 'Carlos Rodriguez', 'David Wilson', 'Robert Brown',
    'Alex Chen', 'Maria Santos', 'Ahmed Al-Rashid', 'Tom Anderson', 'Luis Garcia'
  ];
  const assets = [
    'EQ-PUMP-001', 'SYS-NAV', 'EQ-ENG-001', 'SYS-FIRE', 'EQ-RADAR-001',
    'SYS-CARGO', 'EQ-FPUMP-001', 'SYS-ELEC', 'EQ-BOAT-001', 'SYS-IGS',
    'EQ-MANIFOLD-001', 'EQ-EGEN-001', 'EQ-GEAR-001', 'EQ-WINDLASS-001',
    'COMP-TURBO-001', 'COMP-ANT-001', 'COMP-IMP-001', 'COMP-ALT-001'
  ];
  const decks = ['Main Deck', 'Engine Room', 'Pump Room', 'Navigation Deck', 'Upper Deck', 'Boat Deck', 'Steering Deck'];
  const areas = ['Manifold', 'Console', 'Machinery Space', 'Fire Station', 'Generator Room', 'Pump Bay', 'Platform', 'Workshop'];

  for (let day = 30; day >= 0; day--) {
    const date = new Date();
    date.setDate(date.getDate() - day);
    
    // Generate 4-7 records per day (realistic for active vessel)
    const recordsPerDay = Math.floor(Math.random() * 4) + 4;
    
    for (let i = 0; i < recordsPerDay; i++) {
      const totalTime = Math.floor(Math.random() * 240) + 60; // 60-300 minutes
      const totalSteps = Math.floor(Math.random() * 1200) + 600; // 600-1800 steps
      const plannedTime = totalTime + Math.floor(Math.random() * 60) - 30;
      const efficiency = Math.min(100, Math.max(60, (plannedTime / totalTime) * 100 + Math.random() * 10 - 5));
      
      const selectedDeck = decks[Math.floor(Math.random() * decks.length)];
      const selectedArea = areas[Math.floor(Math.random() * areas.length)];
      const selectedTechnician = technicians[Math.floor(Math.random() * technicians.length)];
      
      // Create more realistic step patterns based on location
      let stepsMultiplier = 1;
      if (selectedDeck === 'Engine Room') stepsMultiplier = 0.8; // More compact
      if (selectedDeck === 'Main Deck') stepsMultiplier = 1.3; // Larger area
      if (selectedDeck === 'Pump Room') stepsMultiplier = 0.7; // Confined space
      
      const adjustedSteps = Math.floor(totalSteps * stepsMultiplier);
      
      // Create realistic work patterns
      const hasDelays = Math.random() < 0.25;
      
      kpiData.push({
        date: date,
        shift: Math.random() > 0.65 ? "day" : "night",
        workOrderId: `WO-2025-${String(Math.floor(Math.random() * 100) + 1).padStart(3, '0')}`,
        assetId: assets[Math.floor(Math.random() * assets.length)],
        assetName: "Marine Equipment",
        technician: selectedTechnician,
        supervisor: Math.random() > 0.5 ? "Chief Engineer" : "Chief Officer",
        department: Math.random() > 0.5 ? "Engine" : "Deck",
        
        totalSteps: adjustedSteps,
        stepsBreakdown: {
          toLocation: Math.floor(adjustedSteps * (0.15 + Math.random() * 0.1)),
          duringWork: Math.floor(adjustedSteps * (0.45 + Math.random() * 0.2)),
          betweenTasks: Math.floor(adjustedSteps * (0.15 + Math.random() * 0.1)),
          returning: Math.floor(adjustedSteps * (0.08 + Math.random() * 0.05))
        },
        averageStepsPerMinute: adjustedSteps / totalTime,
        stepsEfficiencyRating: adjustedSteps < 800 ? 'excellent' : 
                               adjustedSteps < 1200 ? 'good' : 
                               adjustedSteps < 1500 ? 'fair' : 'poor',
        
        deckPositions: [{
          sequence: 1,
          deck: selectedDeck,
          area: selectedArea,
          compartment: `${selectedArea} Section`,
          coordinates: {
            x: Math.floor(Math.random() * 200),
            y: Math.floor(Math.random() * 100) - 50,
            z: selectedDeck === 'Engine Room' ? -15 : 
               selectedDeck === 'Upper Deck' ? 20 : 
               selectedDeck === 'Boat Deck' ? 15 : 0
          },
          arrivalTime: new Date(date.getTime() + (8 + Math.random() * 2) * 60 * 60 * 1000),
          departureTime: new Date(date.getTime() + (8 * 60 + totalTime + Math.random() * 30) * 60 * 1000),
          duration: totalTime + Math.floor(Math.random() * 20) - 10,
          activity: ['maintenance', 'inspection', 'preparation', 'documentation', 'repair'][Math.floor(Math.random() * 5)],
          weatherConditions: ['Good', 'Fair', 'Rough', 'Calm', 'Windy'][Math.floor(Math.random() * 5)]
        }],
        
        positionMetrics: {
          totalDeckChanges: Math.floor(Math.random() * 4),
          mostTimeSpentDeck: selectedDeck,
          mostTimeSpentArea: selectedArea,
          uniqueAreasVisited: Math.floor(Math.random() * 3) + 1,
          averageTimePerLocation: totalTime / (Math.floor(Math.random() * 2) + 1),
          longestSingleStay: Math.floor(totalTime * (0.6 + Math.random() * 0.3)),
          shortestSingleStay: Math.floor(totalTime * (0.05 + Math.random() * 0.1)),
          verticalMovements: Math.floor(Math.random() * 3)
        },
        
        totalTime: totalTime,
        plannedTime: plannedTime,
        timeBreakdown: {
          preparation: Math.floor(totalTime * (0.08 + Math.random() * 0.05)),
          travel: Math.floor(totalTime * (0.12 + Math.random() * 0.08)),
          actualWork: Math.floor(totalTime * (0.60 + Math.random() * 0.15)),
          inspection: Math.floor(totalTime * (0.08 + Math.random() * 0.05)),
          documentation: Math.floor(totalTime * (0.05 + Math.random() * 0.03)),
          cleanup: Math.floor(totalTime * (0.04 + Math.random() * 0.02)),
          delays: hasDelays ? Math.floor(totalTime * Math.random() * 0.1) : 0
        },
        
        efficiency: efficiency,
        productivity: 65 + Math.random() * 30,
        
        delayReasons: hasDelays ? [{
          reason: ['Weather delay', 'Equipment unavailable', 'Safety briefing', 'Material shortage', 'Tool calibration'][Math.floor(Math.random() * 5)],
          duration: Math.floor(Math.random() * 30) + 5,
          category: ['weather', 'equipment', 'safety', 'materials', 'coordination'][Math.floor(Math.random() * 5)]
        }] : [],
        
        workQuality: {
          firstTimeRight: Math.random() > 0.12,
          reworkRequired: Math.random() < 0.08,
          qualityScore: Math.floor(Math.random() * 3) + 7,
          safetyIncidents: Math.random() < 0.01 ? 1 : 0,
          nearMisses: Math.random() < 0.03 ? 1 : 0
        },
        
        workingConditions: {
          weather: ['Clear', 'Overcast', 'Light Rain', 'Windy', 'Fog', 'Heavy Rain'][Math.floor(Math.random() * 6)],
          seaState: Math.floor(Math.random() * 6),
          temperature: Math.floor(Math.random() * 25) + 5, // 5-30°C
          visibility: ['Excellent', 'Good', 'Moderate', 'Poor'][Math.floor(Math.random() * 4)],
          windSpeed: Math.floor(Math.random() * 30) + 5 // 5-35 knots
        },
        
        toolsUsed: [
          {
            name: ['Wrench Set', 'Multimeter', 'Torque Wrench', 'Safety Equipment', 'Calibration Tools', 'Testing Kit'][Math.floor(Math.random() * 6)],
            timeUsed: Math.floor(Math.random() * 60) + 10,
            efficiency: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)]
          }
        ],
        
        benchmarks: {
          industryAverage: {
            steps: 1100,
            time: 180,
            efficiency: 82
          },
          vesselAverage: {
            steps: Math.floor(950 + Math.random() * 200),
            time: Math.floor(160 + Math.random() * 40),
            efficiency: Math.floor(80 + Math.random() * 10)
          },
          personalBest: {
            steps: Math.floor(700 + Math.random() * 150),
            time: Math.floor(120 + Math.random() * 30),
            efficiency: Math.floor(90 + Math.random() * 10)
          }
        },
        
        kpiScores: {
          stepsScore: Math.floor(Math.random() * 30) + 70,
          positionScore: Math.floor(Math.random() * 25) + 75,
          timeScore: Math.floor(efficiency * 0.8 + Math.random() * 10),
          overallScore: Math.floor((efficiency * 0.4) + (Math.random() * 20) + 70)
        },
        
        notes: Math.random() < 0.2 ? [
          "Equipment performed well, no issues encountered",
          "Minor adjustment needed for optimal performance",
          "Excellent working conditions today",
          "Completed ahead of schedule",
          "Required additional safety precautions"
        ][Math.floor(Math.random() * 5)] : "",
        
        observations: Math.random() < 0.15 ? ["Good weather conditions", "Efficient workflow", "Team coordination excellent"] : [],
        improvements: Math.random() < 0.1 ? ["Could optimize tool arrangement", "Consider alternative route", "Update procedure"] : [],
        
        validated: Math.random() > 0.15,
        validatedBy: Math.random() > 0.4 ? ["Chief Engineer", "Chief Officer", "Safety Officer"][Math.floor(Math.random() * 3)] : undefined,
        validationDate: Math.random() > 0.4 ? new Date(date.getTime() + 24 * 60 * 60 * 1000) : undefined
      });
    }
  }
  
  return kpiData;
};

async function seedDatabase() {
  try {
    console.log(' Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log(' Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await Asset.deleteMany({});
    await WorkOrder.deleteMany({});
    await KPIMetric.deleteMany({});
    await Inspection.deleteMany({});
    console.log('Existing data cleared');

    // Seed Assets (39 comprehensive items)
    console.log('Seeding Assets...');
    const insertedAssets = await Asset.insertMany(completeAssetData);
    console.log(`Inserted ${insertedAssets.length} assets`);

    // Seed Work Orders (10 comprehensive items)
    console.log('Seeding Work Orders...');
    const insertedWorkOrders = await WorkOrder.insertMany(workOrdersData);
    console.log(`Inserted ${insertedWorkOrders.length} work orders`);

    // Seed Inspections (8 comprehensive items)
    console.log('Seeding Inspections...');
    const insertedInspections = await Inspection.insertMany(inspectionsData);
    console.log(` Inserted ${insertedInspections.length} inspections`);

    // Generate and seed KPI data (120+ realistic records)
    console.log(' Generating KPI Data...');
    const kpiData = generateKPIData();
    const insertedKPIs = await KPIMetric.insertMany(kpiData);
    console.log(` Inserted ${insertedKPIs.length} KPI records`);

    console.log('\n COMPREHENSIVE DATABASE SEEDING COMPLETED!');
    console.log('\n COMPLETE MARITIME DATASET:');
    console.log(`    Assets: ${insertedAssets.length} (Complete 5-level hierarchy)`);
    console.log(`      • 1 Vessel • 7 Areas • 10 Systems • 10 Equipment • 11 Components`);
    console.log(`    Work Orders: ${insertedWorkOrders.length} (All statuses & types)`);
    console.log(`      • Completed • In Progress • Scheduled • Overdue • Draft • Cancelled`);
    console.log(`    Inspections: ${insertedInspections.length} (All major maritime types)`);
    console.log(`      • SOLAS • MARPOL • VIQ7 • Internal • Class • Port State • ISM • Flag State`);
    console.log(`    KPI Records: ${insertedKPIs.length} (30+ days of realistic data)`);
    console.log(`      • Step counting • Position tracking • Time efficiency • Performance metrics`);
    
    console.log('\n YOUR MARITIME SYSTEM IS FULLY OPERATIONAL!');
    console.log('    No more dummy data fallbacks');
    console.log('    All API endpoints return real data');
    console.log('    Complete asset hierarchy with relationships');
    console.log('    Realistic work patterns and KPI metrics');
    console.log('    Comprehensive inspection coverage');
    console.log('\n   Run: npm run dev');

  } catch (error) {
    console.error(' Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log(' Disconnected from MongoDB');
  }
}

// Run the seeder
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };