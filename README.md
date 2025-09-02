# Marine Vessel Asset Management System

A comprehensive Next.js 14 application for managing oil tanker assets with real-time KPI tracking.

## 🚀 Quick Setup & Database Seeding

### Prerequisites
- Node.js 18+
- MongoDB (local or cloud)
- Git

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
```bash
# Copy the environment file
cp .env.local .env.local

# Edit with your MongoDB URI
MONGODB_URI=mongodb://localhost:27017/marine-vessel-management
```

### 3. Seed Database with Complete Test Data
```bash
# This will populate your database with all 39 assets + KPI data
npm run seed
```

**What gets seeded:**
- ✅ **39 Assets** - Complete 5-level hierarchy (1 Vessel → 7 Areas → 10 Systems → 10 Equipment → 11 Components)
- ✅ **Work Orders** - Sample maintenance work orders with KPI metrics
- ✅ **KPI Data** - 30+ days of step counting, position, and time tracking data
- ✅ **All 3 Priority KPIs** - Steps, Position on Deck, Time Taken

### 4. Start Development Server
```bash
npm run dev
```

### 5. View Your Application
- **Home Page**: http://localhost:3000
- **KPI Dashboard**: http://localhost:3000/dashboard *(with working charts!)*
- **Asset Hierarchy**: http://localhost:3000/assets *(interactive tree view)*

## 📊 What You'll See

### KPI Dashboard (`/dashboard`)
- **Real-time metrics** with working charts
- **Steps analysis** - movement efficiency tracking
- **Position tracking** - deck utilization analytics  
- **Time management** - work efficiency metrics
- **Top performers** ranking
- **Deck utilization** charts
- **Recent alerts** and notifications

### Asset Hierarchy (`/assets`)
- **Interactive tree view** of all 39 assets
- **5-level structure**: Vessel → Areas → Systems → Equipment → Components
- **Search & filter** functionality
- **Asset details panel** with technical information
- **Status indicators** and criticality ratings

## 🗃️ Database Structure

The seeder creates this complete hierarchy:

```
Level 1: Vessel (1 item)
└── VES-001: M/T Ocean Pioneer

Level 2: Areas (7 items)
├── LOC-BRIDGE: Bridge & Navigation Area
├── LOC-DECK: Main Deck & Weather Deck  
├── LOC-CARGO: Cargo Area
├── LOC-PUMP: Cargo Pump Room
├── LOC-ENG: Engine Room & Machinery Spaces
├── LOC-STEER: Steering Gear Room
└── LOC-ACCOM: Accommodation & Service Spaces

Level 3: Systems (10 items)
├── SYS-NAV: Navigation & Communication System
├── SYS-MOOR: Mooring & Anchoring System
├── SYS-CARGO: Cargo Transfer System
├── SYS-IGS: Inert Gas System
├── SYS-PUMP: Cargo & Ballast Pump System
├── SYS-PROP: Main Propulsion System
├── SYS-ELEC: Electrical Power System
├── SYS-FIRE: Fire Detection & Suppression System
├── SYS-STEER: Steering Gear System
└── SYS-LIFE: Life-Saving Appliances

Level 4: Equipment (10 items)
├── EQ-RADAR-001: X-Band Radar Unit
├── EQ-MANIFOLD-001: Port Cargo Manifold
├── EQ-ENG-001: Main Engine
├── EQ-EGEN-001: Emergency Generator
├── EQ-PUMP-001: Cargo Pump No. 1
├── EQ-FPUMP-001: Main Fire Pump
├── EQ-BOAT-001: Port Lifeboat
├── EQ-GEAR-001: Main Steering Gear
├── EQ-WINDLASS-001: Combined Windlass
└── EQ-IGS-001: Inert Gas Generator

Level 5: Components (11 items)
├── COMP-ANT-001: Radar Antenna Assembly
├── COMP-TURBO-001: Turbocharger Unit
├── COMP-IMP-001: Cargo Pump Impeller
├── COMP-ALT-001: Alternator Assembly
├── COMP-FPIMP-001: Fire Pump Impeller
├── COMP-LBENG-001: Lifeboat Diesel Engine
├── COMP-CYL-001: Hydraulic Steering Cylinder
├── COMP-WLMOT-001: Windlass Electric Motor
├── COMP-BLOWER-001: IGS Circulation Blower
├── COMP-VALVE-001: Cargo Manifold Valve
└── COMP-BATT-001: Emergency Generator Battery Bank
```

## 🎯 KPI Data Generated

The seeder creates **realistic KPI data** for the dashboard:

### KPI 1: Step Counting
- **500-2000 steps** per work order
- **Movement breakdowns**: to location, during work, between tasks, returning
- **Efficiency ratings**: excellent, good, fair, poor

### KPI 2: Position on Deck  
- **Deck utilization**: Main Deck, Engine Room, Pump Room, Navigation Deck, Upper Deck
- **Time tracking**: arrival, departure, duration per location
- **Activity types**: maintenance, inspection, travel, preparation

### KPI 3: Time Taken
- **60-360 minutes** per work order
- **Time breakdowns**: preparation, travel, actual work, inspection, documentation
- **Efficiency calculations**: actual vs planned time
- **Productivity metrics**: work time vs total time

## 🔄 Reset Database
```bash
# Clear and reseed everything
npm run db:reset
```

## 📡 API Endpoints

All APIs are working and populated with data:

```bash
# Get asset hierarchy
GET /api/assets/hierarchy

# Get KPI metrics with filters  
GET /api/kpi?startDate=2025-01-01&endDate=2025-01-31&technician=John%20Smith

# Get work orders
GET /api/workorders?status=completed&priority=high
```

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Database**: MongoDB with Mongoose
- **UI**: Tailwind CSS with Lucide React icons
- **Charts**: Recharts for data visualization
- **TypeScript**: Full type safety

## ✨ Features Working

- ✅ **Complete asset hierarchy** with 39 items across 5 levels
- ✅ **Interactive dashboard** with real KPI data and charts
- ✅ **Asset tree view** with search, filter, and details
- ✅ **Working APIs** for all data operations
- ✅ **Real-time metrics** with 30+ days of sample data
- ✅ **TypeScript** throughout with proper interfaces
- ✅ **Responsive design** optimized for maritime operations

Your dashboard will show **real data** immediately after seeding! 🎉