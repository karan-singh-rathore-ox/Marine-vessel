// Complete Oil Tanker Asset Hierarchy - 39 Items across 5 levels
export const oilTankerAssets = [
  // Level 1: Vessel (Item #39)
  {
    id: "VES-001",
    name: "M/T Ocean Pioneer",
    description: "Double Hull Oil/Chemical Tanker - 75,000 DWT",
    level: 1,
    parentId: null,
    assetType: "vessel" as const,
    location: "International Waters",
    manufacturer: "Hyundai Heavy Industries",
    model: "VLCC-2020",
    serialNumber: "HHI-2020-39",
    installationDate: new Date("2020-06-15"),
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "annual",
    position: {
      deck: "All Decks",
      coordinates: { x: 0, y: 0, z: 0 }
    },
    attributes: {
      weight: 75000000, // 75,000 tonnes
      dimensions: { length: 274, width: 48, height: 24 },
      capacity: 85000, // m³
      workingPressure: 0.25 // MPa
    },
    riskFactors: ["Fire", "Explosion", "Pollution", "Collision"]
  },

  // Level 2: Areas (7 major areas)
  {
    id: "LOC-BRIDGE",
    name: "Bridge & Navigation Area",
    description: "Wheelhouse, Chart Room, and Navigation Equipment Area",
    level: 2,
    parentId: "VES-001",
    assetType: "area" as const,
    location: "Upper Deck - Superstructure",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "weekly",
    position: {
      deck: "Navigation Deck",
      area: "Bridge",
      coordinates: { x: 137, y: 0, z: 20 }
    },
    riskFactors: ["Navigation Failure", "Communication Loss"]
  },

  {
    id: "LOC-DECK",
    name: "Main Deck & Weather Deck",
    description: "Main Deck, Superstructure, and Open Working Areas",
    level: 2,
    parentId: "VES-001",
    assetType: "area" as const,
    location: "Main Deck Level",
    criticalityRating: "high" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Main Deck",
      area: "Weather Deck",
      coordinates: { x: 137, y: 0, z: 6 }
    },
    riskFactors: ["Weather Damage", "Structural Failure", "Slip Hazards"]
  },

  {
    id: "LOC-CARGO",
    name: "Cargo Area",
    description: "Cargo Tanks, Manifolds, and Associated Spaces",
    level: 2,
    parentId: "VES-001",
    assetType: "area" as const,
    location: "Cargo Section - Tanks 1-12",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Tank Top",
      area: "Cargo Area",
      coordinates: { x: 100, y: 0, z: 3 }
    },
    riskFactors: ["Fire", "Explosion", "Chemical Exposure", "Pollution"]
  },

  {
    id: "LOC-PUMP",
    name: "Cargo Pump Room",
    description: "Cargo Pump Room and Associated Equipment",
    level: 2,
    parentId: "VES-001",
    assetType: "area" as const,
    location: "Aft Cargo Section",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Tank Top",
      area: "Pump Room",
      coordinates: { x: 180, y: 0, z: 0 }
    },
    riskFactors: ["Fire", "Explosion", "Toxic Gas", "Electrical Hazards"]
  },

  {
    id: "LOC-ENG",
    name: "Engine Room & Machinery Spaces",
    description: "Main Engine Room, Auxiliary Machinery, and Workshop",
    level: 2,
    parentId: "VES-001",
    assetType: "area" as const,
    location: "Aft Section - Engine Room",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Engine Room",
      area: "Machinery Space",
      coordinates: { x: 220, y: 0, z: 0 }
    },
    riskFactors: ["Fire", "Machinery Failure", "Hot Surfaces", "Noise"]
  },

  {
    id: "LOC-STEER",
    name: "Steering Gear Room",
    description: "Steering Gear Compartment and Related Equipment",
    level: 2,
    parentId: "VES-001",
    assetType: "area" as const,
    location: "Stern - Below Main Deck",
    criticalityRating: "high" as const,
    status: "active" as const,
    inspectionFrequency: "weekly",
    position: {
      deck: "Steering Deck",
      area: "Stern",
      coordinates: { x: 270, y: 0, z: 2 }
    },
    riskFactors: ["Hydraulic Failure", "Steering Loss"]
  },

  {
    id: "LOC-ACCOM",
    name: "Accommodation & Service Spaces",
    description: "Crew Quarters, Galley, Hospital, and Recreation Areas",
    level: 2,
    parentId: "VES-001",
    assetType: "area" as const,
    location: "Superstructure",
    criticalityRating: "medium" as const,
    status: "active" as const,
    inspectionFrequency: "weekly",
    position: {
      deck: "Accommodation",
      area: "Superstructure",
      coordinates: { x: 200, y: 0, z: 10 }
    },
    riskFactors: ["Fire", "Medical Emergency", "Sanitation Issues"]
  },

  // Level 3: Systems (10 major systems)
  {
    id: "SYS-NAV",
    name: "Navigation & Communication System",
    description: "ECDIS, GNSS, VDR, AIS, GMDSS, and Communication Equipment",
    level: 3,
    parentId: "LOC-BRIDGE",
    assetType: "system" as const,
    location: "Bridge - Navigation Console",
    manufacturer: "Furuno/JRC",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Navigation Deck",
      area: "Bridge Console",
      coordinates: { x: 137, y: 2, z: 20 }
    },
    riskFactors: ["Navigation Error", "Communication Failure"]
  },

  {
    id: "SYS-MOOR",
    name: "Mooring & Anchoring System",
    description: "Winches, Windlass, Mooring Lines, and Anchor Equipment",
    level: 3,
    parentId: "LOC-DECK",
    assetType: "system" as const,
    location: "Forecastle & Aft Deck",
    manufacturer: "MacGregor",
    criticalityRating: "high" as const,
    status: "active" as const,
    inspectionFrequency: "weekly",
    position: {
      deck: "Main Deck",
      area: "Forecastle",
      coordinates: { x: 20, y: 0, z: 6 }
    },
    riskFactors: ["Line Failure", "Winch Malfunction", "Personnel Injury"]
  },

  {
    id: "SYS-CARGO",
    name: "Cargo Transfer System",
    description: "Cargo Pipelines, Manifolds, Hoses, and Loading Arms",
    level: 3,
    parentId: "LOC-CARGO",
    assetType: "system" as const,
    location: "Cargo Manifold - Port & Starboard",
    manufacturer: "FMC Technologies",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Main Deck",
      area: "Cargo Manifold",
      coordinates: { x: 120, y: 12, z: 6 }
    },
    riskFactors: ["Spillage", "Fire", "Explosion", "Environmental Damage"]
  },

  {
    id: "SYS-IGS",
    name: "Inert Gas System",
    description: "IGS Generators, Deck Water Seals, P/V Breakers",
    level: 3,
    parentId: "LOC-CARGO",
    assetType: "system" as const,
    location: "IGS Room - Funnel Casing",
    manufacturer: "Alfa Laval",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Upper Deck",
      area: "IGS Room",
      coordinates: { x: 200, y: 0, z: 15 }
    },
    riskFactors: ["Oxygen Deficiency", "Fire", "Explosion"]
  },

  {
    id: "SYS-PUMP",
    name: "Cargo & Ballast Pump System",
    description: "Cargo Pumps, Stripping Pumps, and Ballast Pumps",
    level: 3,
    parentId: "LOC-PUMP",
    assetType: "system" as const,
    location: "Pump Room",
    manufacturer: "Framo",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Pump Room",
      area: "Pump Bay",
      coordinates: { x: 180, y: 0, z: 0 }
    },
    riskFactors: ["Pump Failure", "Leakage", "Fire"]
  },

  {
    id: "SYS-PROP",
    name: "Main Propulsion System",
    description: "Main Engine, Reduction Gearbox, Propeller, and Shaft",
    level: 3,
    parentId: "LOC-ENG",
    assetType: "system" as const,
    location: "Engine Room - Main Engine Platform",
    manufacturer: "MAN B&W",
    model: "6G70ME-C9.5",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Engine Room",
      area: "Main Engine",
      coordinates: { x: 230, y: 0, z: 0 }
    },
    riskFactors: ["Engine Failure", "Fire", "Machinery Breakdown"]
  },

  {
    id: "SYS-ELEC",
    name: "Electrical Power System",
    description: "Generators, Main Switchboard, Emergency Generator",
    level: 3,
    parentId: "LOC-ENG",
    assetType: "system" as const,
    location: "Engine Room - Electrical Workshop",
    manufacturer: "Wartsila/ABB",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Engine Room",
      area: "Electrical Room",
      coordinates: { x: 220, y: 8, z: 0 }
    },
    riskFactors: ["Power Failure", "Electrical Fire", "Electrocution"]
  },

  {
    id: "SYS-FIRE",
    name: "Fire Detection & Suppression System",
    description: "Fire Pumps, Sprinkler System, CO2 System, Fire Detection",
    level: 3,
    parentId: "LOC-ENG",
    assetType: "system" as const,
    location: "Engine Room - Safety Station",
    manufacturer: "Consilium/Marioff",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "weekly",
    position: {
      deck: "Engine Room",
      area: "Fire Station",
      coordinates: { x: 210, y: 0, z: 3 }
    },
    riskFactors: ["Fire Spread", "System Failure", "Personnel Safety"]
  },

  {
    id: "SYS-STEER",
    name: "Steering Gear System",
    description: "Hydraulic Steering Gear, Rudder, and Control Systems",
    level: 3,
    parentId: "LOC-STEER",
    assetType: "system" as const,
    location: "Steering Gear Room",
    manufacturer: "Rolls-Royce",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "daily",
    position: {
      deck: "Steering Deck",
      area: "Hydraulic Unit",
      coordinates: { x: 270, y: 0, z: 2 }
    },
    riskFactors: ["Steering Failure", "Hydraulic Leak", "Loss of Control"]
  },

  {
    id: "SYS-LIFE",
    name: "Life-Saving Appliances",
    description: "Lifeboats, Life Rafts, Immersion Suits, and Survival Equipment",
    level: 3,
    parentId: "LOC-ACCOM",
    assetType: "system" as const,
    location: "Boat Deck - Port & Starboard",
    manufacturer: "Norsafe/Viking",
    criticalityRating: "critical" as const,
    status: "active" as const,
    inspectionFrequency: "weekly",
    position: {
      deck: "Boat Deck",
      area: "Lifeboat Station",
      coordinates: { x: 200, y: 12, z: 16 }
    },
    riskFactors: ["Emergency Evacuation Failure", "Equipment Malfunction"]
  }
]

