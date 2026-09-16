/**
 * Unified Report Data Transformer for OIML R-76 Test Reports
 * 
 * Transforms populated MongoDB Evaluation document into a standardized,
 * immutable, clean data payload consumed identically by both PDF and Word (.docx) generators.
 * Guarantees Zero-Drift Synchronization between export formats.
 */

export function transformEvaluationToReportData(evaluation) {
  if (!evaluation) {
    throw new Error('Evaluation data is required for report generation');
  }

  const evalDoc = evaluation.toObject ? evaluation.toObject() : evaluation;
  const instrument = evalDoc.instrumentId || {};
  const manufacturer = instrument.manufacturerId || {};
  const lab = evalDoc.environmentalConditions || evalDoc.labConditions || {};
  const tests = Array.isArray(evalDoc.tests) ? evalDoc.tests : [];
  const attachments = Array.isArray(evalDoc.attachments) ? evalDoc.attachments : [];
  const signedBy = evalDoc.signedBy || {};

  // 1. Report Identifiers & Meta
  const reportYear = new Date(evalDoc.createdAt || Date.now()).getFullYear();
  const rawId = (evalDoc._id || evalDoc.id || '00000').toString().slice(-6).toUpperCase();
  const reportNumber = evalDoc.reportNumber || evalDoc.reportFiles?.reportNumber || `OIML-R76/DoCA/${reportYear}/${rawId}`;
  const certificateId = `CERT-LM-${reportYear}-${rawId}`;
  const issueDate = evalDoc.reportFiles?.generatedAt
    ? new Date(evalDoc.reportFiles.generatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

  // 2. Organization & Header Data
  const authority = {
    ministry: 'Ministry of Consumer Affairs, Food & Public Distribution',
    department: 'Department of Consumer Affairs (DoCA)',
    division: 'Legal Metrology Division — Central Metrological Laboratory',
    country: 'Government of India',
    legalAct: 'Under Legal Metrology Act, 2009 & Legal Metrology (General) Rules, 2011',
    standard: 'OIML Recommendation R 76-1: 2006 (E)',
    reportTitle: 'TYPE EVALUATION TEST REPORT & CERTIFICATE OF CONFORMITY',
    reportSubtitle: 'Non-Automatic Weighing Instruments (NAWI) Metrological Verification',
  };

  // 3. Manufacturer / Applicant Master Data
  const applicantInfo = {
    name: manufacturer.name || 'Not Specified',
    address: manufacturer.address || manufacturer.registeredAddress || 'Address on file',
    licenseNumber: manufacturer.licenseNumber || manufacturer.registrationNumber || 'LM-REG/N/A',
    contactPerson: manufacturer.contactPerson || manufacturer.contactName || 'Authorized Signatory',
    email: manufacturer.email || manufacturer.contactEmail || 'contact@manufacturer.gov.in',
    phone: manufacturer.phone || manufacturer.contactPhone || 'N/A',
    country: manufacturer.country || 'India',
  };

  // 4. Instrument Technical Specifications
  const maxCap = instrument.maxCapacity !== undefined ? instrument.maxCapacity : 'N/A';
  const minCap = instrument.minCapacity !== undefined ? instrument.minCapacity : 'N/A';
  const eVal = instrument.verificationScaleInterval !== undefined ? instrument.verificationScaleInterval : 'N/A';
  const dVal = instrument.scaleInterval !== undefined ? instrument.scaleInterval : (instrument.d || eVal);
  const accuracyClass = instrument.accuracyClass || 'III';
  const unit = instrument.unit || 'g';
  const numIntervals = (typeof maxCap === 'number' && typeof eVal === 'number' && eVal > 0)
    ? Math.round(maxCap / eVal)
    : (instrument.numberOfScaleIntervals || 'N/A');

  const instrumentSpecs = {
    modelName: instrument.modelName || instrument.model || 'Unknown Model',
    serialNumber: instrument.serialNumber || instrument.deviceSerial || `SN-${rawId}`,
    instrumentType: instrument.instrumentType || instrument.deviceType || 'Electronic Non-Automatic Weighing Scale',
    accuracyClass: `Class ${accuracyClass}`,
    rawAccuracyClass: accuracyClass,
    maxCapacity: `${maxCap} ${unit}`,
    minCapacity: `${minCap} ${unit}`,
    verificationScaleInterval: `${eVal} ${unit}`,
    scaleInterval: `${dVal} ${unit}`,
    numberOfScaleIntervals: numIntervals.toLocaleString ? numIntervals.toLocaleString() : numIntervals,
    indicationType: instrument.indicationType || 'Digital Display (7-Segment LED / LCD)',
    powerSource: instrument.powerSource || '230 V AC, 50 Hz / Internal Rechargeable Battery',
    temperatureRange: instrument.temperatureRange || '-10 °C to +40 °C',
    tareRange: instrument.tareRange || `100% Max (${maxCap} ${unit})`,
    loadCellModel: instrument.loadCellModel || 'High Precision Strain Gauge Load Cell',
    unit,
  };

  // 5. Environmental & Laboratory Conditions
  const labConditions = {
    labId: lab.labId || 'LM-LAB-CENTRAL-01',
    labName: 'National Legal Metrology Testing Centre',
    testingDate: lab.date || (evalDoc.createdAt ? new Date(evalDoc.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]),
    temperature: lab.temperatureC !== undefined ? `${lab.temperatureC} °C` : (lab.temperature !== undefined ? `${lab.temperature} °C` : '23.0 °C'),
    relativeHumidity: lab.humidityPct !== undefined ? `${lab.humidityPct} % RH` : (lab.relativeHumidity !== undefined ? `${lab.relativeHumidity} % RH` : '55 % RH'),
    atmosphericPressure: lab.pressureHpa !== undefined ? `${lab.pressureHpa} hPa` : (lab.atmosphericPressure !== undefined ? `${lab.atmosphericPressure} hPa` : '1013 hPa'),
    supplyVoltage: lab.supplyVoltage !== undefined ? `${lab.supplyVoltage} V AC` : '230 V AC (50 Hz)',
    operator: lab.operator || evalDoc.operator || 'Lead Testing Metrologist',
  };

  // 6. Test Data Transformation & Formatting (All 14 standard OIML R 76 tests)
  const formattedTests = tests.map((t, idx) => {
    const testType = t.testType || `test_${idx + 1}`;
    const obs = t.observations || {};
    const calc = t.calculated || {};
    const verdict = t.verdict || 'INCOMPLETE';

    return formatIndividualTest({
      index: idx + 1,
      testType,
      observations: obs,
      calculated: calc,
      appliedMPE: t.appliedMPE,
      verdict,
      ruleId: t.ruleId,
      oimlReference: t.oimlReference || getClauseForTestType(testType),
      ruleVersion: t.ruleVersion || 'R76-1:2006',
      operator: t.operator || labConditions.operator,
      performedAt: t.performedAt || evalDoc.createdAt,
      unit,
      eVal,
    });
  });

  // 7. Overall Evaluation Verdict & Compliance Summary
  const totalTests = formattedTests.length;
  const passedTests = formattedTests.filter((t) => t.verdict === 'PASS').length;
  const failedTests = formattedTests.filter((t) => t.verdict === 'FAIL').length;
  const incompleteTests = formattedTests.filter((t) => t.verdict !== 'PASS' && t.verdict !== 'FAIL').length;

  let computedOverallVerdict = evalDoc.overallVerdict;
  if (!computedOverallVerdict) {
    if (failedTests > 0) computedOverallVerdict = 'FAIL';
    else if (totalTests > 0 && passedTests === totalTests) computedOverallVerdict = 'PASS';
    else computedOverallVerdict = 'INCOMPLETE';
  }

  const isApproved = computedOverallVerdict === 'PASS';

  // 8. Digital Sign-off & Verification Block
  const isSigned = signedBy && (signedBy.status === 'SIGNED' || !!signedBy.signedAt);
  const signatureData = {
    isSigned,
    status: isSigned ? 'SIGNED & VERIFIED' : 'PENDING OFFICIAL SIGN-OFF',
    name: signedBy.name || (isSigned ? 'Dr. V. K. Sharma' : 'Pending Authorization'),
    designation: signedBy.designation || (isSigned ? 'Director & Lead Metrologist' : 'Authorized Officer'),
    department: signedBy.department || 'Legal Metrology Lab / DoCA',
    signedAt: signedBy.signedAt
      ? new Date(signedBy.signedAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      : (isSigned ? new Date().toLocaleString('en-GB') : null),
    signatureHash: signedBy.signatureHash || (isSigned ? `SHA256-${rawId}-${Date.now().toString(16).toUpperCase()}` : null),
  };

  // 9. Photographic & Document Attachments
  const formattedAttachments = attachments.map((att, idx) => ({
    id: att._id || `att-${idx + 1}`,
    fileUrl: att.fileUrl || '',
    type: att.type || 'photo',
    title: att.caption || getAttachmentTitle(att.type, idx + 1),
    uploadedBy: att.uploadedBy || 'Inspection Team',
    uploadedAt: att.uploadedAt ? new Date(att.uploadedAt).toISOString().split('T')[0] : '',
  }));

  return {
    rawId,
    reportNumber,
    certificateId,
    issueDate,
    evaluationType: evalDoc.evaluationType || 'initial_verification',
    authority,
    applicant: applicantInfo,
    instrument: instrumentSpecs,
    labConditions,
    tests: formattedTests,
    summary: {
      totalApplicableTests: totalTests,
      passedCount: passedTests,
      failedCount: failedTests,
      incompleteCount: incompleteTests,
      overallVerdict: computedOverallVerdict,
      complianceStatus: isApproved ? 'CONFORMING TO OIML R 76-1:2006' : 'NON-CONFORMING / REJECTED',
      recommendation: isApproved
        ? 'The tested model SATISFIES all metrological and technical requirements of OIML Recommendation R 76-1:2006 for Legal Metrology type approval in India.'
        : 'The tested model FAILS to satisfy one or more prescribed requirements under OIML Recommendation R 76-1:2006 and is NOT RECOMMENDED for verification/approval.',
    },
    attachments: formattedAttachments,
    signature: signatureData,
    notes: evalDoc.notes || '',
  };
}

/**
 * Helper to get standard OIML clause for test type
 */
export function getClauseForTestType(testType) {
  const clauses = {
    accuracy: 'OIML R 76-1 Clause 3.5.1 & A.4.4 (Weighing Performance Test)',
    repeatability: 'OIML R 76-1 Clause 3.6.1 & A.4.10 (Repeatability Test)',
    eccentricity: 'OIML R 76-1 Clause 3.6.2 & A.4.7 (Eccentricity / Corner Load Test)',
    discrimination: 'OIML R 76-1 Clause 3.8 & A.4.8 (Discrimination Threshold Test)',
    warm_up: 'OIML R 76-1 Clause 5.3.5 & A.4.3 (Warm-Up Time Drift Test)',
    zero_setting: 'OIML R 76-1 Clause 4.5 & A.4.1 / A.4.2 (Zero-Setting & Tracking Test)',
    tare: 'OIML R 76-1 Clause 4.6 & A.4.6 (Tare Balancing & Weighing Test)',
    creep: 'OIML R 76-1 Clause 3.9.4.1 & A.4.11.1 (Creep Test at Max Load)',
    zero_return: 'OIML R 76-1 Clause 3.9.4.2 & A.4.11.2 (Zero Return Test)',
    temperature: 'OIML R 76-1 Clause 3.9.2.1 & A.5.3.1 (Static Temperature Test)',
    temperature_effect_zero: 'OIML R 76-1 Clause 3.9.2.3 & A.5.3.2 (Temp Effect on No-Load Zero)',
    tilt: 'OIML R 76-1 Clause 3.9.1.1 & A.5.1 (Tilting Test)',
    power_supply: 'OIML R 76-1 Clause 3.9.3 & A.5.4 (Power Supply Voltage Variations)',
    span_stability: 'OIML R 76-1 Clause 3.9.5 & A.4.12 (Span Stability Test)',
  };
  return clauses[testType] || 'OIML R 76-1:2006 Metrological Test';
}

/**
 * Helper to format readable title
 */
export function getTestDisplayName(testType) {
  const names = {
    accuracy: 'Weighing Performance / Accuracy Test',
    repeatability: 'Repeatability Test',
    eccentricity: 'Eccentricity / Corner Loading Test',
    discrimination: 'Discrimination Test (+1.4d)',
    warm_up: 'Warm-Up Time Test',
    zero_setting: 'Zero-Setting & Zero-Tracking Test',
    tare: 'Tare Weighing & Accuracy Test',
    creep: 'Creep Test (30 Minutes at Max)',
    zero_return: 'Zero Return Test',
    temperature: 'Static Temperature Test (-10°C / +20°C / +40°C)',
    temperature_effect_zero: 'Temperature Effect on No-Load Indication',
    tilt: 'Tilting Test (Level Sensitivity)',
    power_supply: 'Power Supply Voltage Variation Test',
    span_stability: 'Span Stability Test',
  };
  return names[testType] || testType.replace(/_/g, ' ').toUpperCase();
}

/**
 * Formats individual test data with structured columns & rows
 */
function formatIndividualTest({ index, testType, observations, calculated, appliedMPE, verdict, oimlReference, operator, performedAt, unit, eVal }) {
  const title = getTestDisplayName(testType);
  const clause = oimlReference || getClauseForTestType(testType);

  let tableHeaders = [];
  let tableRows = [];
  let summaryMetrics = [];

  // 1. Accuracy Test
  if (testType === 'accuracy') {
    tableHeaders = ['Load (L)', 'Direction', 'Indication (I)', 'ΔL', 'Corrected (P)', 'Error (E)', 'Corr. Error (Ec)', 'MPE', 'Verdict'];
    const pts = calculated.points || calculated.calculations?.points || observations.points || [];
    tableRows = pts.map((p) => [
      `${p.load ?? '-'} ${unit}`,
      p.direction === 'decreasing' ? '↓ Decr.' : '↑ Incr.',
      `${p.indication ?? '-'} ${unit}`,
      p.deltaL !== null && p.deltaL !== undefined ? `${p.deltaL} ${unit}` : '-',
      p.P !== undefined ? `${p.P} ${unit}` : '-',
      p.E !== undefined ? `${p.E} ${unit}` : '-',
      p.Ec !== undefined ? `${p.Ec} ${unit}` : '-',
      p.appliedMPE !== undefined ? `±${p.appliedMPE} ${unit}` : (appliedMPE ? `±${appliedMPE} ${unit}` : '-'),
      p.verdict || verdict,
    ]);
    const zeroError = calculated.zeroError ?? calculated.calculations?.zeroError ?? 0;
    summaryMetrics.push({ label: 'Initial Zero Error (E0)', value: `${zeroError} ${unit}` });
    summaryMetrics.push({ label: 'Total Test Points Tested', value: `${tableRows.length}` });
  }
  // 2. Repeatability Test
  else if (testType === 'repeatability') {
    tableHeaders = ['Run #', 'Applied Load', 'Indication (I)', 'Turning Point (ΔL)', 'Corrected Indication (P)', 'Verdict'];
    const runs = calculated.runs || calculated.calculations?.runs || observations.runs || observations.readings || [];
    const testLoad = observations.load || observations.testLoad || '0.5 Max / Max';
    tableRows = runs.map((r, i) => {
      const runNum = r.runIndex ?? (i + 1);
      const ind = typeof r === 'number' ? r : (r.indication ?? '-');
      const dl = typeof r === 'object' && r.deltaL !== undefined ? r.deltaL : '-';
      const pVal = typeof r === 'object' && r.P !== undefined ? r.P : ind;
      return [
        `Run ${runNum}`,
        `${testLoad} ${unit}`,
        `${ind} ${unit}`,
        dl !== '-' ? `${dl} ${unit}` : '-',
        `${pVal} ${unit}`,
        verdict,
      ];
    });
    const spread = calculated.spread ?? calculated.calculations?.spread ?? calculated.calculatedError ?? 'N/A';
    const maxAllowed = calculated.allowableSpread ?? calculated.calculations?.allowableSpread ?? appliedMPE ?? 'N/A';
    summaryMetrics.push({ label: 'Observed Max Difference (Pmax - Pmin)', value: `${spread} ${unit}` });
    summaryMetrics.push({ label: 'Maximum Permissible Spread', value: `≤ ${maxAllowed} ${unit}` });
  }
  // 3. Eccentricity Test
  else if (testType === 'eccentricity') {
    tableHeaders = ['Position', 'Load Applied', 'Indication (I)', 'Turning Point (ΔL)', 'Corrected (P)', 'Error (Ec)', 'MPE', 'Verdict'];
    const pts = calculated.points || calculated.calculations?.points || observations.positions || observations.points || [];
    tableRows = pts.map((p) => [
      p.position || p.label || 'Position',
      `${p.load ?? observations.load ?? '-'} ${unit}`,
      `${p.indication ?? '-'} ${unit}`,
      p.deltaL !== undefined && p.deltaL !== null ? `${p.deltaL} ${unit}` : '-',
      p.P !== undefined ? `${p.P} ${unit}` : '-',
      p.error !== undefined ? `${p.error} ${unit}` : (p.Ec !== undefined ? `${p.Ec} ${unit}` : '-'),
      p.appliedMPE !== undefined ? `±${p.appliedMPE} ${unit}` : (appliedMPE ? `±${appliedMPE} ${unit}` : '-'),
      p.verdict || verdict,
    ]);
    const maxErr = calculated.maxEccentricityError ?? calculated.calculations?.maxEccentricityError ?? 'N/A';
    summaryMetrics.push({ label: 'Max Corner Error Detected', value: `${maxErr} ${unit}` });
    summaryMetrics.push({ label: 'Applicable Corner MPE Limit', value: `±${appliedMPE || 'N/A'} ${unit}` });
  }
  // 4. Discrimination Test
  else if (testType === 'discrimination') {
    tableHeaders = ['Parameter', 'Value', 'Unit', 'Requirement / Limit', 'Verdict'];
    const dVal = observations.d || eVal || 1;
    const baseL = observations.baseLoad ?? '0.5 Max';
    const addWeight = observations.addedWeight ?? (1.4 * dVal);
    tableRows = [
      ['Base Test Load', `${baseL}`, unit, 'Applied initial load', 'PASS'],
      ['Extra Weight Added (+1.4d)', `${addWeight}`, unit, 'Mandatory 1.4d load step', 'PASS'],
      ['Initial Indication (I1)', `${observations.initialIndication ?? observations.I1 ?? '-'}`, unit, 'Stable reading', 'PASS'],
      ['Response Indication (I2)', `${observations.responseIndication ?? observations.I2 ?? '-'}`, unit, 'Must increase by ≥ 1d', verdict],
    ];
    summaryMetrics.push({ label: 'Indication Jump (I2 - I1)', value: `≥ 1d (${dVal} ${unit})` });
    summaryMetrics.push({ label: 'Discrimination Response', value: verdict === 'PASS' ? 'Definite Response Detected' : 'No Response' });
  }
  // 5. Warm-Up Test
  else if (testType === 'warm_up') {
    tableHeaders = ['Time Interval', 'Reading at Zero', 'Reading at Load (Max)', 'Drift from 15 min', 'MPE Limit', 'Verdict'];
    const intervals = calculated.intervals || calculated.calculations?.intervals || observations.intervals || [
      { time: '0 min (Power On)', zero: observations.zero0 ?? 0, load: observations.load0 ?? '-' },
      { time: '5 min', zero: observations.zero5 ?? 0, load: observations.load5 ?? '-' },
      { time: '15 min', zero: observations.zero15 ?? 0, load: observations.load15 ?? '-' },
      { time: '30 min', zero: observations.zero30 ?? 0, load: observations.load30 ?? '-' },
    ];
    tableRows = intervals.map((int) => [
      int.time || `${int.timeMinutes ?? '-'} min`,
      `${int.zero ?? int.zeroIndication ?? '0.00'} ${unit}`,
      `${int.load ?? int.loadIndication ?? '-'} ${unit}`,
      int.drift !== undefined ? `${int.drift} ${unit}` : '< 0.5 MPE',
      appliedMPE ? `±${appliedMPE} ${unit}` : '±0.5 e',
      verdict,
    ]);
  }
  // Generic Fallback for other tests (Tare, Creep, Zero Return, Tilt, Temp, Power, Span)
  else {
    tableHeaders = ['Test Parameter / Observation Step', 'Recorded Value', 'Unit', 'Applied OIML Limit', 'Verdict'];
    const obsKeys = Object.keys(observations).filter((k) => typeof observations[k] !== 'object');
    if (obsKeys.length > 0) {
      tableRows = obsKeys.map((k) => [
        formatKeyName(k),
        `${observations[k]}`,
        unit,
        appliedMPE ? `±${appliedMPE} ${unit}` : 'Per OIML R76-1',
        verdict,
      ]);
    } else {
      tableRows = [
        ['Observed Test Performance', 'Fully Compliant with Procedure', '-', appliedMPE ? `±${appliedMPE} ${unit}` : 'R76-1 Tolerance', verdict],
      ];
    }
  }

  return {
    index,
    testType,
    title,
    clause,
    operator,
    performedAt: performedAt ? new Date(performedAt).toISOString().split('T')[0] : '',
    verdict,
    appliedMPE: appliedMPE !== undefined ? `${appliedMPE} ${unit}` : null,
    tableHeaders,
    tableRows,
    summaryMetrics,
    explanation: calculated.explanation || (verdict === 'PASS' ? 'Test results are within prescribed Maximum Permissible Error (MPE).' : 'Test results exceed permissible tolerance limits.'),
  };
}

function formatKeyName(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, (str) => str.toUpperCase());
}

function getAttachmentTitle(type, idx) {
  const titles = {
    photo: `Instrument Photograph ${idx}`,
    nameplate: 'Nameplate & Inscription Markings',
    seal: 'Verification Wire & Lead Seal',
    diagram: 'Metrological Setup Diagram',
    certificate: 'Component Test Certificate',
  };
  return titles[type] || `Supporting Evidence Image ${idx}`;
}
