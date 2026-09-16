import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

/**
 * PDF Report Generator for OIML R-76 Type Evaluation Certificate & Test Report
 * Generates certificate-grade, multi-page vector PDF documents using PDFKit.
 */

// Color Palette for Official Government Metrology Certificate
const COLORS = {
  primaryNavy: '#0F2744',
  secondaryNavy: '#1E3A8A',
  headerBg: '#1E293B',
  subtleBg: '#F8FAFC',
  zebraBg: '#F1F5F9',
  borderDark: '#CBD5E1',
  borderLight: '#E2E8F0',
  textMain: '#0F172A',
  textMuted: '#475569',
  goldAccent: '#B45309',
  passGreen: '#047857',
  passGreenBg: '#D1FAE5',
  failRed: '#B91C1C',
  failRedBg: '#FEE2E2',
  white: '#FFFFFF',
};

/**
 * Generates official PDF report and returns a Buffer (and optionally writes to filePath)
 */
export async function generatePdfReport(reportData, outputPath = null) {
  return new Promise((resolve, reject) => {
    try {
      // Ensure target directory exists if outputPath provided
      if (outputPath) {
        const dir = path.dirname(outputPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
      }

      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 36, bottom: 44, left: 36, right: 36 },
        bufferPages: true,
        info: {
          Title: `OIML R-76 Test Report - ${reportData.reportNumber}`,
          Author: 'Legal Metrology Division, Department of Consumer Affairs',
          Subject: `NAWI Type Approval Report for ${reportData.instrument.modelName}`,
          Keywords: 'OIML R76, NAWI, Legal Metrology, Type Evaluation, Test Report',
          CreationDate: new Date(),
        },
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers);
        if (outputPath) {
          fs.writeFileSync(outputPath, pdfBuffer);
        }
        resolve(pdfBuffer);
      });
      doc.on('error', (err) => reject(err));

      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - 72; // 595.28 - 72 = 523.28

      // =========================================================================
      // PAGE 1: OFFICIAL COVER & CERTIFICATE OF CONFORMITY
      // =========================================================================
      renderOfficialHeader(doc, reportData, contentWidth);
      renderCertificateBanner(doc, reportData, contentWidth);
      renderManufacturerAndInstrumentSpecs(doc, reportData, contentWidth);
      renderLabConditions(doc, reportData, contentWidth);
      renderExecutiveSummary(doc, reportData, contentWidth);
      renderSignatureBlock(doc, reportData, contentWidth);

      // =========================================================================
      // PAGE 2+: DETAILED TEST-BY-TEST OBSERVATIONS & CALCULATIONS
      // =========================================================================
      doc.addPage();
      renderDetailedTestsSection(doc, reportData, contentWidth);

      // =========================================================================
      // ATTACHMENTS & PHOTOGRAPHIC EVIDENCE SECTION (IF ANY)
      // =========================================================================
      if (reportData.attachments && reportData.attachments.length > 0) {
        doc.addPage();
        renderAttachmentsSection(doc, reportData, contentWidth);
      }

      // =========================================================================
      // DYNAMIC NUMBERING & OFFICIAL FOOTERS ON ALL PAGES
      // =========================================================================
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        renderPageFooter(doc, reportData, i + 1, range.count, contentWidth);
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * 1. Official Government Header & Emblem Block
 */
function renderOfficialHeader(doc, data, width) {
  const startX = 36;
  const startY = 36;

  // Header Box with Navy Bar Accent
  doc.rect(startX, startY, width, 68).fill(COLORS.subtleBg);
  doc.rect(startX, startY, 5, 68).fill(COLORS.primaryNavy);
  doc.rect(startX, startY, width, 68).stroke(COLORS.borderDark);

  // Top National Authority Text
  doc
    .fillColor(COLORS.primaryNavy)
    .font('Helvetica-Bold')
    .fontSize(10)
    .text(data.authority.country.toUpperCase(), startX + 16, startY + 8, { width: width - 32, align: 'center' });

  doc
    .fillColor(COLORS.textMain)
    .font('Helvetica-Bold')
    .fontSize(10)
    .text(data.authority.ministry, startX + 16, startY + 21, { width: width - 32, align: 'center' });

  doc
    .fillColor(COLORS.secondaryNavy)
    .font('Helvetica')
    .fontSize(8.5)
    .text(data.authority.department + ' — ' + data.authority.division, startX + 16, startY + 34, { width: width - 32, align: 'center' });

  doc
    .fillColor(COLORS.textMuted)
    .fontSize(7.5)
    .font('Helvetica-Oblique')
    .text(data.authority.legalAct, startX + 16, startY + 49, { width: width - 32, align: 'center' });

  doc.y = startY + 76;
}

/**
 * 2. Certificate Identification Banner
 */
function renderCertificateBanner(doc, data, width) {
  const startX = 36;
  const bannerY = doc.y;

  // Title Box
  doc.rect(startX, bannerY, width, 24).fill(COLORS.primaryNavy);
  doc
    .fillColor(COLORS.white)
    .font('Helvetica-Bold')
    .fontSize(10)
    .text(data.authority.reportTitle, startX, bannerY + 6, { width, align: 'center' });

  // Metadata Grid Bar
  const metaY = bannerY + 24;
  doc.rect(startX, metaY, width, 20).fill(COLORS.zebraBg);
  doc.rect(startX, metaY, width, 20).stroke(COLORS.borderDark);

  const colW = width / 3;
  doc.fontSize(7.5).fillColor(COLORS.textMain);

  // Col 1: Report No
  doc.font('Helvetica-Bold').text('Report No: ', startX + 8, metaY + 5, { continued: true });
  doc.font('Helvetica').text(data.reportNumber);

  // Col 2: Standard
  doc.font('Helvetica-Bold').text('Standard: ', startX + colW + 8, metaY + 5, { continued: true });
  doc.font('Helvetica').text('OIML R 76-1:2006');

  // Col 3: Date
  doc.font('Helvetica-Bold').text('Date of Issue: ', startX + colW * 2 + 8, metaY + 5, { continued: true });
  doc.font('Helvetica').text(data.issueDate);

  doc.y = metaY + 28;
}

/**
 * 3. Manufacturer Info & Instrument Specifications
 */
function renderManufacturerAndInstrumentSpecs(doc, data, width) {
  const startX = 36;
  let curY = doc.y;

  // Section Heading
  renderSectionHeader(doc, '1. APPLICANT / MANUFACTURER DETAILS & INSTRUMENT SPECIFICATIONS', startX, curY, width);
  curY = doc.y;

  const halfW = (width - 8) / 2;

  // Left Card: Manufacturer
  doc.rect(startX, curY, halfW, 96).fill(COLORS.subtleBg);
  doc.rect(startX, curY, halfW, 96).stroke(COLORS.borderLight);
  doc.rect(startX, curY, halfW, 16).fill(COLORS.zebraBg);
  doc.rect(startX, curY, halfW, 16).stroke(COLORS.borderLight);
  doc.fillColor(COLORS.primaryNavy).font('Helvetica-Bold').fontSize(7.5).text('MANUFACTURER / APPLICANT DATA', startX + 6, curY + 4);

  let mY = curY + 20;
  renderKeyValue(doc, 'Company Name:', data.applicant.name, startX + 6, mY, halfW - 12);
  mY += 14;
  renderKeyValue(doc, 'Address:', data.applicant.address, startX + 6, mY, halfW - 12);
  mY += 24;
  renderKeyValue(doc, 'License / Reg No:', data.applicant.licenseNumber, startX + 6, mY, halfW - 12);
  mY += 14;
  renderKeyValue(doc, 'Contact / Email:', `${data.applicant.contactPerson} (${data.applicant.email})`, startX + 6, mY, halfW - 12);

  // Right Card: Instrument Metrological Data
  const rightX = startX + halfW + 8;
  doc.rect(rightX, curY, halfW, 96).fill(COLORS.subtleBg);
  doc.rect(rightX, curY, halfW, 96).stroke(COLORS.borderLight);
  doc.rect(rightX, curY, halfW, 16).fill(COLORS.zebraBg);
  doc.rect(rightX, curY, halfW, 16).stroke(COLORS.borderLight);
  doc.fillColor(COLORS.primaryNavy).font('Helvetica-Bold').fontSize(7.5).text('METROLOGICAL CHARACTERISTICS', rightX + 6, curY + 4);

  let iY = curY + 20;
  renderKeyValue(doc, 'Model / Serial:', `${data.instrument.modelName} [${data.instrument.serialNumber}]`, rightX + 6, iY, halfW - 12);
  iY += 14;
  renderKeyValue(doc, 'Accuracy Class:', `${data.instrument.accuracyClass} (n = ${data.instrument.numberOfScaleIntervals})`, rightX + 6, iY, halfW - 12);
  iY += 14;
  renderKeyValue(doc, 'Capacity (Max / Min):', `Max: ${data.instrument.maxCapacity} | Min: ${data.instrument.minCapacity}`, rightX + 6, iY, halfW - 12);
  iY += 14;
  renderKeyValue(doc, 'Scale Intervals (e / d):', `e = ${data.instrument.verificationScaleInterval} | d = ${data.instrument.scaleInterval}`, rightX + 6, iY, halfW - 12);
  iY += 14;
  renderKeyValue(doc, 'Power Supply:', data.instrument.powerSource, rightX + 6, iY, halfW - 12);

  doc.y = curY + 104;
}

/**
 * 4. Laboratory Conditions Table
 */
function renderLabConditions(doc, data, width) {
  const startX = 36;
  let curY = doc.y;

  renderSectionHeader(doc, '2. LABORATORY & ENVIRONMENTAL TESTING CONDITIONS', startX, curY, width);
  curY = doc.y;

  const colW = width / 4;
  const rowH = 26;

  doc.rect(startX, curY, width, rowH).fill(COLORS.subtleBg);
  doc.rect(startX, curY, width, rowH).stroke(COLORS.borderDark);

  renderLabCell(doc, 'Ambient Temperature', data.labConditions.temperature, startX, curY, colW);
  renderLabCell(doc, 'Relative Humidity', data.labConditions.relativeHumidity, startX + colW, curY, colW);
  renderLabCell(doc, 'Atmospheric Pressure', data.labConditions.atmosphericPressure, startX + colW * 2, curY, colW);
  renderLabCell(doc, 'Supply Voltage', data.labConditions.supplyVoltage, startX + colW * 3, curY, colW);

  doc.y = curY + rowH + 8;
}

function renderLabCell(doc, label, value, x, y, w) {
  doc.fontSize(6.5).font('Helvetica-Bold').fillColor(COLORS.textMuted).text(label.toUpperCase(), x + 4, y + 4, { width: w - 8, align: 'center' });
  doc.fontSize(8.5).font('Helvetica-Bold').fillColor(COLORS.primaryNavy).text(value, x + 4, y + 14, { width: w - 8, align: 'center' });
}

/**
 * 5. Executive Conformity Summary
 */
function renderExecutiveSummary(doc, data, width) {
  const startX = 36;
  let curY = doc.y;

  renderSectionHeader(doc, '3. OVERALL COMPLIANCE EVALUATION & VERDICT', startX, curY, width);
  curY = doc.y;

  const isPass = data.summary.overallVerdict === 'PASS';
  const boxBg = isPass ? COLORS.passGreenBg : COLORS.failRedBg;
  const boxBorder = isPass ? COLORS.passGreen : COLORS.failRed;
  const textCol = isPass ? COLORS.passGreen : COLORS.failRed;

  const boxH = 50;
  doc.rect(startX, curY, width, boxH).fill(boxBg);
  doc.rect(startX, curY, width, boxH).stroke(boxBorder);

  // Left side: stats
  doc.fontSize(8).font('Helvetica-Bold').fillColor(COLORS.primaryNavy).text('Tests Executed:', startX + 12, curY + 8, { continued: true });
  doc.font('Helvetica').text(` ${data.summary.totalApplicableTests} Total  |  `);
  doc.font('Helvetica-Bold').fillColor(COLORS.passGreen).text('Passed: ', { continued: true });
  doc.font('Helvetica').text(`${data.summary.passedCount}  |  `);
  doc.font('Helvetica-Bold').fillColor(COLORS.failRed).text('Failed: ', { continued: true });
  doc.font('Helvetica').text(`${data.summary.failedCount}`);

  doc.fontSize(7.5).font('Helvetica').fillColor(COLORS.textMain).text(data.summary.recommendation, startX + 12, curY + 22, { width: width - 150 });

  // Right side: big verdict badge
  const badgeW = 120;
  const badgeX = startX + width - badgeW - 12;
  const badgeY = curY + 8;
  doc.rect(badgeX, badgeY, badgeW, 34).fill(textCol);
  doc.fontSize(11).font('Helvetica-Bold').fillColor(COLORS.white).text(data.summary.overallVerdict === 'PASS' ? 'VERDICT: PASS' : 'VERDICT: FAIL', badgeX, badgeY + 6, { width: badgeW, align: 'center' });
  doc.fontSize(6.5).font('Helvetica').fillColor(COLORS.white).text(data.summary.overallVerdict === 'PASS' ? 'OIML R-76 COMPLIANT' : 'NON-COMPLIANT', badgeX, badgeY + 20, { width: badgeW, align: 'center' });

  doc.y = curY + boxH + 10;
}

/**
 * 6. Conditional Signature Block (Page 1 bottom)
 */
function renderSignatureBlock(doc, data, width) {
  const startX = 36;
  const sigY = doc.y;
  const sigH = 64;

  doc.rect(startX, sigY, width, sigH).fill(COLORS.subtleBg);
  doc.rect(startX, sigY, width, sigH).stroke(COLORS.borderDark);

  const halfW = (width - 12) / 2;

  // Left: Testing Officer
  doc.fontSize(7).font('Helvetica-Bold').fillColor(COLORS.textMuted).text('TESTING OFFICER / METROLOGIST', startX + 8, sigY + 6);
  doc.fontSize(8).font('Helvetica').fillColor(COLORS.textMain).text(`Operator: ${data.labConditions.operator}`, startX + 8, sigY + 18);
  doc.text(`Lab Facility: ${data.labConditions.labId}`, startX + 8, sigY + 30);
  doc.text(`Test Date: ${data.labConditions.testingDate}`, startX + 8, sigY + 42);

  // Right: Conditional Sign-off Box
  const rX = startX + halfW + 12;
  const isSigned = data.signature.isSigned;

  if (isSigned) {
    doc.fontSize(7).font('Helvetica-Bold').fillColor(COLORS.passGreen).text('DIGITALLY SIGNED & VERIFIED BY CERTIFYING AUTHORITY', rX, sigY + 6);
    doc.fontSize(8.5).font('Helvetica-Bold').fillColor(COLORS.primaryNavy).text(data.signature.name, rX, sigY + 18);
    doc.fontSize(7.5).font('Helvetica').fillColor(COLORS.textMuted).text(`${data.signature.designation} (${data.signature.department})`, rX, sigY + 30);
    doc.fontSize(6.5).font('Helvetica-Oblique').fillColor(COLORS.textMuted).text(`Signed on: ${data.signature.signedAt} | Hash: ${data.signature.signatureHash}`, rX, sigY + 44);
  } else {
    doc.fontSize(7).font('Helvetica-Bold').fillColor(COLORS.goldAccent).text('OFFICIAL CERTIFICATION & SIGN-OFF (PENDING)', rX, sigY + 6);
    doc.fontSize(7.5).font('Helvetica-Oblique').fillColor(COLORS.textMuted).text('This report is an electronically generated test summary awaiting formal sign-off from designated Legal Metrology Director.', rX, sigY + 18, { width: halfW - 8 });
    doc.rect(rX + halfW - 90, sigY + 38, 80, 20).stroke(COLORS.borderDark);
    doc.fontSize(6.5).font('Helvetica').fillColor(COLORS.textMuted).text('Signature / Seal', rX + halfW - 90, sigY + 44, { width: 80, align: 'center' });
  }

  doc.y = sigY + sigH + 10;
}

/**
 * 7. Detailed Test-by-Test Results (Multi-page)
 */
function renderDetailedTestsSection(doc, data, width) {
  const startX = 36;
  doc.y = 36;

  renderSectionHeader(doc, '4. DETAILED METROLOGICAL TEST OBSERVATIONS & VERDICTS (ALL EXECUTED TESTS)', startX, doc.y, width);

  data.tests.forEach((test, idx) => {
    checkPageBreak(doc, 110, width);

    let curY = doc.y + 4;

    // Test Sub-header Bar
    const isPass = test.verdict === 'PASS';
    const badgeColor = isPass ? COLORS.passGreen : COLORS.failRed;

    doc.rect(startX, curY, width, 18).fill(COLORS.primaryNavy);
    doc.fontSize(8).font('Helvetica-Bold').fillColor(COLORS.white).text(`${idx + 1}. ${test.title.toUpperCase()}`, startX + 8, curY + 4, { width: width - 90 });

    // Verdict Tag
    doc.rect(startX + width - 75, curY + 2, 70, 14).fill(badgeColor);
    doc.fontSize(7).font('Helvetica-Bold').fillColor(COLORS.white).text(test.verdict, startX + width - 75, curY + 5, { width: 70, align: 'center' });

    // Clause & Operator subtitle
    curY += 18;
    doc.rect(startX, curY, width, 14).fill(COLORS.subtleBg);
    doc.rect(startX, curY, width, 14).stroke(COLORS.borderLight);
    doc.fontSize(6.5).font('Helvetica-Oblique').fillColor(COLORS.textMuted).text(`Reference: ${test.clause}`, startX + 6, curY + 3);
    doc.text(`Operator: ${test.operator}`, startX + width - 150, curY + 3, { width: 144, align: 'right' });

    curY += 14;
    doc.y = curY;

    // Render Data Table
    renderDataTable(doc, test.tableHeaders, test.tableRows, startX, width);

    // Summary Metrics & Explanation
    if (test.summaryMetrics && test.summaryMetrics.length > 0) {
      checkPageBreak(doc, 24, width);
      const smY = doc.y + 2;
      doc.rect(startX, smY, width, 16).fill(COLORS.zebraBg);
      doc.rect(startX, smY, width, 16).stroke(COLORS.borderLight);
      
      let smText = test.summaryMetrics.map((m) => `${m.label}: ${m.value}`).join('  |  ');
      doc.fontSize(7).font('Helvetica-Bold').fillColor(COLORS.primaryNavy).text(smText, startX + 6, smY + 4, { width: width - 12 });
      doc.y = smY + 18;
    }

    // Explanation Note
    if (test.explanation) {
      checkPageBreak(doc, 18, width);
      doc.fontSize(6.5).font('Helvetica').fillColor(COLORS.textMuted).text(`Evaluation Remark: ${test.explanation}`, startX + 6, doc.y + 2, { width: width - 12 });
      doc.y += 8;
    }

    doc.y += 6;
  });
}

/**
 * Generic Table Renderer with Border Grid & Formatting
 */
function renderDataTable(doc, headers, rows, startX, totalWidth) {
  if (!headers || headers.length === 0 || !rows || rows.length === 0) {
    doc.fontSize(7).font('Helvetica-Oblique').fillColor(COLORS.textMuted).text('No discrete observation rows recorded.', startX + 8, doc.y + 4);
    doc.y += 14;
    return;
  }

  const numCols = headers.length;
  const colWidth = totalWidth / numCols;
  const rowHeight = 15;

  let curY = doc.y;

  // Header Row
  checkPageBreak(doc, rowHeight * 2, totalWidth);
  curY = doc.y;
  doc.rect(startX, curY, totalWidth, rowHeight).fill(COLORS.headerBg);

  headers.forEach((h, i) => {
    doc.fontSize(6.5).font('Helvetica-Bold').fillColor(COLORS.white).text(h, startX + i * colWidth + 2, curY + 4, { width: colWidth - 4, align: 'center' });
  });

  curY += rowHeight;

  // Data Rows
  rows.forEach((row, rIdx) => {
    checkPageBreak(doc, rowHeight, totalWidth);
    curY = doc.y;
    const bg = rIdx % 2 === 0 ? COLORS.white : COLORS.zebraBg;

    doc.rect(startX, curY, totalWidth, rowHeight).fill(bg);
    doc.rect(startX, curY, totalWidth, rowHeight).stroke(COLORS.borderLight);

    // Draw vertical column separators
    for (let c = 1; c < numCols; c++) {
      doc.moveTo(startX + c * colWidth, curY).lineTo(startX + c * colWidth, curY + rowHeight).stroke(COLORS.borderLight);
    }

    row.forEach((cell, cIdx) => {
      const cellText = `${cell ?? '-'}`;
      let cellColor = COLORS.textMain;
      let cellFont = 'Helvetica';

      if (cellText === 'PASS') {
        cellColor = COLORS.passGreen;
        cellFont = 'Helvetica-Bold';
      } else if (cellText === 'FAIL') {
        cellColor = COLORS.failRed;
        cellFont = 'Helvetica-Bold';
      }

      doc.fontSize(6.5).font(cellFont).fillColor(cellColor).text(cellText, startX + cIdx * colWidth + 2, curY + 4, { width: colWidth - 4, align: 'center' });
    });

    curY += rowHeight;
    doc.y = curY;
  });
}

/**
 * 8. Attachments & Photographic Markings
 */
function renderAttachmentsSection(doc, data, width) {
  const startX = 36;
  doc.y = 36;

  renderSectionHeader(doc, '5. INSTRUMENT PHOTOGRAPHS, NAMEPLATE MARKINGS & SEALS', startX, doc.y, width);

  const attachments = data.attachments || [];
  const cardW = (width - 12) / 2;
  const cardH = 140;

  attachments.forEach((att, idx) => {
    checkPageBreak(doc, cardH + 10, width);

    const isLeft = idx % 2 === 0;
    const cardX = isLeft ? startX : startX + cardW + 12;
    const cardY = isLeft ? doc.y : doc.y - cardH - 10;

    doc.rect(cardX, cardY, cardW, cardH).fill(COLORS.subtleBg);
    doc.rect(cardX, cardY, cardW, cardH).stroke(COLORS.borderDark);

    // Title bar
    doc.rect(cardX, cardY, cardW, 16).fill(COLORS.zebraBg);
    doc.fontSize(7).font('Helvetica-Bold').fillColor(COLORS.primaryNavy).text(`${idx + 1}. ${att.title}`, cardX + 6, cardY + 4, { width: cardW - 12 });

    // Embedded image rendering or simulated camera frame
    const imgAreaX = cardX + 8;
    const imgAreaY = cardY + 22;
    const imgAreaW = cardW - 16;
    const imgAreaH = 96;

    let imageRendered = false;
    if (att.fileUrl && fs.existsSync(att.fileUrl)) {
      try {
        doc.image(att.fileUrl, imgAreaX, imgAreaY, { fit: [imgAreaW, imgAreaH], align: 'center', valign: 'center' });
        imageRendered = true;
      } catch {
        imageRendered = false;
      }
    }

    if (!imageRendered) {
      doc.rect(imgAreaX, imgAreaY, imgAreaW, imgAreaH).fill(COLORS.white);
      doc.rect(imgAreaX, imgAreaY, imgAreaW, imgAreaH).stroke(COLORS.borderLight);
      doc.fontSize(7.5).font('Helvetica-Bold').fillColor(COLORS.textMuted).text('[ OFFICIAL PHOTOGRAPHIC EVIDENCE ]', imgAreaX, imgAreaY + 36, { width: imgAreaW, align: 'center' });
      doc.fontSize(6.5).font('Helvetica').fillColor(COLORS.textMuted).text(`Type: ${att.type.toUpperCase()} | Uploaded by: ${att.uploadedBy}`, imgAreaX, imgAreaY + 50, { width: imgAreaW, align: 'center' });
    }

    // Caption footer
    doc.fontSize(6).font('Helvetica-Oblique').fillColor(COLORS.textMuted).text(`Verification Record ID: ${att.id} | Date: ${att.uploadedAt}`, cardX + 6, cardY + cardH - 14, { width: cardW - 12 });

    if (!isLeft || idx === attachments.length - 1) {
      doc.y = cardY + cardH + 10;
    }
  });
}

/**
 * 9. Page Footer (Page X of Y & Legal Notice)
 */
function renderPageFooter(doc, data, pageNum, totalPages, width) {
  const startX = 36;
  const pageHeight = doc.page.height;
  const footerY = pageHeight - 34;

  doc.moveTo(startX, footerY).lineTo(startX + width, footerY).stroke(COLORS.borderDark);

  doc.fontSize(6.5).font('Helvetica-Bold').fillColor(COLORS.primaryNavy).text(`Report No: ${data.reportNumber}`, startX, footerY + 5);

  doc.font('Helvetica-Oblique').fillColor(COLORS.textMuted).text('Department of Consumer Affairs, Legal Metrology Division — Official Type Approval Record', startX, footerY + 14);

  doc.font('Helvetica-Bold').fillColor(COLORS.primaryNavy).text(`Page ${pageNum} of ${totalPages}`, startX + width - 100, footerY + 5, { width: 100, align: 'right' });
}

/**
 * Helpers
 */
function renderSectionHeader(doc, title, x, y, width) {
  doc.rect(x, y, width, 16).fill(COLORS.secondaryNavy);
  doc.fontSize(7.5).font('Helvetica-Bold').fillColor(COLORS.white).text(title, x + 6, y + 4, { width: width - 12 });
  doc.y = y + 20;
}

function renderKeyValue(doc, label, value, x, y, maxW) {
  doc.fontSize(7).font('Helvetica-Bold').fillColor(COLORS.textMain).text(label, x, y, { width: 95 });
  doc.font('Helvetica').fillColor(COLORS.textMuted).text(`${value ?? 'N/A'}`, x + 98, y, { width: maxW - 98 });
}

function checkPageBreak(doc, neededHeight, width) {
  const pageHeight = doc.page.height;
  const currentY = doc.y;
  if (currentY + neededHeight > pageHeight - 50) {
    doc.addPage();
    doc.y = 36;
  }
}
