/**
 * Test Applicability Engine
 * Determines test applicability for an instrument based on OIML R 76-1:2006 requirements.
 */

export function determineApplicableTests(instrument) {
  const isElectronic =
    instrument?.powerSource &&
    !instrument.powerSource.toLowerCase().includes('mechanical') &&
    instrument.powerSource.trim().length > 0;

  const isMobile =
    instrument?.isPortable === true ||
    (instrument?.installationType &&
      instrument.installationType.toLowerCase().includes('portable')) ||
    (instrument?.indicationType &&
      instrument.indicationType.toLowerCase().includes('mobile'));

  const hasTare = instrument?.hasTare !== false;
  const hasZeroSetting = instrument?.hasZeroSetting !== false;

  const tests = [
    {
      testType: 'accuracy',
      name: 'Weighing Performance Test',
      applicable: true,
      reason: 'Mandatory for all NAWI instruments across operational range (Clause A.4.4)',
      ruleId: 'ACCURACY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.5.1 & A.4.4',
    },
    {
      testType: 'repeatability',
      name: 'Repeatability Test',
      applicable: true,
      reason: 'Mandatory for all NAWI instruments (Clause 3.6.1 & A.4.4.5)',
      ruleId: 'REPEATABILITY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5',
    },
    {
      testType: 'eccentricity',
      name: 'Eccentricity Test',
      applicable: true,
      reason: 'Mandatory for instruments with a load receptor (Clause 3.6.2 & A.4.7)',
      ruleId: 'ECCENTRICITY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.6.2 & A.4.7',
    },
    {
      testType: 'discrimination',
      name: 'Discrimination Test',
      applicable: true,
      reason: 'Mandatory for all indicating instruments (Clause 3.8 & A.4.8)',
      ruleId: instrument?.indicationType?.toLowerCase()?.includes('analog')
        ? 'DISCRIMINATION_ANALOG'
        : 'DISCRIMINATION_DIGITAL',
      oimlReference: 'OIML R 76-1:2006 Clause 3.8 & A.4.8',
    },
    {
      testType: 'warm_up',
      name: 'Warm-up Test',
      applicable: !!isElectronic,
      reason: isElectronic
        ? 'Mandatory for electronic weighing instruments connected to power supply (Clause A.5.2)'
        : 'Not applicable for purely mechanical instruments without electrical power',
      ruleId: 'WARM_UP_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.1 & A.5.2',
    },
    {
      testType: 'zero_setting',
      name: 'Zero-Setting & Zero-Tracking Test',
      applicable: hasZeroSetting,
      reason: hasZeroSetting
        ? 'Applicable to instruments equipped with a zero-setting device (Clause 4.5 & A.4.1.2)'
        : 'Not applicable: instrument has no zero-setting mechanism',
      ruleId: 'ZERO_SETTING_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 4.5 & A.4.1.2',
    },
    {
      testType: 'tare',
      name: 'Tare Mechanism Accuracy Test',
      applicable: hasTare,
      reason: hasTare
        ? 'Applicable to instruments equipped with a tare device (Clause 4.6 & A.4.6)'
        : 'Not applicable: instrument has no tare mechanism',
      ruleId: 'TARE_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 4.6 & A.4.6',
    },
    {
      testType: 'creep',
      name: 'Creep Test',
      applicable: !!isElectronic,
      reason: isElectronic
        ? 'Applicable to electronic instruments (Clause 3.9.4.1 & A.4.11.1)'
        : 'Not applicable for non-electronic instruments',
      ruleId: 'CREEP_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.4.1 & A.4.11.1',
    },
    {
      testType: 'zero_return',
      name: 'Zero Return Test',
      applicable: !!isElectronic,
      reason: isElectronic
        ? 'Applicable to electronic instruments (Clause 3.9.4.2 & A.4.11.2)'
        : 'Not applicable for non-electronic instruments',
      ruleId: 'ZERO_RETURN_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.4.2 & A.4.11.2',
    },
    {
      testType: 'temperature',
      name: 'Static Temperature Test',
      applicable: true,
      reason: 'Applicable pattern approval test (Clause 3.9.2.1 & A.5.3.1)',
      ruleId: 'TEMPERATURE_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.2.1 & A.5.3.1',
    },
    {
      testType: 'temperature_effect_zero',
      name: 'Temperature Effect on No-Load Indication',
      applicable: true,
      reason: 'Applicable for zero stability over temperature range (Clause 3.9.2.3 & A.5.3.2)',
      ruleId: 'TEMP_EFFECT_ZERO_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.2.3 & A.5.3.2',
    },
    {
      testType: 'tilt',
      name: 'Tilting Test',
      applicable: isMobile,
      reason: isMobile
        ? 'Applicable to portable or freely suspended weighing instruments (Clause 3.9.1.1 & A.5.1)'
        : 'Not applicable to permanently fixed / rigidly mounted platform instruments',
      ruleId: 'TILT_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.1.1 & A.5.1',
    },
    {
      testType: 'power_supply',
      name: 'Power Supply Variation Test',
      applicable: !!isElectronic,
      reason: isElectronic
        ? 'Applicable to mains or battery-powered electronic instruments (Clause 3.9.3 & A.5.4)'
        : 'Not applicable to mechanical instruments',
      ruleId: 'POWER_SUPPLY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.3 & A.5.4',
    },
    {
      testType: 'span_stability',
      name: 'Span Stability Test',
      applicable: !!isElectronic,
      reason: isElectronic
        ? 'Pattern approval test for electronic instruments (Clause 3.9.5 & A.6)'
        : 'Not applicable',
      ruleId: 'SPAN_STABILITY_OIML',
      oimlReference: 'OIML R 76-1:2006 Clause 3.9.5 & A.6',
    },
  ];

  return {
    instrumentId: instrument?._id || instrument?.id || null,
    totalTests: tests.length,
    applicableCount: tests.filter((t) => t.applicable).length,
    tests,
  };
}
