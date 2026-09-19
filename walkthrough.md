# Walkthrough: Member 3 — Test Forms & Test Data Entry UI (OIML R-76)

Member 3's module for the **NAWI (OIML R-76) Test Report Automation System (SIH Problem Statement 26035)** is complete, tested, and deployment-ready.

---

## 1. Summary of Completed Features

### A. Evaluation Session Setup (`Step 1`)
- **Instrument Selection & Master Data Preview**: Operators can choose verified instruments (Class I, II, III, IIII) with live inspection of maximum capacity, verification scale interval ($e$), scale interval ($d$), indication type, and power source.
- **Verification Context Selector**: Supports `initial_verification` (field/factory stamping), `pattern_approval` (comprehensive laboratory type evaluation), and `in_service_inspection` (subsequent inspection with $2\times\text{MPE}$).
- **Laboratory Environmental Conditions Entry**: Captures ambient temperature ($^\circ\text{C}$), relative humidity ($\%RH$), barometric pressure ($\text{hPa}$), supply voltage ($V$), and operator credentials.
- **Dynamic Test Applicability Engine**: Calls `POST /api/compliance/test-applicability` to dynamically filter applicable tests based on instrument characteristics and verification context (e.g., skips climatic chamber temperature and creep tests during field initial verifications).

### B. Shared Form Layout Component (`TestFormLayout.jsx`)
- **Consistent Layout Architecture**: Reused across all 14 tests with standard headers, OIML R-76 clause badges, descriptions, and instrument capability HUD chips.
- **Strict Client-Side Validation Guards**: Rejects readings $> \text{MaxCapacity}$ or $< 0$, validates non-empty entries, and enforces minimum repeated measurement counts.
- **One-Click Standard Preset Loader**: "Auto-Fill Sample Data" allows metrology officers and hackathon evaluators to instantly populate verified sample datasets.
- **Immediate Real-time Verdict**: Submits observations to `POST /api/evaluations/:evaluationId/tests/:testType/calculate` with `{ observations, operator, persist: true }` and displays:
  - **Verdict Badge**: Large visual badge (**PASS** in Emerald Green, **FAIL** in Rose Red, **INCOMPLETE** in Amber).
  - **Applied MPE**: Displays exact tolerance threshold computed by Member 2's deterministic rule engine.
  - **OIML Clause Explanation**: Explanatory string (e.g. `PASS: Difference between repeated weighings (2) <= MPE (3)`).
  - **Intermediate Calculations**: Expandable JSON explorer of corrected indications ($P$), errors ($E, E_c$), and step-by-step margins.

### C. All 14 OIML R-76 Test Input Forms
1. [AccuracyTestForm.jsx](file:///e:/sih/frontend/src/components/forms/AccuracyTestForm.jsx): Multi-point weighing performance table ($0 \dots \text{Max}$) with load, indication, turning point $\Delta L$, direction (Increasing / Decreasing), and zero-error ($E_0$) subtraction.
2. [RepeatabilityTestForm.jsx](file:///e:/sih/frontend/src/components/forms/RepeatabilityTestForm.jsx): Constant test load input with dynamic array of $\ge 2$ readings and live difference spread ($\Delta$) calculation.
3. [EccentricityTestForm.jsx](file:///e:/sih/frontend/src/components/forms/EccentricityTestForm.jsx): Platter diagram with Center reference and 4 off-center corner positions (Top-Left, Top-Right, Bottom-Right, Bottom-Left) and receptor type selection.
4. [DiscriminationTestForm.jsx](file:///e:/sih/frontend/src/components/forms/DiscriminationTestForm.jsx): Base load, initial indication ($I_1$), extra load ($1.4d$), and final indication ($I_2$) with $\Delta I \ge 1.0d$ verification.
5. [WarmupTestForm.jsx](file:///e:/sih/frontend/src/components/forms/WarmupTestForm.jsx): Switch-on test load and checkpoint table ($0, 5, 15, 30\text{ min}$) checking zero drift $\le 0.25e$ and span error $\le \text{MPE}$.
6. [ZeroSettingTestForm.jsx](file:///e:/sih/frontend/src/components/forms/ZeroSettingTestForm.jsx): Zero device type selector and turning-point indication or direct zero error check vs $0.25e$.
7. [TareTestForm.jsx](file:///e:/sih/frontend/src/components/forms/TareTestForm.jsx): Tare load, net load, net indication, $\Delta L$, and post-unloading zero return check vs net MPE.
8. [CreepTestForm.jsx](file:///e:/sih/frontend/src/components/forms/CreepTestForm.jsx): Prolonged static loading ($0.5, 15, 30\text{ min}$) verifying total creep $\le 0.5\text{MPE}$ and $15\to30\text{ min}$ creep $\le 0.2\text{MPE}$.
9. [ZeroReturnTestForm.jsx](file:///e:/sih/frontend/src/components/forms/ZeroReturnTestForm.jsx): Residual zero deviation check upon load removal vs $0.5e$.
10. [TemperatureTestForm.jsx](file:///e:/sih/frontend/src/components/forms/TemperatureTestForm.jsx): Multi-temperature chamber series ($20^\circ\text{C}, 40^\circ\text{C}, -10^\circ\text{C}$) with individual load points table per temperature step.
11. [TemperatureEffectZeroForm.jsx](file:///e:/sih/frontend/src/components/forms/TemperatureEffectZeroForm.jsx): Thermal zero drift rate verification across temperature steps vs $0.2e / ^\circ\text{C}$ (or $1.0e / ^\circ\text{C}$ for Class I).
12. [TiltTestForm.jsx](file:///e:/sih/frontend/src/components/forms/TiltTestForm.jsx): Incline ratio selector ($50/1000$), zero level/tilted, and load indication under tilt vs $1.0e$ zero drift and load MPE.
13. [PowerSupplyTestForm.jsx](file:///e:/sih/frontend/src/components/forms/PowerSupplyTestForm.jsx): AC voltage fluctuation conditions ($230V$, $+10\% = 253V$, $-15\% = 195.5V$) with load and indication.
14. [SpanStabilityTestForm.jsx](file:///e:/sih/frontend/src/components/forms/SpanStabilityTestForm.jsx): 28-day span drift tracking table across multiple measurement days verifying maximum drift $\le 0.5\text{MPE}$.

### D. Overall Evaluation Verdict & Report Hand-off (`Step 4`)
- Calls `POST /api/evaluations/:evaluationId/overall-verdict` to evaluate overall session status.
- Summary dashboard showing total applicable tests, passed count, failed count, and missing count.
- Complete test matrix table with direct links to review and edit test observations.
- "Proceed to Generate Report" button triggering seamless data hand-off to Member 4's PDF & Word document generation engine.

---

## 2. Verification Results

### Automated Backend Tests
- Ran `npm test` in `backend/`: **All 83 test cases passed** across Master Data CRUD, Member 2 deterministic compliance engine, and Member 3 evaluation session & test persistence APIs.

```text
PASS tests/api.test.js
PASS tests/calculation.test.js
PASS tests/evaluationApi.test.js

Test Suites: 3 passed, 3 total
Tests:       83 passed, 83 total
Snapshots:   0 total
Time:        2.186 s
```

### Frontend Production Build
- Ran `npm run build` in `frontend/`: Compiled cleanly into optimized production bundle with zero errors.
