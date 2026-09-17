import {
  Document,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  Header,
  Footer,
  PageNumber,
  Packer,
} from 'docx';
import fs from 'fs';
import path from 'path';

/**
 * MS Word (.docx) Report Generator for OIML R-76 Type Evaluation Certificate
 * Generates ECMA-376 OOXML compliant Word documents with structured tables and official styling.
 * Guarantees zero-drift parity with the PDF generator.
 */

// Color Constants matching PDF export
const DOCX_COLORS = {
  primaryNavy: '0F2744',
  secondaryNavy: '1E3A8A',
  headerBg: '1E293B',
  subtleBg: 'F8FAFC',
  zebraBg: 'F1F5F9',
  borderDark: 'CBD5E1',
  borderLight: 'E2E8F0',
  textMain: '0F172A',
  textMuted: '475569',
  goldAccent: 'B45309',
  passGreen: '047857',
  passGreenBg: 'D1FAE5',
  failRed: 'B91C1C',
  failRedBg: 'FEE2E2',
  white: 'FFFFFF',
};

const TABLE_BORDER_STYLE = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: DOCX_COLORS.borderDark,
};

const CELL_BORDERS = {
  top: TABLE_BORDER_STYLE,
  bottom: TABLE_BORDER_STYLE,
  left: TABLE_BORDER_STYLE,
  right: TABLE_BORDER_STYLE,
};

/**
 * Generates official .docx report and returns a Buffer (and optionally writes to filePath)
 */
