/**
 * OIML R-76 Test Specifications, Metadata & Standard Test Presets
 */

export const OIML_TESTS_METADATA = [
  {
    id: 'accuracy',
    number: 1,
    name: 'Accuracy / Weighing Performance Test',
    shortName: 'Accuracy Test',
    clause: 'OIML R 76-1:2006 Clause 3.5.1 & Annex A.4.4',
    category: 'Priority Metrological',
    priority: 1,
    description: 'Verifies error of indication across the operational weighing range (0 to Max) in both increasing and decreasing loading steps.',
    defaultObservations: (inst) => {
      const e = inst?.verificationScaleInterval || 5;
      const max = inst?.maxCapacity || 15000;
      return {
        zeroError: 0,
        points: [
          { load: 0, indication: 0, deltaL: e / 2, direction: 'increasing' },
          { load: Math.round(max * 0.1), indication: Math.round(max * 0.1), deltaL: e / 2, direction: 'increasing' },
          { load: Math.round(max * 0.25), indication: Math.round(max * 0.25), deltaL: e / 2, direction: 'increasing' },
          { load: Math.round(max * 0.5), indication: Math.round(max * 0.5), deltaL: e / 2, direction: 'increasing' },
          { load: Math.round(max * 0.75), indication: Math.round(max * 0.75), deltaL: e / 2, direction: 'increasing' },
          { load: max, indication: max, deltaL: e / 2, direction: 'increasing' },
          { load: Math.round(max * 0.5), indication: Math.round(max * 0.5), deltaL: e / 2, direction: 'decreasing' },
          { load: 0, indication: 0, deltaL: e / 2, direction: 'decreasing' },
        ],
      };
    },
  },
  {
    id: 'repeatability',
    number: 2,
    name: 'Repeatability Test',
    shortName: 'Repeatability',
    clause: 'OIML R 76-1:2006 Clause 3.6.1 & Annex A.4.4.5',
    category: 'Priority Metrological',
    priority: 2,
    description: 'Evaluates consistency of indication when the same load is applied repeatedly under identical conditions (difference between weighings <= MPE).',
    defaultObservations: (inst) => {
      const load = Math.round((inst?.maxCapacity || 15000) * 0.5);
      return {
        load,
        readings: [load, load + (inst?.scaleInterval || 1), load],
      };
    },
  },
  {
    id: 'eccentricity',
    number: 3,
    name: 'Eccentricity Test',
    shortName: 'Eccentricity',
    clause: 'OIML R 76-1:2006 Clause 3.6.2 & Annex A.4.7',
    category: 'Priority Metrological',
    priority: 3,
    description: 'Verifies performance under off-center loading across corners and center of the load receptor (errors <= MPE).',
    defaultObservations: (inst) => {
      const load = Math.round((inst?.maxCapacity || 15000) / 3);
      return {
        load,
        receptorType: 'four_points',
        zeroReading: 0,
        positions: {
          center: load,
          pos1: load,
          pos2: load + (inst?.scaleInterval || 1),
          pos3: load,
          pos4: load + (inst?.scaleInterval || 1),
        },
      };
    },
  },
  {
    id: 'discrimination',
    number: 4,
    name: 'Discrimination Test',
    shortName: 'Discrimination',
    clause: 'OIML R 76-1:2006 Clause 3.8 & Annex A.4.8',
    category: 'Priority Metrological',
    priority: 4,
    description: 'Verifies responsiveness to small load increments (an extra load of 1.4d shall cause an indication change of >= 1.0d).',
    defaultObservations: (inst) => {
      const load = Math.round((inst?.maxCapacity || 15000) * 0.5);
      const d = inst?.scaleInterval || 5;
      return {
        load,
        initialIndication: load,
        extraLoad: Math.round(1.4 * d * 100) / 100,
        finalIndication: load + d,
      };
    },
  },
  {
    id: 'warm_up',
    number: 5,
    name: 'Warm-up Test',
    shortName: 'Warm-up',
    clause: 'OIML R 76-1:2006 Clause 3.9.1 & Annex A.5.2',
    category: 'Priority Metrological',
    priority: 5,
    description: 'Verifies metrological stability from moment of power switch-on across 30 minutes (zero drift <= 0.25e and span error <= MPE).',
    defaultObservations: (inst) => {
      const max = inst?.maxCapacity || 15000;
      const e = inst?.verificationScaleInterval || 5;
      return {
        testLoad: max,
        checkpoints: [
          { timeMinutes: 0, zeroIndication: 0, loadIndication: max },
          { timeMinutes: 5, zeroIndication: Math.round(0.05 * e * 100) / 100, loadIndication: max },
          { timeMinutes: 15, zeroIndication: Math.round(0.1 * e * 100) / 100, loadIndication: max + (inst?.scaleInterval || 1) },
          { timeMinutes: 30, zeroIndication: Math.round(0.15 * e * 100) / 100, loadIndication: max + (inst?.scaleInterval || 1) },
        ],
      };
    },
  },
  {
    id: 'zero_setting',
    number: 6,
    name: 'Zero-Setting & Zero-Tracking Test',
    shortName: 'Zero Setting',
    clause: 'OIML R 76-1:2006 Clause 4.5.2 & Annex A.4.1.2',
    category: 'Metrological Device',
    priority: 6,
    description: 'Verifies accuracy of zero-setting device (residual error after zeroing shall not exceed 0.25e).',
    defaultObservations: (inst) => {
      const e = inst?.verificationScaleInterval || 5;
      return {
        zeroSettingType: 'semi_automatic',
        indication: 0,
        deltaL: e / 2,
        zeroError: Math.round(0.1 * e * 100) / 100,
      };
    },
  },
  {
    id: 'tare',
    number: 7,
    name: 'Tare Mechanism Accuracy Test',
    shortName: 'Tare Test',
    clause: 'OIML R 76-1:2006 Clause 4.6 & Annex A.4.6',
    category: 'Metrological Device',
    priority: 7,
    description: 'Verifies net load weighing accuracy with tare device active and zero return after tare removal.',
    defaultObservations: (inst) => {
      const max = inst?.maxCapacity || 15000;
      const tareLoad = Math.round(max * 0.2);
      const netLoad = Math.round(max * 0.4);
      return {
        tareLoad,
        netLoad,
        netIndication: netLoad,
        deltaL: (inst?.verificationScaleInterval || 5) / 2,
        zeroReturnAfterTare: 0.1,
      };
    },
  },
  {
    id: 'creep',
    number: 8,
    name: 'Creep Test',
    shortName: 'Creep Test',
    clause: 'OIML R 76-1:2006 Clause 3.9.4.1 & Annex A.4.11.1',
    category: 'Time & Stability',
    priority: 8,
    description: 'Evaluates sensor creep drift under prolonged load near Max over 30 minutes (total creep <= 0.5 MPE, 15-to-30 min <= 0.2 MPE).',
    defaultObservations: (inst) => {
      const load = Math.round((inst?.maxCapacity || 15000) * 0.9);
      return {
        load,
        readings: [
          { timeMinutes: 0.5, indication: load },
          { timeMinutes: 15, indication: load + (inst?.scaleInterval || 1) * 0.2 },
          { timeMinutes: 30, indication: load + (inst?.scaleInterval || 1) * 0.4 },
        ],
      };
    },
  },
  {
    id: 'zero_return',
    number: 9,
    name: 'Zero Return Test',
    shortName: 'Zero Return',
    clause: 'OIML R 76-1:2006 Clause 3.9.4.2 & Annex A.4.11.2',
    category: 'Time & Stability',
    priority: 9,
    description: 'Verifies residual zero deviation immediately upon load removal after prolonged static loading (residual deviation <= 0.5e).',
    defaultObservations: (inst) => {
      const e = inst?.verificationScaleInterval || 5;
      return {
        initialZero: 0,
        finalZero: Math.round(0.2 * e * 100) / 100,
        residualDeviation: Math.round(0.2 * e * 100) / 100,
      };
    },
  },
  {
    id: 'temperature',
    number: 10,
    name: 'Static Temperature Test',
    shortName: 'Static Temp',
    clause: 'OIML R 76-1:2006 Clause 3.9.2.1 & Annex A.5.3.1',
    category: 'Environmental / Chamber',
    priority: 10,
    description: 'Verifies weighing performance at prescribed temperature extremes (reference 20°C, specified upper limit 40°C, lower limit -10°C).',
    defaultObservations: (inst) => {
      const max = inst?.maxCapacity || 15000;
      const e = inst?.verificationScaleInterval || 5;
      return {
        runs: [
          {
            temperature: 20,
            points: [
              { load: 0, indication: 0, deltaL: e / 2 },
              { load: Math.round(max * 0.5), indication: Math.round(max * 0.5), deltaL: e / 2 },
              { load: max, indication: max, deltaL: e / 2 },
            ],
          },
          {
            temperature: 40,
            points: [
              { load: 0, indication: 0, deltaL: e / 2 },
              { load: Math.round(max * 0.5), indication: Math.round(max * 0.5), deltaL: e / 2 },
              { load: max, indication: max, deltaL: e / 2 },
            ],
          },
          {
            temperature: -10,
            points: [
              { load: 0, indication: 0, deltaL: e / 2 },
              { load: Math.round(max * 0.5), indication: Math.round(max * 0.5), deltaL: e / 2 },
              { load: max, indication: max, deltaL: e / 2 },
            ],
          },
        ],
      };
    },
  },
  {
    id: 'temperature_effect_zero',
    number: 11,
    name: 'Temperature Effect on No-Load Indication',
    shortName: 'Temp Effect Zero',
    clause: 'OIML R 76-1:2006 Clause 3.9.2.3 & Annex A.5.3.2',
    category: 'Environmental / Chamber',
    priority: 11,
    description: 'Evaluates zero drift per degree Celsius across temperature range (<= 0.2e / °C for Class II/III/IIII or 1.0e / °C for Class I).',
    defaultObservations: (inst) => {
      const e = inst?.verificationScaleInterval || 5;
      return {
        readings: [
          { temperature: 20, zeroIndication: 0 },
          { temperature: 40, zeroIndication: Math.round(0.15 * e * 100) / 100 },
          { temperature: -10, zeroIndication: Math.round(0.2 * e * 100) / 100 },
          { temperature: 20, zeroIndication: Math.round(0.05 * e * 100) / 100 },
        ],
      };
    },
  },
  {
    id: 'tilt',
    number: 12,
    name: 'Tilting Test',
    shortName: 'Tilting Test',
    clause: 'OIML R 76-1:2006 Clause 3.9.1.1 & Annex A.5.1',
    category: 'Influence Factor',
    priority: 12,
    description: 'Verifies performance when instrument is inclined (e.g. 50/1000 tilt; zero drift <= 1.0e, load error <= MPE).',
    defaultObservations: (inst) => {
      const load = Math.round((inst?.maxCapacity || 15000) * 0.5);
      const e = inst?.verificationScaleInterval || 5;
      return {
        tiltRatio: '50/1000',
        zeroIndicationLevel: 0,
        zeroIndicationTilted: Math.round(0.3 * e * 100) / 100,
        testLoad: load,
        indicationLevel: load,
        indicationTilted: load + (inst?.scaleInterval || 1),
      };
    },
  },
  {
    id: 'power_supply',
    number: 13,
    name: 'Power Supply Variation Test',
    shortName: 'Power Supply',
    clause: 'OIML R 76-1:2006 Clause 3.9.3 & Annex A.5.4',
    category: 'Influence Factor',
    priority: 13,
    description: 'Verifies weighing accuracy under AC voltage fluctuations (nominal 230V, +10% 253V, -15% 195.5V) or battery supply limits.',
    defaultObservations: (inst) => {
      const load = Math.round((inst?.maxCapacity || 15000) * 0.5);
      const e = inst?.verificationScaleInterval || 5;
      return {
        nominalVoltage: 230,
        testConditions: [
          { voltage: 230, condition: 'Nominal (100%)', load, indication: load, deltaL: e / 2 },
          { voltage: 253, condition: 'Upper Limit (110%)', load, indication: load, deltaL: e / 2 },
          { voltage: 195.5, condition: 'Lower Limit (85%)', load, indication: load, deltaL: e / 2 },
        ],
      };
    },
  },
  {
    id: 'span_stability',
    number: 14,
    name: 'Span Stability Test',
    shortName: 'Span Stability',
    clause: 'OIML R 76-1:2006 Clause 3.9.5 & Annex A.6',
    category: 'Time & Stability',
    priority: 14,
    description: 'Pattern approval test tracking span drift over 28 days (maximum span drift between any two weighings <= 0.5 MPE).',
    defaultObservations: (inst) => {
      const load = Math.round((inst?.maxCapacity || 15000) * 0.8);
      const e = inst?.verificationScaleInterval || 5;
      return {
        testLoad: load,
        measurements: [
          { day: 0, indication: load, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
          { day: 7, indication: load, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
          { day: 14, indication: load + (inst?.scaleInterval || 1) * 0.2, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
          { day: 21, indication: load + (inst?.scaleInterval || 1) * 0.2, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
          { day: 28, indication: load + (inst?.scaleInterval || 1) * 0.3, deltaL: e / 2, zeroIndication: 0, zeroDeltaL: e / 2 },
        ],
      };
    },
  },
];

export const EVALUATION_TYPES = [
  {
    id: 'initial_verification',
    value: 'initial_verification',
    aliases: ['initialVerification', 'initial'],
    name: 'Initial Verification',
    badge: 'Field / Factory Verification',
    description: 'Mandatory verification before putting a new or repaired NAWI into service. Verifies accuracy, repeatability, eccentricity, and tare under ambient conditions.',
  },
  {
    id: 'pattern_approval',
    value: 'pattern_approval',
    aliases: ['typeApproval', 'pattern_approval', 'type_approval'],
    name: 'Type / Pattern Approval',
    badge: 'Full Laboratory Evaluation',
    description: 'Comprehensive prototype evaluation across all 14 metrological, influence, and environmental chamber tests per OIML R-76 Annex A.',
  },
  {
    id: 'in_service_inspection',
    value: 'in_service_inspection',
    aliases: ['inService', 'in_service', 'subsequent_verification'],
    name: 'In-Service Inspection / Subsequent Verification',
    badge: 'Routine Inspection',
    description: 'Periodic re-verification in trade/field. Applies doubled Maximum Permissible Error (2x MPE) per OIML R-76 Clause 3.5.2.',
  },
];
