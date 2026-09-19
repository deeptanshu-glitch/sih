import { validateInstrumentConfig } from './instrumentValidation.js';

/**
 * Test Applicability Engine
 * Evaluates OIML R 76-1:2006 test applicability based on:
 * 1. Evaluation Type (typeApproval, initialVerification, inService)
 * 2. Metrological Characteristics (Accuracy class, e, d, Max, Min)
 * 3. Physical & Construction Characteristics (electronic, mechanical, mobile, fixed, tare, zero-setting)
 *
 * Fully adheres to OIML R 76-1:2006 Clause 3.10, Clause 8, and Annex A.
 */

/**
 * Normalizes input evaluation type into canonical form.
 * @param {string} type
 * @returns {'typeApproval' | 'initialVerification' | 'inService'}
 */
export function normalizeEvaluationType(type) {
  if (!type || typeof type !== 'string') return 'typeApproval';
  const clean = type.toLowerCase().replace(/[-_]/g, '');
  if (clean.includes('pattern') || clean.includes('typeapproval') || clean.includes('approval')) {
    return 'typeApproval';
  }
  if (clean.includes('inservice') || clean.includes('subsequent') || clean.includes('service')) {
    return 'inService';
  }
  if (clean.includes('initial')) {
    return 'initialVerification';
  }
  return 'typeApproval';
}

/**
 * Determines applicable OIML tests for an instrument under a given evaluation context.
 *
 * @param {Object} instrument - Instrument configuration
 * @param {string|Object} [evaluationContext='typeApproval'] - Evaluation type string or context object
 * @returns {Object} Structured applicability report
 */