export async function generateDocxReport(reportData, outputPath = null) {
  if (outputPath) {
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 20, // 10pt
            color: DOCX_COLORS.textMain,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720, // 0.5 in
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `OIML R 76-1:2006 | Report No: ${reportData.reportNumber}`,
                    size: 16,
                    color: DOCX_COLORS.textMuted,
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.SPACE_BETWEEN,
                children: [
                  new TextRun({
                    text: 'Department of Consumer Affairs, Legal Metrology Division — Official Type Approval Record',
                    size: 15,
                    color: DOCX_COLORS.textMuted,
                  }),
                  new TextRun({
                    text: '   |   Page ',
                    size: 15,
                    color: DOCX_COLORS.textMuted,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 15,
                    bold: true,
                    color: DOCX_COLORS.primaryNavy,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // 1. Official National Authority Header Block
          buildOfficialHeaderBlock(reportData),
          new Paragraph({ spacing: { after: 120 } }),

          // 2. Certificate Title Banner
          buildCertificateTitleBanner(reportData),
          new Paragraph({ spacing: { after: 140 } }),

          // 3. Manufacturer Details & Metrological Specs Table
          buildSpecsSection(reportData),
          new Paragraph({ spacing: { after: 140 } }),

          // 4. Lab Environmental Conditions Table
          buildLabConditionsSection(reportData),
          new Paragraph({ spacing: { after: 140 } }),

          // 5. Overall Verdict & Executive Summary Box
          buildExecutiveSummaryBox(reportData),
          new Paragraph({ spacing: { after: 140 } }),

          // 6. Signature & Verification Block
          buildSignatureSection(reportData),
          new Paragraph({ spacing: { after: 200 }, pageBreakBefore: true }),

          // 7. Detailed Metrological Test-by-Test Results
          ...buildDetailedTestsSection(reportData),

          // 8. Photographic Attachments Section (if present)
          ...(reportData.attachments && reportData.attachments.length > 0
            ? buildAttachmentsSection(reportData)
            : []),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  if (outputPath) {
    fs.writeFileSync(outputPath, buffer);
  }
  return buffer;
}

/**
 * 1. Authority Header
 */
function buildOfficialHeaderBlock(data) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: CELL_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: DOCX_COLORS.subtleBg },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: data.authority.country.toUpperCase(),
                    bold: true,
                    size: 22,
                    color: DOCX_COLORS.primaryNavy,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: data.authority.ministry,
                    bold: true,
                    size: 20,
                    color: DOCX_COLORS.textMain,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: `${data.authority.department} — ${data.authority.division}`,
                    size: 18,
                    color: DOCX_COLORS.secondaryNavy,
                  }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: data.authority.legalAct,
                    size: 16,
                    italics: true,
                    color: DOCX_COLORS.textMuted,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

/**
 * 2. Certificate Title Banner
 */
function buildCertificateTitleBanner(data) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: CELL_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: DOCX_COLORS.primaryNavy },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: data.authority.reportTitle,
                    bold: true,
                    size: 22,
                    color: DOCX_COLORS.white,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: DOCX_COLORS.zebraBg },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: 'Report No: ', bold: true, size: 17, color: DOCX_COLORS.primaryNavy }),
                  new TextRun({ text: `${data.reportNumber}   |   `, size: 17 }),
                  new TextRun({ text: 'Standard: ', bold: true, size: 17, color: DOCX_COLORS.primaryNavy }),
                  new TextRun({ text: 'OIML R 76-1:2006 (E)   |   ', size: 17 }),
                  new TextRun({ text: 'Issue Date: ', bold: true, size: 17, color: DOCX_COLORS.primaryNavy }),
                  new TextRun({ text: data.issueDate, size: 17 }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

/**
 * 3. Manufacturer Details & Specifications Side-by-Side Table
 */
function buildSpecsSection(data) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: CELL_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: DOCX_COLORS.secondaryNavy },
            columnSpan: 2,
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: '1. APPLICANT / MANUFACTURER DETAILS & INSTRUMENT METROLOGICAL DATA',
                    bold: true,
                    size: 18,
                    color: DOCX_COLORS.white,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          // Left: Manufacturer
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            shading: { fill: DOCX_COLORS.subtleBg },
            children: [
              new Paragraph({
                children: [new TextRun({ text: 'MANUFACTURER INFORMATION', bold: true, size: 17, color: DOCX_COLORS.primaryNavy })],
              }),
              new Paragraph({ children: [new TextRun({ text: 'Company: ', bold: true, size: 16 }), new TextRun({ text: data.applicant.name, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: 'Address: ', bold: true, size: 16 }), new TextRun({ text: data.applicant.address, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: 'License / Reg: ', bold: true, size: 16 }), new TextRun({ text: data.applicant.licenseNumber, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: 'Contact / Email: ', bold: true, size: 16 }), new TextRun({ text: `${data.applicant.contactPerson} (${data.applicant.email})`, size: 16 })] }),
            ],
          }),
          // Right: Instrument Specs
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            shading: { fill: DOCX_COLORS.subtleBg },
            children: [
              new Paragraph({
                children: [new TextRun({ text: 'METROLOGICAL CHARACTERISTICS', bold: true, size: 17, color: DOCX_COLORS.primaryNavy })],
              }),
              new Paragraph({ children: [new TextRun({ text: 'Model / Serial: ', bold: true, size: 16 }), new TextRun({ text: `${data.instrument.modelName} [${data.instrument.serialNumber}]`, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: 'Accuracy Class: ', bold: true, size: 16 }), new TextRun({ text: `${data.instrument.accuracyClass} (n = ${data.instrument.numberOfScaleIntervals})`, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: 'Capacity (Max / Min): ', bold: true, size: 16 }), new TextRun({ text: `Max: ${data.instrument.maxCapacity} | Min: ${data.instrument.minCapacity}`, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: 'Intervals (e / d): ', bold: true, size: 16 }), new TextRun({ text: `e = ${data.instrument.verificationScaleInterval} | d = ${data.instrument.scaleInterval}`, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: 'Power Source: ', bold: true, size: 16 }), new TextRun({ text: data.instrument.powerSource, size: 16 })] }),
            ],
          }),
        ],
      }),
    ],
  });
}

/**
 * 4. Lab Conditions
 */
function buildLabConditionsSection(data) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: CELL_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: DOCX_COLORS.secondaryNavy },
            columnSpan: 4,
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: '2. LABORATORY & ENVIRONMENTAL TESTING CONDITIONS',
                    bold: true,
                    size: 18,
                    color: DOCX_COLORS.white,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          createLabConditionCell('Ambient Temperature', data.labConditions.temperature),
          createLabConditionCell('Relative Humidity', data.labConditions.relativeHumidity),
          createLabConditionCell('Atmospheric Pressure', data.labConditions.atmosphericPressure),
          createLabConditionCell('Supply Voltage', data.labConditions.supplyVoltage),
        ],
      }),
    ],
  });
}

function createLabConditionCell(title, val) {
  return new TableCell({
    width: { size: 25, type: WidthType.PERCENTAGE },
    shading: { fill: DOCX_COLORS.subtleBg },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: title.toUpperCase(), bold: true, size: 14, color: DOCX_COLORS.textMuted })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: `${val}`, bold: true, size: 18, color: DOCX_COLORS.primaryNavy })],
      }),
    ],
  });
}

/**
 * 5. Executive Summary
 */