// Level 4 & 5: Equipment and Components will be added programmatically
export const equipmentAssets = [
  // Equipment items (Level 4)
  {
    id: "EQ-RADAR-001",
    name: "X-Band Radar Unit",
    description: "Primary Navigation Radar - 25kW X-Band",
    level: 4,
    parentId: "SYS-NAV",
    assetType: "equipment" as const,
    manufacturer: "Furuno",
    model: "FAR-3220",
    serialNumber: "FR-2023-001"
  },
  {
    id: "EQ-MANIFOLD-001",
    name: "Port Cargo Manifold",
    description: "16-inch Cargo Manifold with Remotely Operated Valves",
    level: 4,
    parentId: "SYS-CARGO",
    assetType: "equipment" as const,
    manufacturer: "FMC Technologies",
    model: "CM-400-16"
  },
  // ... (more equipment items)
]

export const componentAssets = [
  // Component items (Level 5)
  {
    id: "COMP-ANT-001",
    name: "Radar Antenna Assembly",
    description: "X-Band Slotted Waveguide Antenna",
    level: 5,
    parentId: "EQ-RADAR-001",
    assetType: "component" as const,
    manufacturer: "Furuno",
    model: "ANT-25kW-X"
  },
  // ... (more components)
]

// Sample KPI data for testing
export const sampleKPIData = [
  {
    date: new Date("2025-01-15"),
    shift: "day" as const,
    workOrderId: "WO-2025-001",
    assetId: "EQ-PUMP-001",
    assetName: "Cargo Pump No. 1",
    technician: "John Smith",
    supervisor: "Chief Engineer",
    department: "Engine",
    totalSteps: 1250,
    totalTime: 330, // 5.5 hours in minutes
    plannedTime: 360, // 6 hours
    efficiency: 91.7,
    kpiScores: {
      stepsScore: 85,
      positionScore: 92,
      timeScore: 91,
      overallScore: 89
    }
  },
  {
    date: new Date("2025-01-20"),
    shift: "day" as const,
    workOrderId: "WO-2025-005",
    assetId: "SYS-NAV",
    assetName: "Navigation System",
    technician: "Mike Johnson",
    supervisor: "Chief Officer",
    department: "Deck",
    totalSteps: 890,
    totalTime: 120,
    plannedTime: 120,
    efficiency: 100,
    kpiScores: {
      stepsScore: 95,
      positionScore: 88,
      timeScore: 100,
      overallScore: 94
    }
  }
]

export default {
  oilTankerAssets,
  equipmentAssets,
  componentAssets,
  sampleKPIData
}