export function determineApplicableTests(instrument, evaluationContext = 'typeApproval') {
  const evaluationTypeStr =
    typeof evaluationContext === 'object' && evaluationContext !== null
      ? evaluationContext.evaluationType || 'typeApproval'
      : evaluationContext || 'typeApproval';

  const evaluationType = normalizeEvaluationType(evaluationTypeStr);

  const validation = validateInstrumentConfig(instrument || {});
  const derived = validation.derivedValues || {};

  const isElectronic = derived.isElectronic !== undefined ? derived.isElectronic : true;
  const isMobile = derived.isMobile !== undefined ? derived.isMobile : false;
  const hasTare = derived.hasTare !== undefined ? derived.hasTare : true;
  const hasZeroSetting = derived.hasZeroSetting !== undefined ? derived.hasZeroSetting : true;
  const isAnalog = derived.indicationType === 'Analog';

  const isTypeApproval = evaluationType === 'typeApproval';
  const isInitialVerification = evaluationType === 'initialVerification';
  const isInService = evaluationType === 'inService';

  const tests = [
    // 1. Accuracy / Weighing Performance Test
    {
      testType: 'accuracy',
      name: 'Weighing Performance Test',
      applicable: true,
      reason: 'Mandatory for all NAWI instruments across operational range (Clause A.4.4)',
      ruleId: 'ACCURACY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.5.1 & A.4.4',
      ruleVersion: 'R76-1:2006',
    },

    // 2. Repeatability Test
    {
      testType: 'repeatability',
      name: 'Repeatability Test',
      applicable: true,
      reason: 'Mandatory metrological verification of repeatability across weighings (Clause 3.6.1 & A.4.4.5)',
      ruleId: 'REPEATABILITY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5',
      ruleVersion: 'R76-1:2006',
    },

    // 3. Eccentricity Test
    {
      testType: 'eccentricity',
      name: 'Eccentricity Test',
      applicable: true,
      reason: 'Mandatory verification of off-center loading on the load receptor (Clause 3.6.2 & A.4.7)',
      ruleId: 'ECCENTRICITY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.6.2 & A.4.7',
      ruleVersion: 'R76-1:2006',
    },

    // 4. Discrimination Test
    {
      testType: 'discrimination',
      name: 'Discrimination Test',
      applicable: (() => {
        if (!isTypeApproval) return false; // initialVerification and inService are NOT_APPLICABLE (type exam scope only)
        if (!isAnalog) {
          // Digital: only applies when d >= 5 mg (Clause 3.8.2.2)
          const dVal = instrument?.scaleInterval ?? instrument?.verificationScaleInterval ?? 0;
          if (dVal < 0.005) return false;
        }
        return true;
      })(),
      reason: (() => {
        if (isInService) return 'Routine in-service inspection generally waives discrimination test unless metrological accuracy is suspect';
        if (!isTypeApproval) return 'Digital discrimination applies during type examination only (Clause 3.8.2.2); NOT_APPLICABLE during initial verification';
        if (!isAnalog) {
          const dVal = instrument?.scaleInterval ?? instrument?.verificationScaleInterval ?? 0;
          if (dVal < 0.005) return `Not applicable: digital discrimination requires d >= 5 mg (Clause 3.8.2.2); instrument d = ${dVal * 1000} mg`;
        }
        return 'Mandatory for indicating instruments during type approval and initial verification (Clause 3.8 & A.4.8)';
      })(),
      ruleId: isAnalog ? 'DISCRIMINATION_ANALOG' : 'DISCRIMINATION_DIGITAL',
      oimlReference: 'OIML R 76-1:2006 Clause 3.8 & A.4.8',
      ruleVersion: 'R76-1:2006',
    },

    // 5. Warm-up Test
    {
      testType: 'warm_up',
      name: 'Warm-up Test',
      applicable: isTypeApproval && isElectronic,
      reason: !isElectronic
        ? 'Not applicable for non-electronic / purely mechanical instruments (Clause A.5.2)'
        : isTypeApproval
        ? 'Mandatory type approval test for electronic instruments powered from external supply (Clause 3.9.1 & A.5.2)'
        : 'Not required during field verification / in-service inspection; pre-stabilization is observed instead',
      ruleId: 'WARM_UP_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.1 & A.5.2',
      ruleVersion: 'R76-1:2006',
    },

    // 6. Zero-Setting & Zero-Tracking Test
    {
      testType: 'zero_setting',
      name: 'Zero-Setting & Zero-Tracking Test',
      applicable: hasZeroSetting,
      reason: hasZeroSetting
        ? 'Applicable to all instruments equipped with a zero-setting / zero-tracking device (Clause 4.5 & A.4.1.2)'
        : 'Not applicable: instrument has no zero-setting device',
      ruleId: 'ZERO_SETTING_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 4.5 & A.4.1.2',
      ruleVersion: 'R76-1:2006',
    },

    // 7. Tare Mechanism Test
    {
      testType: 'tare',
      name: 'Tare Mechanism Accuracy Test',
      applicable: hasTare,
      reason: hasTare
        ? 'Applicable to all instruments equipped with a tare balancing or tare weighing mechanism (Clause 4.6 & A.4.6)'
        : 'Not applicable: instrument has no tare mechanism',
      ruleId: 'TARE_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 4.6 & A.4.6',
      ruleVersion: 'R76-1:2006',
    },

    // 8. Creep Test
    {
      testType: 'creep',
      name: 'Creep Test',
      applicable: isTypeApproval && isElectronic,
      reason: !isElectronic
        ? 'Not applicable: purely mechanical instruments do not exhibit electronic load-cell creep (Clause 3.9.4.1)'
        : isTypeApproval
        ? 'Pattern approval test for electronic instruments under prolonged static loading (Clause 3.9.4.1 & A.4.11.1)'
        : 'Influence test for pattern approval only; not required during field initial or in-service verification',
      ruleId: 'CREEP_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.4.1 & A.4.11.1',
      ruleVersion: 'R76-1:2006',
    },

    // 9. Zero Return Test
    {
      testType: 'zero_return',
      name: 'Zero Return Test',
      applicable: isTypeApproval && isElectronic,
      reason: !isElectronic
        ? 'Not applicable for non-electronic instruments (Clause 3.9.4.2)'
        : isTypeApproval
        ? 'Pattern approval test evaluated immediately after creep test upon load removal (Clause 3.9.4.2 & A.4.11.2)'
        : 'Pattern approval test only; not required for field verification',
      ruleId: 'ZERO_RETURN_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.4.2 & A.4.11.2',
      ruleVersion: 'R76-1:2006',
    },

    // 10. Static Temperature Test
    {
      testType: 'temperature',
      name: 'Static Temperature Test',
      applicable: isTypeApproval,
      reason: isTypeApproval
        ? 'Pattern approval test evaluating weighing performance at reference, high, and low temperatures (Clause 3.9.2.1 & A.5.3.1)'
        : 'Environmental chamber test for pattern approval; initial and in-service verification occur at ambient operating temperature',
      ruleId: 'TEMPERATURE_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.2.1 & A.5.3.1',
      ruleVersion: 'R76-1:2006',
    },

    // 11. Temperature Effect on No-Load Indication
    {
      testType: 'temperature_effect_zero',
      name: 'Temperature Effect on No-Load Indication',
      applicable: isTypeApproval,
      reason: isTypeApproval
        ? 'Pattern approval test verifying zero indication drift rate across temperature range (Clause 3.9.2.3 & A.5.3.2)'
        : 'Environmental chamber test for pattern approval only',
      ruleId: 'TEMP_EFFECT_ZERO_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.2.3 & A.5.3.2',
      ruleVersion: 'R76-1:2006',
    },

    // 12. Tilting Test
    {
      testType: 'tilt',
      name: 'Tilting Test',
      applicable: isTypeApproval && (isMobile || instrument?.hasLevelIndicator === false),
      reason: !isTypeApproval
        ? 'Type approval test; not performed during routine field verification unless installed on uneven mobile vehicle'
        : (isMobile || instrument?.hasLevelIndicator === false)
        ? 'Applicable to mobile, portable, freely suspended instruments or instruments without level indicator (Clause 3.9.1.1 & A.5.1)'
        : 'Not applicable: permanently fixed / rigidly mounted platform with level indicator',
      ruleId: 'TILT_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.1.1 & A.5.1',
      ruleVersion: 'R76-1:2006',
    },

    // 13. Power Supply Variation Test
    {
      testType: 'power_supply',
      name: 'Power Supply Variation Test',
      applicable: isTypeApproval && isElectronic,
      reason: !isElectronic
        ? 'Not applicable for non-electronic instruments'
        : isTypeApproval
        ? 'Pattern approval test verifying performance at upper (110%) and lower (85%) supply voltage limits (Clause 3.9.3 & A.5.4)'
        : 'Pattern approval test only; field verification operates on supplied mains/battery power',
      ruleId: 'POWER_SUPPLY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.3 & A.5.4',
      ruleVersion: 'R76-1:2006',
    },

    // 14. Span Stability Test
    {
      testType: 'span_stability',
      name: 'Span Stability Test',
      applicable: isTypeApproval && isElectronic && instrument?.accuracyClass !== 'I',
      reason: !isElectronic
        ? 'Not applicable for non-electronic instruments'
        : instrument?.accuracyClass === 'I'
        ? 'Not applicable: Class I instruments are exempt from the span stability test (OIML R 76-1:2006 Clause 3.9.5)'
        : isTypeApproval
        ? 'Pattern approval test evaluating span drift over 28-day period (Clause 3.9.5 & A.6)'
        : 'Prolonged laboratory test for pattern approval only',
      ruleId: 'SPAN_STABILITY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.5 & A.6',
      ruleVersion: 'R76-1:2006',
    },
  ];

  return {
    instrumentId: instrument?._id || instrument?.id || null,
    evaluationType,
    totalTests: tests.length,
    applicableCount: tests.filter((t) => t.applicable).length,
    tests,
  };
}