function buildExecutiveSummaryBox(data) {
  const isPass = data.summary.overallVerdict === 'PASS';
  const fillBg = isPass ? DOCX_COLORS.passGreenBg : DOCX_COLORS.failRedBg;
  const badgeCol = isPass ? DOCX_COLORS.passGreen : DOCX_COLORS.failRed;

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: CELL_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: DOCX_COLORS.secondaryNavy },
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: '3. OVERALL COMPLIANCE EVALUATION & CERTIFICATE VERDICT',
                    bold: true,
                    size: 18,
                    color: DOCX_COLORS.white,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            shading: { fill: fillBg },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Evaluation Statistics: ', bold: true, size: 18, color: DOCX_COLORS.primaryNavy }),
                  new TextRun({ text: `${data.summary.totalApplicableTests} Tests Executed   |   ` }),
                  new TextRun({ text: `Passed: ${data.summary.passedCount}`, bold: true, color: DOCX_COLORS.passGreen }),
                  new TextRun({ text: '   |   ' }),
                  new TextRun({ text: `Failed: ${data.summary.failedCount}`, bold: true, color: DOCX_COLORS.failRed }),
                ],
              }),
              new Paragraph({
                spacing: { before: 60, after: 60 },
                children: [
                  new TextRun({
                    text: `FINAL VERDICT: ${data.summary.overallVerdict} — ${data.summary.complianceStatus}`,
                    bold: true,
                    size: 22,
                    color: badgeCol,
                  }),
                ],
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: data.summary.recommendation,
                    size: 16,
                    italics: true,
                    color: DOCX_COLORS.textMain,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

/**
 * 6. Signature Block
 */
function buildSignatureSection(data) {
  const isSigned = data.signature.isSigned;

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: CELL_BORDERS,
    rows: [
      new TableRow({
        children: [
          // Left: Testing Operator
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            shading: { fill: DOCX_COLORS.subtleBg },
            children: [
              new Paragraph({
                children: [new TextRun({ text: 'TESTING OFFICER / OPERATOR', bold: true, size: 16, color: DOCX_COLORS.textMuted })],
              }),
              new Paragraph({ children: [new TextRun({ text: `Operator: ${data.labConditions.operator}`, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: `Lab Facility: ${data.labConditions.labId}`, size: 16 })] }),
              new Paragraph({ children: [new TextRun({ text: `Test Date: ${data.labConditions.testingDate}`, size: 16 })] }),
            ],
          }),
          // Right: Official Certification Sign-off
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            shading: { fill: DOCX_COLORS.subtleBg },
            children: isSigned
              ? [
                  new Paragraph({
                    children: [new TextRun({ text: 'DIGITALLY SIGNED & VERIFIED BY CERTIFYING AUTHORITY', bold: true, size: 16, color: DOCX_COLORS.passGreen })],
                  }),
                  new Paragraph({ children: [new TextRun({ text: data.signature.name, bold: true, size: 18, color: DOCX_COLORS.primaryNavy })] }),
                  new Paragraph({ children: [new TextRun({ text: `${data.signature.designation} (${data.signature.department})`, size: 16, color: DOCX_COLORS.textMuted })] }),
                  new Paragraph({ children: [new TextRun({ text: `Signed: ${data.signature.signedAt} | Hash: ${data.signature.signatureHash}`, size: 14, italics: true, color: DOCX_COLORS.textMuted })] }),
                ]
              : [
                  new Paragraph({
                    children: [new TextRun({ text: 'OFFICIAL SIGN-OFF (PENDING)', bold: true, size: 16, color: DOCX_COLORS.goldAccent })],
                  }),
                  new Paragraph({
                    children: [new TextRun({ text: 'Awaiting formal digital sign-off from designated Legal Metrology Laboratory Director.', size: 15, italics: true, color: DOCX_COLORS.textMuted })],
                  }),
                  new Paragraph({
                    spacing: { before: 80 },
                    children: [new TextRun({ text: '_____________________________\n[ Signature & Seal ]', size: 14, color: DOCX_COLORS.textMuted })],
                  }),
                ],
          }),
        ],
      }),
    ],
  });
}

/**
 * 7. Detailed Tests Array
 */
