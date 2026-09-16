# Automated Test Reports for Non-Automatic Weighing Instruments (NAWI)
### According to OIML R 76-1:2006 Standard
**Smart India Hackathon (SIH) — Core Calculation & Compliance Microservice**

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Actual Implementation Status Matrix](#2-actual-implementation-status-matrix)
3. [Architecture & System Flow](#3-architecture--system-flow)
4. [Complete Project Directory Structure](#4-complete-project-directory-structure)
5. [Detailed File-by-File Technical Guide](#5-detailed-file-by-file-technical-guide)
   - [Core Server & App Entry Points](#core-server--app-entry-points)
   - [Database & Middleware](#database--middleware)
   - [Database Models (Mongoose)](#database-models-mongoose)
   - [Routes & API Layer](#routes--api-layer)
   - [Controllers](#controllers)
   - [Compliance & Calculation Engine Services](#compliance--calculation-engine-services)
   - [Test Suite & Verification Scripts](#test-suite--verification-scripts)
6. [End-to-End Evaluation Workflow](#6-end-to-end-evaluation-workflow)
7. [API Contract & Data Exchange Reference](#7-api-contract--data-exchange-reference)
8. [Where Things Live (Quick Reference Cheat-Sheet)](#8-where-things-live-quick-reference-cheat-sheet)
9. [Developer Setup, Testing & Contributing Guide](#9-developer-setup-testing--contributing-guide)

---

## 1. Project Overview

### What is this Project?
This repository contains the authoritative, deterministic backend calculation and compliance engine for Non-Automatic Weighing Instruments (NAWI), engineered strictly according to the international standard **OIML R 76-1:2006** (*"Non-automatic weighing instruments - Part 1: Metrological and technical requirements - Tests"*).

In legal metrology, weighing instruments (from microbalances in pharmaceutical labs to commercial grocery scales and heavy industrial weighbridges) must undergo rigorous verification before being certified for trade or legal use. Historically, government inspectors and calibration technicians record readings manually on paper, manually look up Maximum Permissible Error (MPE) tables, calculate rounding errors by hand, and issue paper reports. This process is slow, prone to arithmetic errors, and vulnerable to transcription tampering.

This project delivers a **rule-driven, auditable, and automated digital microservice** that:
- Stores manufacturer and instrument specifications (Max, Min, $e$, $d$, accuracy class, multi-interval ranges).
- Validates that instruments satisfy OIML metrological relationships ($Max > Min$, $e > 0$, $d \le e$, Table 3 interval counts $n = Max/e$).
- Evaluates test applicability according to the evaluation context (**Type Approval**, **Initial Verification**, or **In-Service Inspection**).
- Calculates Maximum Permissible Errors (MPE) dynamically without hardcoded switches.
- Executes standardized calculations for **all 14 OIML R 76 performance and influence tests**.
- Evaluates test results deterministically against allowed limits using floating-point tolerance ($\epsilon = 10^{-9}$).
- Generates an explainable calculation trace (e.g., *"PASS: Actual 0.40 g <= Limit 0.50 g (Margin: 0.10 g)"*).
- Aggregates all individual test verdicts into an overall evaluation verdict (**PASS**, **FAIL**, or **INCOMPLETE**).

### What does the system automate?
1. **Authoritative Rule Lookup**: Dynamically selects MPE step limits for Accuracy Classes I, II, III, and IIII from `ruleConfig.js`.
2. **Multi-Interval Transitions**: Automatically resolves applicable verification scale intervals ($e_i$) across partial weighing ranges ($Max_1 < L \le Max_2$).
3. **Digital Turning Point Corrections**: Implements OIML Clause A.4.4.3 turning-point rounding:
   $$P = I + 0.5e - \Delta L$$
   $$E = P - L$$
   $$E_c = E - E_0$$
4. **Context-Aware Applicability**: Automatically determines which tests apply to an instrument based on whether the session is a factory type approval, field initial verification, or periodic in-service inspection.
5. **Deterministic Verdicts**: Eliminates human subjectivity. An error exceeding the limit by even $0.0001\text{ g}$ produces a transparent `FAIL` with calculated excess.

### What does the system NOT automate?
1. **Physical Weight Application**: Metrology engineers must still physically place calibrated standard weights on the physical load receptor and read the display.
2. **Laboratory Chamber Hardware**: This software does not control environmental testing chambers (climatic chambers, tilt tables, or AC voltage variacs). The operator records the chamber readings and passes them to the API.
3. **Annex B Hardware Disturbance Tests**: Laboratory electronic disturbances (electrostatic discharge ESD, electromagnetic fields EMC, power line surges) require specialized laboratory hardware probes and are not calculated in software.

### Is AI/ML Used Anywhere?
**NO.** Metrological certification requires 100% auditable, repeatable, deterministic compliance. Compliance calculations must be verifiable in court and during international accreditation. The codebase uses **zero AI/ML models**. All decisions are governed by pure mathematical formulas, inequality comparisons, and codified clauses from OIML R 76-1:2006.

---

## 2. Actual Implementation Status Matrix

To avoid confusion among team members, the table below reflects the **actual current implementation** in this codebase:

| Module / Feature | Status | Description in Current Codebase |
|---|---|---|
| **Manufacturer Master Data** | **FULLY IMPLEMENTED** | Full MongoDB schema, validation, and CRUD endpoints in `manufacturerController.js`. |
| **Instrument Master Data** | **FULLY IMPLEMENTED** | Schema with cross-field validation ($Max > Min$, allowed classes I-IIII), CRUD in `instrumentController.js`. |
| **Metrological Validation Engine** | **FULLY IMPLEMENTED** | Validates Table 3 bounds, $d \le e$, $n = Max/e$, multi-interval ranges in `instrumentValidation.js`. |
| **Classification Engine (Table 3)** | **FULLY IMPLEMENTED** | Classifies and validates declared accuracy class against OIML Table 3 in `classificationEngine.js`. |
| **Central MPE Engine** | **FULLY IMPLEMENTED** | Single central MPE engine in `mpeEngine.js` reading limits from `ruleConfig.js`. Supports initial and in-service ($2 \times$) MPE. |
| **Multi-Interval Engine** | **FULLY IMPLEMENTED** | Central utility `multiIntervalHelper.js` resolving applicable $e$ across partial ranges. |
| **Evaluation Type Support** | **FULLY IMPLEMENTED** | Supports `typeApproval`, `initialVerification`, and `inService` across applicability, calculation, and verdicts. |
| **Central Verdict Engine** | **FULLY IMPLEMENTED** | Floating-point comparison with precision epsilon, excess/margin calculation, and textual explanations in `verdictEngine.js`. |
| **Overall Evaluation Verdict Engine** | **FULLY IMPLEMENTED** | Aggregates individual tests into overall `PASS` / `FAIL` / `INCOMPLETE` with summary counts in `evaluationVerdictEngine.js`. |
| **Test 1: Accuracy / Weighing** | **FULLY IMPLEMENTED** | Implemented in `calculateAccuracyTest()` using digital turning point formula $P = I + 0.5e - \Delta L$. |
| **Test 2: Repeatability** | **FULLY IMPLEMENTED** | Implemented in `calculateRepeatabilityTest()` checking $max(P) - min(P) \le \|MPE(L)\|$ (Clause 3.6.1). |
| **Test 3: Eccentricity** | **FULLY IMPLEMENTED** | Implemented in `calculateEccentricityTest()` supporting 4-point, 3-point, and rolling load configurations. |
| **Test 4: Discrimination** | **FULLY IMPLEMENTED** | Implemented in `calculateDiscriminationTest()` for digital ($1.4d \to \Delta I \ge 1.0d$) and analog indications. |
| **Test 5: Warm-up** | **FULLY IMPLEMENTED** | Implemented in `calculateWarmupTest()` evaluating zero drift $\le 0.25e$ and span error $\le MPE$. |
| **Test 6: Zero-Setting** | **FULLY IMPLEMENTED** | Implemented in `calculateZeroSettingTest()` verifying zero error $\|E_0\| \le 0.25e$ (Clause 4.5.2). |
| **Test 7: Tare Mechanism** | **FULLY IMPLEMENTED** | Implemented in `calculateTareTest()` evaluating net error $\|E_{net}\| \le MPE(netLoad)$ and zero return $\le 0.25e$. |
| **Test 8: Creep** | **FULLY IMPLEMENTED** | Implemented in `calculateCreepTest()` evaluating 30-min creep $\le 0.5 MPE$ and 15-30 min creep $\le 0.2 MPE$. |
| **Test 9: Zero Return** | **FULLY IMPLEMENTED** | Implemented in `calculateZeroReturnTest()` evaluating zero return deviation $\le 0.5e$ (Clause 3.9.4.2). |
| **Test 10: Static Temperature** | **FULLY IMPLEMENTED** | Implemented in `calculateTemperatureTest()` verifying weighing performance at $20^\circ C$, $+40^\circ C$, and $-10^\circ C$. |
| **Test 11: Temperature Effect on Zero** | **FULLY IMPLEMENTED** | Implemented in `calculateTemperatureEffectZeroTest()` evaluating zero drift rate per $^\circ C$ (Clause 3.9.2.3). |
| **Test 12: Tilting** | **FULLY IMPLEMENTED** | Implemented in `calculateTiltTest()` evaluating zero drift $\le 1.0e$ and weighing errors under tilt. |
| **Test 13: Power Supply Variation** | **FULLY IMPLEMENTED** | Implemented in `calculatePowerSupplyTest()` verifying performance at $85\%$ and $110\%$ nominal voltage. |
| **Test 14: Span Stability** | **FULLY IMPLEMENTED** | Implemented in `calculateSpanStabilityTest()` evaluating measurement errors $\le MPE$ and span drift $\le 0.5 MPE$. |
| **Admin Rule Management API** | **FULLY IMPLEMENTED** | Endpoints `GET /api/compliance/rules` and `PUT /api/compliance/rules/:ruleId` in `calculationController.js`. |
| **Authentication & Authorization** | **PARTIALLY IMPLEMENTED** | Middleware `auth.js` has role checks and Bearer token parsing hooks, but JWT verification is a passthrough stub pending Member 6 deployment. |
| **Evaluation Session Persistence** | **PARTIALLY IMPLEMENTED** | `Evaluation.js` model exists and `POST /api/evaluations/:id/tests/:type/calculate` supports `persist: true`, but full session management is shared with Member 3. |
| **Frontend UI Forms (Member 3)** | **NOT IN THIS REPO** | This repository is the pure backend REST microservice. Frontend UI forms communicate via HTTP. |
| **PDF/Word Report Generator (Member 4)** | **NOT IN THIS REPO** | PDF generation engine is maintained by Member 4, consuming JSON output from this service. |

---

## 3. Architecture & System Flow

The calculation pipeline follows a strict unidirectional data flow:

```text
               +-------------------------------------------+
               |        Instrument Configuration           |
               | (Max, Min, e, d, Class, Ranges, Power)    |
               +-------------------------------------------+
                                     |
                                     v
               +-------------------------------------------+
               |       instrumentValidation.js             |
               | (Metrological checks, Table 3 bounds)     |
               +-------------------------------------------+
                                     |
                                     v
               +-------------------------------------------+
               |            Evaluation Type                |
               | (typeApproval | initial | inService)      |
               +-------------------------------------------+
                                     |
                                     v
               +-------------------------------------------+
               |         applicabilityEngine.js            |
               | (Determines applicable tests per context) |
               +-------------------------------------------+
                                     |
                                     v
               +-------------------------------------------+
               |              ruleConfig.js                |
               | (Single source of truth for OIML rules)   |
               +-------------------------------------------+
                                     |
                    +----------------+---------------+
                    |                                |
                    v                                v
    +------------------------------+ +------------------------------+
    |    multiIntervalHelper.js    | |        mpeEngine.js          |
    | (Resolves applicable e)      | | (Calculates MPE in e & units)|
    +------------------------------+ +------------------------------+
                    |                                |
                    +----------------+---------------+
                                     |
                                     v
               +-------------------------------------------+
               |          calculationEngine.js             |
               | (Calculates measured quantities, P, Ec)   |
               +-------------------------------------------+
                                     |
                                     v
               +-------------------------------------------+
               |            verdictEngine.js               |
               | (Compares Actual vs Limit <= Epsilon)     |
               +-------------------------------------------+
                                     |
                                     v
               +-------------------------------------------+
               |       evaluationVerdictEngine.js          |
               | (Aggregates all tests -> Overall Verdict) |
               +-------------------------------------------+
                                     |
                                     v
               +-------------------------------------------+
               |   JSON Output -> Member 4 Report Engine   |
               +-------------------------------------------+
```

---

## 4. Complete Project Directory Structure

```text
sih/
├── package.json                        # Node.js project manifest & dependencies
├── package-lock.json                   # Deterministic dependency lockfile
├── .env.example                        # Template for environment variables
├── .gitignore                          # Git exclusions (node_modules, logs, env)
├── README.md                           # Comprehensive documentation (this file)
├── SCHEMA_DOCS.md                      # Database schema specifications
├── node_modules/                       # Installed Node.js packages
├── src/
│   ├── app.js                          # Express app configuration & middleware setup
│   ├── server.js                       # HTTP server bootstrap & lifecycle management
│   ├── config/
│   │   └── db.js                       # MongoDB connection management via Mongoose
│   ├── middleware/
│   │   ├── auth.js                     # Authentication and role-based access middleware
│   │   └── errorHandler.js             # Centralized Express error handler
│   ├── models/
│   │   ├── Evaluation.js               # Evaluation session & test subdocuments schema
│   │   ├── Instrument.js               # NAWI instrument metrological parameters schema
│   │   ├── Manufacturer.js             # Weighing equipment manufacturer schema
│   │   └── RuleConfig.js               # Database schema for customizable OIML rules
│   ├── controllers/
│   │   ├── calculationController.js    # Calculation, MPE, and applicability endpoints
│   │   ├── instrumentController.js     # Instrument CRUD and validation controller
│   │   └── manufacturerController.js   # Manufacturer CRUD controller
│   ├── routes/
│   │   ├── calculationRoutes.js        # Routes for calculations, MPE, and rule admin
│   │   ├── instrumentRoutes.js         # Routes for instrument endpoints
│   │   └── manufacturerRoutes.js       # Routes for manufacturer endpoints
│   └── services/
│       └── compliance/
│           ├── applicabilityEngine.js  # Determines test applicability per evaluation type
│           ├── calculationEngine.js    # Implements all 14 OIML test calculations
│           ├── classificationEngine.js # OIML Table 3 accuracy class validation
│           ├── evaluationVerdictEngine.js # Aggregates individual tests into overall verdict
│           ├── instrumentConfigValidator.js # Alias export for instrumentValidation.js
│           ├── instrumentValidation.js # Metrological parameter and bounds validator
│           ├── mpeEngine.js            # Central Maximum Permissible Error calculation
│           ├── multiIntervalHelper.js  # Multi-interval and multiple-range utility
│           ├── ruleConfig.js           # Authoritative canonical OIML rules & DB getter
│           └── verdictEngine.js        # Deterministic comparison of actual vs limit
└── tests/
    ├── api.test.js                     # API integration tests for manufacturers & instruments
    ├── calculation.test.js             # Comprehensive unit tests for compliance engine (67 tests)
    └── verify.js                       # Standalone script validating schemas without MongoDB
```

---

## 5. Detailed File-by-File Technical Guide

---

### Core Server & App Entry Points

#### `src/server.js`
- **Purpose:** Entry point of the backend application. Initializes the database connection, binds the Express application to the network port, and handles OS process signals.
- **What it contains:** `PORT` listener, unhandled exception handlers, and graceful shutdown logic.
- **What it receives:** Environment variables (`PORT`, `NODE_ENV`, `MONGODB_URI`).
- **What it does:** Calls `connectDB()`. Upon successful connection, starts `app.listen(PORT)`. Registers listeners for `unhandledRejection`, `uncaughtException`, `SIGTERM`, and `SIGINT` to close the HTTP server and Mongoose connection cleanly.
- **What it returns/produces:** Running HTTP server process.
- **Who calls it:** Executed via `npm start` or Node CLI (`node src/server.js`).
- **What it calls:** `src/app.js` and `src/config/db.js`.

#### `src/app.js`
- **Purpose:** Configures the Express application instance, applies global security and utility middleware, and mounts API route modules.
- **What it contains:** Express app definition, helmet security headers, morgan logger, rate limiting (`100 req / 15 mins`), CORS configuration, JSON body parsing (`10kb limit`), route mounting, and central error handling middleware.
- **What it receives:** Incoming HTTP requests.
- **What it does:** Passes requests through middleware pipeline in order: Helmet -> Morgan -> RateLimiter -> CORS -> JSON Parser -> Routes -> Central Error Handler.
- **What it returns/produces:** Configured Express app instance (`export default app`).
- **Who calls it:** Imported by `src/server.js` and test files (`tests/api.test.js`, `tests/calculation.test.js`).
- **What it calls:** Routes in `src/routes/` and `src/middleware/errorHandler.js`.

---

### Database & Middleware

#### `src/config/db.js`
- **Purpose:** Manages the Mongoose connection lifecycle to MongoDB.
- **What it contains:** `connectDB(uri)` function, connection event listeners (`connected`, `error`, `disconnected`).
- **What it receives:** Optional MongoDB URI string (defaults to `process.env.MONGODB_URI` or `mongodb://localhost:27017/nawi_db`).
- **What it does:** Invokes `mongoose.connect()` with `serverSelectionTimeoutMS: 5000` and `maxPoolSize: 10`.
- **What it returns/produces:** Resolved Mongoose connection instance.
- **Who calls it:** `src/server.js`.

#### `src/middleware/auth.js`
- **Purpose:** Authentication and role-based authorization middleware designed to interface with Member 6's user management module.
- **What it contains:** `authenticate(req, res, next)` and `authorize(roles)` functions.
- **What it receives:** Express request object with optional `Authorization: Bearer <token>` header.
- **What it does:** Extracts token if present; attaches default engineer role (`id: 'system-user', role: 'engineer'`) in development; verifies if `req.user.role` is included in allowed `roles`.
- **What it returns/produces:** Calls `next()` if authorized; responds with `403 Forbidden` if role is insufficient.
- **Who calls it:** `src/routes/calculationRoutes.js`.

#### `src/middleware/errorHandler.js`
- **Purpose:** Centralized Express error handler that normalizes errors into consistent JSON responses.
- **What it contains:** `errorHandler(err, req, res, next)` middleware function.
- **What it receives:** Errors thrown or forwarded via `next(err)`.
- **What it does:** Detects Mongoose `CastError` (returns 404), `code === 11000` duplicate key error (returns 400), and `ValidationError` (returns 400 with list of violated fields). Defaults to 500 for unhandled exceptions.
- **What it returns/produces:** Standard JSON error payload: `{ "success": false, "error": "...", "errors": [...] }`.
- **Who calls it:** `src/app.js`.

---

### Database Models (Mongoose)

#### `src/models/Manufacturer.js`
- **Purpose:** Represents weighing equipment manufacturing organizations.
- **What it contains:** Fields: `name` (required, string), `address` (street, city, state, postalCode, country), `licenseNumber` (required, unique, string), `contactDetails` (email, phone, contactPerson).
- **Who calls it:** `src/controllers/manufacturerController.js`, `src/controllers/instrumentController.js`.

#### `src/models/Instrument.js`
- **Purpose:** Stores the technical and metrological specification of an instrument model.
- **What it contains:** Fields:
  - `manufacturerId` (ObjectId, ref: `Manufacturer`, validates existence).
  - `modelName` (string, required).
  - `maxCapacity` (number, required, must be $> minCapacity$).
  - `minCapacity` (number, required, $\ge 0$).
  - `verificationScaleInterval` ($e$, number, required, $> 0$).
  - `scaleInterval` ($d$, number, required, $> 0$).
  - `accuracyClass` (enum: `['I', 'II', 'III', 'IIII']`).
  - `indicationType` (string, e.g. "Digital", "Analog").
  - `powerSource` (string, e.g. "230V AC Mains", "Battery").
- **Who calls it:** `src/controllers/instrumentController.js`, `src/controllers/calculationController.js`.

#### `src/models/Evaluation.js`
- **Purpose:** Represents a complete verification or type approval evaluation session.
- **What it contains:**
  - `instrumentId` (ObjectId, ref: `Instrument`).
  - `evaluationType` (enum: `['initial_verification', 'subsequent_verification', 'in_service_inspection', 'pattern_approval']`).
  - `status` (enum: `['DRAFT', 'IN_PROGRESS', 'PASS', 'FAIL', 'INCOMPLETE']`).
  - `overallVerdict` (enum: `['PASS', 'FAIL', 'INCOMPLETE', null]`).
  - `tests`: Embedded array of test subdocuments storing `testType`, `observations`, `calculated`, `appliedMPE`, `verdict`, `ruleId`, `oimlReference`, `ruleVersion`, `operator`, `performedAt`.
  - `environmentalConditions`: `temperature`, `relativeHumidity`, `atmosphericPressure`.
- **Who calls it:** `src/controllers/calculationController.js`.

#### `src/models/RuleConfig.js`
- **Purpose:** Database model allowing administrative customization of OIML rules without modifying source code.
- **What it contains:** Fields: `ruleId` (unique string, uppercase), `oimlReference`, `ruleVersion`, `testType`, `accuracyClass`, `parameters`, `limits`, `conditions`, `active` (boolean).
- **Who calls it:** `src/services/compliance/ruleConfig.js`, `src/controllers/calculationController.js`.

---

### Routes & API Layer

#### `src/routes/manufacturerRoutes.js`
- **Purpose:** Defines URL routing for manufacturer operations.
- **Endpoints:**
  - `POST /api/manufacturers` -> `createManufacturer`
  - `GET /api/manufacturers` -> `getManufacturers`
  - `GET /api/manufacturers/:id` -> `getManufacturerById`
  - `PUT /api/manufacturers/:id` -> `updateManufacturer`
  - `DELETE /api/manufacturers/:id` -> `deleteManufacturer`
- **Who calls it:** `src/app.js`.

#### `src/routes/instrumentRoutes.js`
- **Purpose:** Defines URL routing for instrument master data.
- **Endpoints:**
  - `POST /api/instruments` -> `createInstrument`
  - `GET /api/instruments` -> `getInstruments`
  - `GET /api/instruments/:id` -> `getInstrumentById`
  - `PUT /api/instruments/:id` -> `updateInstrument`
  - `DELETE /api/instruments/:id` -> `deleteInstrument`
- **Who calls it:** `src/app.js`.

#### `src/routes/calculationRoutes.js`
- **Purpose:** Exposes calculation, compliance evaluation, and rule management endpoints.
- **Endpoints:**
  - `POST /api/compliance/calculate-mpe` -> `calculateMPEEndpoint`
  - `POST /api/compliance/classify` -> `classifyInstrumentEndpoint`
  - `POST /api/compliance/test-applicability` -> `testApplicabilityEndpoint`
  - `POST /api/compliance/calculate` -> `calculateStandaloneTest`
  - `POST /api/evaluations/:evaluationId/tests/:testType/calculate` -> `calculateTestForEvaluation`
  - `POST /api/evaluations/:evaluationId/overall-verdict` -> `calculateEvaluationOverallVerdictEndpoint`
  - `GET /api/compliance/rules` -> `listRules`
  - `PUT /api/compliance/rules/:ruleId` -> `updateRule`
- **Who calls it:** `src/app.js`.

---

### Controllers

#### `src/controllers/manufacturerController.js`
- **Purpose:** Business logic for manufacturer CRUD. Ensures license numbers are unique and prevents deleting manufacturers with active instruments.
- **Key exports:** `createManufacturer`, `getManufacturers`, `getManufacturerById`, `updateManufacturer`, `deleteManufacturer`.

#### `src/controllers/instrumentController.js`
- **Purpose:** Business logic for instrument creation and retrieval. Validates that referenced `manufacturerId` exists and verifies metrological constraints before saving.
- **Key exports:** `createInstrument`, `getInstruments`, `getInstrumentById`, `updateInstrument`, `deleteInstrument`.

#### `src/controllers/calculationController.js`
- **Purpose:** HTTP controller bridging API requests with the internal compliance services.
- **Key functions:**
  - `calculateTestForEvaluation`: Loads `Evaluation` and linked `Instrument` by ID, passes observations to `calculateTestCompliance`, optionally persists result, and returns verdict.
  - `calculateStandaloneTest`: Runs compliance calculation on an instrument configuration and observations payload without requiring a saved evaluation document.
  - `calculateMPEEndpoint`: Computes MPE for a given accuracy class, load, and verification scale interval.
  - `classifyInstrumentEndpoint`: Evaluates instrument parameters against OIML Table 3.
  - `testApplicabilityEndpoint`: Returns list of applicable tests for an instrument and evaluation type.
  - `calculateEvaluationOverallVerdictEndpoint`: Computes overall evaluation verdict for a saved evaluation.
  - `listRules` & `updateRule`: Allows administrators to inspect and update rules.

---

### Compliance & Calculation Engine Services

#### `src/services/compliance/ruleConfig.js`
- **Purpose:** **The single authoritative source of truth** for canonical OIML rules, Table 6 MPE limits, and test parameters.
- **What it contains:**
  - `DEFAULT_OIML_RULES`: Array of canonical rule objects for Table 3 classification, Table 6 MPE steps, and all 14 tests.
  - `getRule(ruleId)`: Asynchronously retrieves a rule. Checks MongoDB `RuleConfig` collection if connected; otherwise falls back instantly to canonical default rules.
  - `getRulesByTestType(testType, accuracyClass)`: Retrieves rules matching a test type.
  - `getAllRules()`: Returns all active rules.
- **Who calls it:** `mpeEngine.js`, `calculationEngine.js`, `classificationEngine.js`, `calculationController.js`.

#### `src/services/compliance/multiIntervalHelper.js`
- **Purpose:** Central utility for multi-interval and multiple-range weighing instruments (OIML R 76-1 Clauses 3.3 and 3.4).
- **What it contains:**
  - `validateMultiIntervalRanges(ranges)`: Verifies partial ranges have strictly ascending $Max_i$ and positive $e_i$.
  - `getApplicableRange(load, multiIntervalRanges)`: Finds which partial weighing range applies for load $L$.
  - `getApplicableE(load, baseE, multiIntervalRanges)`: Returns the applicable verification scale interval $e_i$ for load $L$.
- **Who calls it:** `mpeEngine.js`, `calculationEngine.js`, `instrumentValidation.js`.

#### `src/services/compliance/instrumentValidation.js`
- **Purpose:** Validates instrument metrological configurations against OIML R 76 requirements.
- **What it contains:**
  - `validateInstrumentConfig(instrument)`: Validates $Max > 0$, $Min \ge 0$, $Max > Min$, $e > 0$, $d > 0$, $d \le e$ (Clause 3.1.2), accuracy class in `['I', 'II', 'III', 'IIII']`, calculates $n = Max/e$, and checks against Table 3 minimum/maximum limits.
  - Returns: `{ valid, errors, warnings, n, derivedValues: { isElectronic, isMobile, hasTare, hasZeroSetting, ... } }`.
- **Who calls it:** `calculationEngine.js`, `classificationEngine.js`, `applicabilityEngine.js`.

#### `src/services/compliance/instrumentConfigValidator.js`
- **Purpose:** Alias file that re-exports everything from `instrumentValidation.js` to support both naming conventions.

#### `src/services/compliance/classificationEngine.js`
- **Purpose:** Validates instrument parameters against OIML R 76-1 Table 3.
- **What it contains:** `classifyInstrument(instrument)`: Checks $e$, $n$, and $Min$ against Table 3 criteria for Classes I, II, III, and IIII, and confirms if declared class is valid.
- **Who calls it:** `calculationController.js`.

#### `src/services/compliance/applicabilityEngine.js`
- **Purpose:** Answers: *"Which OIML tests are applicable to this instrument under this evaluation context?"*
- **What it contains:**
  - `normalizeEvaluationType(type)`: Normalizes strings to `'typeApproval'`, `'initialVerification'`, or `'inService'`.
  - `determineApplicableTests(instrument, evaluationContext)`: Evaluates all 14 tests against evaluation type, electrical characteristics, mobile/portability characteristics, and mechanism presence (tare, zero-setting).
  - Returns array of test objects, each with: `{ testType, name, applicable, reason, ruleId, oimlReference, ruleVersion }`.
- **Who calls it:** `calculationController.js`, `evaluationVerdictEngine.js`.

#### `src/services/compliance/mpeEngine.js`
- **Purpose:** **Central Maximum Permissible Error calculation engine.**
- **What it contains:** `calculateMPE({ accuracyClass, load, e, mode, multiIntervalRanges })`.
- **How it works:**
  1. Resolves applicable $e$ using `multiIntervalHelper`.
  2. Calculates load in verification scale intervals: $m = load / e$.
  3. Queries `getRule('MPE_CLASS_' + accuracyClass)` from `ruleConfig.js`.
  4. Iterates through step limits from `rule.limits.initial` to find matching base MPE.
  5. Multiplies by `serviceMultiplier` (2.0) if mode is `'service'`.
  6. Returns: `{ mpe, mpeInE, load, scaleIntervals, accuracyClass, e, rangeIndex, mode, ruleId, oimlReference, ruleVersion }`.
- **Who calls it:** `calculationEngine.js`, `calculationController.js`.

#### `src/services/compliance/verdictEngine.js`
- **Purpose:** Pure, test-agnostic comparison engine.
- **What it contains:** `evaluateVerdict({ actual, limit, comparisonOperator, ruleId, oimlReference, ruleVersion, description, unit })`.
- **How it works:** Compares `actual` vs `limit` with tolerance $\epsilon = 10^{-9}$. Computes `excess` (for failures), `margin` (for passes), and generates explainable description strings.
- **Who calls it:** `calculationEngine.js`.

#### `src/services/compliance/calculationEngine.js`
- **Purpose:** **The core calculation engine.** Houses individual, deterministic mathematical implementations for all 14 tests.
- **Functions:**
  1. `calculateCorrectedIndication(indication, deltaL, e)`: $P = I + 0.5e - \Delta L$.
  2. `calculateAccuracyTest`: Computes corrected errors $E_c = (P - L) - E_0$ across test points, compares each point against $MPE(L)$.
  3. `calculateRepeatabilityTest`: Computes difference $max - min$ across repeated weighings, compares against $MPE(L)$.
  4. `calculateEccentricityTest`: Computes error at each eccentric position, compares against $MPE(L)$.
  5. `calculateDiscriminationTest`: Digital: checks $\Delta I \ge 1.0d$ under extra load $1.4d$. Analog: checks displacement $\ge 0.7 \times MPE$.
  6. `calculateWarmupTest`: Verifies zero drift $\le 0.25e$ and span error $\le MPE$.
  7. `calculateZeroSettingTest`: Verifies residual zero-setting error $\|E_0\| \le 0.25e$.
  8. `calculateTareTest`: Verifies net error $\|E_{net}\| \le MPE(netLoad)$ and zero return $\le 0.25e$.
  9. `calculateCreepTest`: Verifies 30-min creep $\le 0.5 MPE$ and 15-30 min creep $\le 0.2 MPE$.
  10. `calculateZeroReturnTest`: Verifies residual zero deviation after load removal $\le 0.5e$.
  11. `calculateTemperatureTest`: Evaluates weighing errors at reference, high, and low temperatures against MPE.
  12. `calculateTemperatureEffectZeroTest`: Verifies zero drift rate per $^\circ C$ against Table Clause 3.9.2.3 limits.
  13. `calculateTiltTest`: Verifies zero drift $\le 1.0e$ and weighing errors under tilt $\le MPE$.
  14. `calculatePowerSupplyTest`: Verifies weighing errors at $85\%$ and $110\%$ nominal voltage $\le MPE$.
  15. `calculateSpanStabilityTest`: Evaluates measurement errors $\le MPE$ and span drift $\le 0.5 MPE$ across multiple days.
  16. `calculateTestCompliance`: Universal dispatcher routing by `testType`.
- **Who calls it:** `calculationController.js`.

#### `src/services/compliance/evaluationVerdictEngine.js`
- **Purpose:** Aggregates individual test results into an overall evaluation verdict.
- **What it contains:** `calculateEvaluationVerdict({ instrument, tests, evaluationType })`.
- **Rules:**
  - If any applicable completed test FAILS -> `overall = 'FAIL'`.
  - If all applicable tests are completed and PASS -> `overall = 'PASS'`.
  - If no test fails but required tests are missing or incomplete -> `overall = 'INCOMPLETE'`.
- **Who calls it:** `calculationController.js`.

---

### Test Suite & Verification Scripts

#### `tests/calculation.test.js`
- **Purpose:** Comprehensive Jest test suite containing **67 unit tests** covering all 24 compliance verification areas:
  - Table 3 classification for Classes I, II, III, IIII.
  - Exact MPE boundary transitions ($500e$, $2000e$, $50000e$).
  - Initial vs. in-service ($2 \times$) MPE multiplier.
  - Multi-interval range transitions.
  - Boundary PASS/FAIL conditions for all 14 OIML tests.
  - Test applicability across `typeApproval`, `initialVerification`, and `inService`.
  - Overall verdict aggregation.
- **Execution:** `npm test -- tests/calculation.test.js`

#### `tests/api.test.js`
- **Purpose:** Supertest integration tests for Manufacturer and Instrument CRUD endpoints. Includes automatic connection timeout detection (`serverSelectionTimeoutMS: 1500`) to prevent hangs when MongoDB is offline.
- **Execution:** `npm test -- tests/api.test.js`

#### `tests/verify.js`
- **Purpose:** Standalone, dependency-free script that validates Mongoose schema constraints without requiring a running MongoDB daemon.
- **Execution:** `node tests/verify.js`

---

## 6. End-to-End Evaluation Workflow

Here is the exact lifecycle from the moment a user begins an evaluation until report generation:

```text
[Operator / Frontend]
         |
         | 1. Selects or creates Instrument (Max, Min, e, d, Class)
         v
[POST /api/instruments]
         |
         | 2. Starts Evaluation Session (e.g. evaluationType = 'initial_verification')
         v
[POST /api/compliance/test-applicability]
         |   Backend returns list of applicable tests (e.g., skips temperature chamber tests for field verification)
         v
[Frontend UI renders test input forms for applicable tests]
         |
         | 3. Operator records test observations (e.g., repeatability readings [5000, 5001, 5000])
         v
[POST /api/evaluations/:id/tests/repeatability/calculate]
         |
         |---> calculationEngine.js validates inputs (no silent zero fallbacks)
         |---> mpeEngine.js calculates allowed MPE from ruleConfig.js
         |---> verdictEngine.js evaluates difference <= MPE
         |---> Returns { verdict: "PASS", difference: 1, limit: 3, ruleId: "REPEATABILITY_OIML" }
         |
         | 4. Operator completes all required tests
         v
[POST /api/evaluations/:id/overall-verdict]
         |
         |---> evaluationVerdictEngine.js verifies all applicable tests
         |---> If all PASS -> overallVerdict = "PASS"
         v
[Member 4 Automated Report Generator]
         | Reads pre-calculated results, OIML clauses, and margins
         v
[Audit-Ready PDF / Word Test Report]
```

---

## 7. API Contract & Data Exchange Reference

### 1. Calculate Maximum Permissible Error (MPE)
- **Route:** `POST /api/compliance/calculate-mpe`
- **Request Body:**
```json
{
  "accuracyClass": "III",
  "load": 2500,
  "e": 5,
  "mode": "initial"
}
```
- **Response Body (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "mpe": 5.0,
    "mpeInE": 1.0,
    "load": 2500,
    "scaleIntervals": 500,
    "accuracyClass": "III",
    "e": 5,
    "rangeIndex": 0,
    "mode": "initial",
    "ruleId": "MPE_CLASS_III",
    "oimlReference": "OIML R 76-1:2006 Clause 3.5.1, Table 6",
    "ruleVersion": "R76-1:2006"
  }
}
```

### 2. Check Test Applicability
- **Route:** `POST /api/compliance/test-applicability`
- **Request Body:**
```json
{
  "evaluationType": "initialVerification",
  "instrument": {
    "maxCapacity": 15000,
    "minCapacity": 100,
    "verificationScaleInterval": 5,
    "accuracyClass": "III",
    "powerSource": "230V AC Mains",
    "isPortable": false
  }
}
```
- **Response Body (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "evaluationType": "initialVerification",
    "totalTests": 14,
    "applicableCount": 6,
    "tests": [
      {
        "testType": "accuracy",
        "name": "Weighing Performance Test",
        "applicable": true,
        "reason": "Mandatory for all NAWI instruments across operational range (Clause A.4.4)",
        "ruleId": "ACCURACY_OIML",
        "oimlReference": "OIML R 76-1:2006 Clause 3.5.1 & A.4.4",
        "ruleVersion": "R76-1:2006"
      },
      {
        "testType": "temperature",
        "name": "Static Temperature Test",
        "applicable": false,
        "reason": "Environmental chamber test for pattern approval; initial and in-service verification occur at ambient operating temperature",
        "ruleId": "TEMPERATURE_OIML",
        "oimlReference": "OIML R 76-1:2006 Clause 3.9.2.1 & A.5.3.1",
        "ruleVersion": "R76-1:2006"
      }
    ]
  }
}
```

### 3. Standalone Test Calculation
- **Route:** `POST /api/compliance/calculate`
- **Request Body (Repeatability Example):**
```json
{
  "testType": "repeatability",
  "instrument": {
    "maxCapacity": 10000,
    "minCapacity": 100,
    "verificationScaleInterval": 2,
    "accuracyClass": "III"
  },
  "observations": {
    "load": 5000,
    "readings": [5000, 5001, 5000, 5002]
  }
}
```
- **Response Body (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "testType": "repeatability",
    "status": "COMPLETED",
    "inputs": { "load": 5000, "readingsCount": 4 },
    "calculations": {
      "load": 5000,
      "readingsCount": 4,
      "values": [5000, 5001, 5000, 5002],
      "min": 5000,
      "max": 5002,
      "difference": 2
    },
    "limits": { "mpe": 3, "mpeInE": 1.5 },
    "verdict": "PASS",
    "ruleId": "REPEATABILITY_OIML",
    "oimlReference": "OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5",
    "ruleVersion": "R76-1:2006",
    "calculatedAt": "2026-09-16T10:40:00.000Z",
    "explanation": "Difference between repeated weighings (2) <= MPE (3)",
    "appliedMPE": 3
  }
}
```

---

## 8. Where Things Live (Quick Reference Cheat-Sheet)

| Question | Answer / Exact File Path |
|---|---|
| **Where are OIML rules stored?** | [`src/services/compliance/ruleConfig.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/services/compliance/ruleConfig.js) (and MongoDB collection via `src/models/RuleConfig.js`) |
| **Where are MPE values calculated?** | [`src/services/compliance/mpeEngine.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/services/compliance/mpeEngine.js) |
| **Where are multi-interval ranges resolved?** | [`src/services/compliance/multiIntervalHelper.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/services/compliance/multiIntervalHelper.js) |
| **Where is instrument config validated?** | [`src/services/compliance/instrumentValidation.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/services/compliance/instrumentValidation.js) |
| **Where is test applicability decided?** | [`src/services/compliance/applicabilityEngine.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/services/compliance/applicabilityEngine.js) |
| **Where are individual test calculations performed?** | [`src/services/compliance/calculationEngine.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/services/compliance/calculationEngine.js) |
| **Where is PASS/FAIL decided for an individual test?** | [`src/services/compliance/verdictEngine.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/services/compliance/verdictEngine.js) |
| **Where is the overall evaluation verdict decided?** | [`src/services/compliance/evaluationVerdictEngine.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/services/compliance/evaluationVerdictEngine.js) |
| **Where are evaluation sessions stored?** | [`src/models/Evaluation.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/models/Evaluation.js) |
| **Where are API endpoints registered?** | [`src/routes/calculationRoutes.js`](file:///c:/Users/HP/OneDrive/Desktop/New%20folder/sih/src/routes/calculationRoutes.js) |

---

## 9. Developer Setup, Testing & Contributing Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB** *(optional for unit tests, required for server start)*: v5.0 or higher

### Environment Setup
1. Clone the repository and navigate to the project directory:
   ```bash
   git clone https://github.com/deeptanshu-glitch/sih.git
   cd sih
   ```
2. Copy the environment configuration:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

### Running the Test Suite
The project uses Jest configured with experimental VM modules for native ES module support:

```bash
# Run complete test suite (all 76 tests)
npm test

# Run calculation & compliance engine tests specifically (67 tests, runs in < 2 seconds without MongoDB)
node --experimental-vm-modules ./node_modules/jest/bin/jest.js tests/calculation.test.js --runInBand --forceExit

# Run schema validation script
node tests/verify.js
```

### Running the Server Locally
Ensure MongoDB is running locally or provide a valid URI in `.env`:
```bash
# Start server
npm start
```
The server will start on port `5000` (or `PORT` specified in `.env`):
```text
MongoDB Connected: 127.0.0.1
Server running in development mode on port 5000
```
Check health endpoint in browser: `http://localhost:5000/health`.

### Engineering Rules for Developers
1. **Zero AI/ML for Compliance**: Compliance calculations must remain deterministic, explainable, and testable.
2. **Single Source of Truth**: Never hardcode MPE values or tolerance factors inside test calculation functions. All limits must be defined in `ruleConfig.js`.
3. **No Silent Zero Substitutions**: Avoid `observations.indication || 0`. If required data is missing, reject with a descriptive error or set status to `INCOMPLETE`.
4. **Boundary Precision**: Always handle IEEE 754 floating point arithmetic boundaries using precision epsilon ($\epsilon = 10^{-9}$) and rounding to 8 decimal places.
5. **Traceability**: Every test calculation must return `ruleId`, `oimlReference`, and `ruleVersion` for audit readiness.