function buildDetailedTestsSection(data) {
  const elements = [
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [
        new TextRun({
          text: '4. DETAILED METROLOGICAL TEST OBSERVATIONS & VERDICTS',
          bold: true,
          size: 20,
          color: DOCX_COLORS.primaryNavy,
        }),
      ],
      spacing: { after: 120 },
    }),
  ];

  data.tests.forEach((test, idx) => {
    const isPass = test.verdict === 'PASS';
    const tagCol = isPass ? DOCX_COLORS.passGreen : DOCX_COLORS.failRed;

    // Test Title Box
    elements.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: CELL_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: DOCX_COLORS.primaryNavy },
                width: { size: 80, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: `${idx + 1}. ${test.title.toUpperCase()}`,
                        bold: true,
                        size: 17,
                        color: DOCX_COLORS.white,
                      }),
                    ],
                  }),
                ],
              }),
              new TableCell({
                shading: { fill: isPass ? DOCX_COLORS.passGreenBg : DOCX_COLORS.failRedBg },
                width: { size: 20, type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: test.verdict,
                        bold: true,
                        size: 17,
                        color: tagCol,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          new TableRow({
            children: [
              new TableCell({
                columnSpan: 2,
                shading: { fill: DOCX_COLORS.subtleBg },
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({ text: `Reference: ${test.clause}`, size: 15, italics: true, color: DOCX_COLORS.textMuted }),
                      new TextRun({ text: `   |   Operator: ${test.operator}`, size: 15, color: DOCX_COLORS.textMuted }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );

    // Data Table for Test Points
    if (test.tableHeaders && test.tableRows && test.tableRows.length > 0) {
      const headerCells = test.tableHeaders.map(
        (h) =>
          new TableCell({
            shading: { fill: DOCX_COLORS.headerBg },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: h, bold: true, size: 14, color: DOCX_COLORS.white })],
              }),
            ],
          })
      );

      const dataRows = test.tableRows.map((r, rIdx) => {
        const bg = rIdx % 2 === 0 ? DOCX_COLORS.white : DOCX_COLORS.zebraBg;
        const cells = r.map((cellText) => {
          let cColor = DOCX_COLORS.textMain;
          let isBold = false;
          if (cellText === 'PASS') {
            cColor = DOCX_COLORS.passGreen;
            isBold = true;
          } else if (cellText === 'FAIL') {
            cColor = DOCX_COLORS.failRed;
            isBold = true;
          }

          return new TableCell({
            shading: { fill: bg },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: `${cellText ?? '-'}`, size: 14, color: cColor, bold: isBold })],
              }),
            ],
          });
        });

        return new TableRow({ children: cells });
      });

      elements.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: CELL_BORDERS,
          rows: [new TableRow({ children: headerCells }), ...dataRows],
        })
      );
    }

    // Summary Metrics & Explanation
    if (test.summaryMetrics && test.summaryMetrics.length > 0) {
      const metricsText = test.summaryMetrics.map((m) => `${m.label}: ${m.value}`).join('  |  ');
      elements.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: CELL_BORDERS,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  shading: { fill: DOCX_COLORS.zebraBg },
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: metricsText, bold: true, size: 15, color: DOCX_COLORS.primaryNavy })],
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
    }

    if (test.explanation) {
      elements.push(
        new Paragraph({
          spacing: { before: 40, after: 120 },
          children: [
            new TextRun({ text: `Evaluation Remark: ${test.explanation}`, size: 14, italics: true, color: DOCX_COLORS.textMuted }),
          ],
        })
      );
    } else {
      elements.push(new Paragraph({ spacing: { after: 100 } }));
    }
  });

  return elements;
}

/**
 * 8. Attachments Section
 */
function buildAttachmentsSection(data) {
  const elements = [
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      pageBreakBefore: true,
      children: [
        new TextRun({
          text: '5. INSTRUMENT PHOTOGRAPHS & EVIDENCE ATTACHMENTS',
          bold: true,
          size: 20,
          color: DOCX_COLORS.primaryNavy,
        }),
      ],
      spacing: { after: 120 },
    }),
  ];

  data.attachments.forEach((att, idx) => {
    elements.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: CELL_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                shading: { fill: DOCX_COLORS.subtleBg },
                children: [
                  new Paragraph({
                    children: [new TextRun({ text: `${idx + 1}. ${att.title}`, bold: true, size: 16, color: DOCX_COLORS.primaryNavy })],
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    spacing: { before: 80, after: 80 },
                    children: [
                      new TextRun({
                        text: `[ OFFICIAL PHOTOGRAPHIC EVIDENCE — ${att.type.toUpperCase()} ]\nFile Path: ${att.fileUrl || 'Attached'}\nUploaded by: ${att.uploadedBy} | Date: ${att.uploadedAt}`,
                        size: 15,
                        color: DOCX_COLORS.textMuted,
                        italics: true,
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      })
    );
    elements.push(new Paragraph({ spacing: { after: 100 } }));
  });

  return elements;
}
