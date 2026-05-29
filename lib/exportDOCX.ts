import type { AnalysisResult } from './analysis/analyzer';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel,
  Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, ShadingType, PageBreak,
  LevelFormat, convertInchesToTwip, Header, Footer,
  PageNumber, NumberFormat,
} from 'docx';

// ── Color palettes ────────────────────────────────────────
const DARK_COLORS = {
  accent:   '4F9CF9',
  green:    '3ECF8E',
  yellow:   'F5A623',
  red:      'F06C6C',
  purple:   'A78BFA',
  surface:  '111318',
  surface2: '181C24',
  border:   '1E2330',
  textPri:  'E8ECF4',
  textSec:  '8892AA',
  textMut:  '4A5568',
  white:    'FFFFFF',
};

const LIGHT_COLORS = {
  accent:   '2563EB',
  green:    '059669',
  yellow:   'D97706',
  red:      'DC2626',
  purple:   '7C3AED',
  surface:  'FFFFFF',
  surface2: 'F1F3F8',
  border:   'E2E6F0',
  textPri:  '0F1623',
  textSec:  '4A5568',
  textMut:  '94A3B8',
  white:    'FFFFFF',
};

// ── Active colors (set at export time) ───────────────────
let COLORS = DARK_COLORS;

// ── Helpers ───────────────────────────────────────────────
function h1(text: string) {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    run: { color: COLORS.accent, bold: true, size: 36 },
  });
}

function h2(text: string, color = COLORS.accent) {
  return new Paragraph({
    children: [new TextRun({ text, color, bold: true, size: 28 })],
    spacing: { before: 320, after: 160 },
    border: { bottom: { color: COLORS.border, size: 6, style: BorderStyle.SINGLE } },
  });
}

function h3(text: string, color = COLORS.textPri) {
  return new Paragraph({
    children: [new TextRun({ text, color, bold: true, size: 22 })],
    spacing: { before: 240, after: 100 },
  });
}

function para(text: string, color = COLORS.textSec, size = 20) {
  return new Paragraph({
    children: [new TextRun({ text, color, size })],
    spacing: { after: 100 },
  });
}

function bullet(text: string, color = COLORS.textSec) {
  return new Paragraph({
    children: [new TextRun({ text, color, size: 20 })],
    bullet: { level: 0 },
    spacing: { after: 80 },
  });
}

function subBullet(text: string) {
  return new Paragraph({
    children: [new TextRun({ text, color: COLORS.textMut, size: 18 })],
    bullet: { level: 1 },
    spacing: { after: 60 },
  });
}

function divider() {
  return new Paragraph({
    border: { bottom: { color: COLORS.border, size: 6, style: BorderStyle.SINGLE } },
    spacing: { before: 200, after: 200 },
  });
}

function pageBreak() {
  return new Paragraph({ children: [new PageBreak()] });
}

function badge(label: string, color: string) {
  return new TextRun({
    text: ` ${label} `,
    color,
    bold: true,
    size: 16,
    shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
  });
}

function statRow(label: string, value: string, color: string) {
  return new TableRow({
    children: [
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: label, color: COLORS.textMut, size: 18 })] })],
        width: { size: 40, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: value, color, bold: true, size: 22 })] })],
        width: { size: 60, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.SOLID, color: COLORS.surface, fill: COLORS.surface },
        margins: { top: 80, bottom: 80, left: 120, right: 120 },
      }),
    ],
  });
}

function twoColTable(left: string, right: string, leftColor = COLORS.textSec, rightColor = COLORS.textPri) {
  return new TableRow({
    children: [
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: left, color: leftColor, size: 18, bold: true })] })],
        width: { size: 35, type: WidthType.PERCENTAGE },
        margins: { top: 60, bottom: 60, left: 100, right: 100 },
        shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
      }),
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text: right, color: rightColor, size: 18 })] })],
        width: { size: 65, type: WidthType.PERCENTAGE },
        margins: { top: 60, bottom: 60, left: 100, right: 100 },
        shading: { type: ShadingType.SOLID, color: COLORS.surface, fill: COLORS.surface },
      }),
    ],
  });
}

// ── Main export function ──────────────────────────────────
export async function exportToDOCX(result: AnalysisResult, theme: 'dark' | 'light' = 'dark') {
  COLORS = theme === 'light' ? LIGHT_COLORS : DARK_COLORS;
  const sections: any[] = [];

  // ══════════════════════════════════════════
  // COVER PAGE
  // ══════════════════════════════════════════
  const coverChildren: any[] = [
    new Paragraph({ spacing: { after: 800 } }),
    new Paragraph({
      children: [new TextRun({ text: 'CodeIntel', color: COLORS.accent, bold: true, size: 64 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
    }),
    new Paragraph({
      children: [new TextRun({ text: 'Codebase Intelligence Report', color: COLORS.textMut, size: 24 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    }),
    new Paragraph({
      border: { bottom: { color: COLORS.accent, size: 12, style: BorderStyle.SINGLE } },
      spacing: { after: 400 },
    }),
    new Paragraph({
      children: [new TextRun({ text: result.projectName, color: COLORS.textPri, bold: true, size: 52 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
    }),
    new Paragraph({
      children: [new TextRun({ text: result.summary, color: COLORS.textSec, size: 20 })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
    }),

    // Stats table
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            statCell('Files Analyzed', result.fileCount.toLocaleString(), COLORS.accent),
            statCell('Lines of Code', result.totalLines.toLocaleString(), COLORS.green),
            statCell('Technologies', result.techStack.items.length.toString(), COLORS.purple),
            statCell('Security Score', `${result.security.score}/100 (${result.security.grade})`,
              result.security.score >= 75 ? COLORS.green : result.security.score >= 50 ? COLORS.yellow : COLORS.red),
          ],
        }),
      ],
    }),

    new Paragraph({ spacing: { after: 400 } }),
    new Paragraph({
      children: [new TextRun({ text: `Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, color: COLORS.textMut, size: 18 })],
      alignment: AlignmentType.CENTER,
    }),
    pageBreak(),
  ];

  // ══════════════════════════════════════════
  // 1. OVERVIEW
  // ══════════════════════════════════════════
  const overviewChildren: any[] = [
    h1('1. Project Overview'),
    para(result.summary, COLORS.textSec, 22),
    divider(),

    h2('Architecture', COLORS.accent),
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        twoColTable('Pattern', result.architecture.pattern, COLORS.textMut, COLORS.textPri),
        twoColTable('Description', result.architecture.description, COLORS.textMut, COLORS.textSec),
        twoColTable('Primary Language', result.techStack.primaryLanguage, COLORS.textMut, COLORS.textPri),
        ...(result.techStack.frameworks.length > 0 ? [twoColTable('Frameworks', result.techStack.frameworks.join(', '), COLORS.textMut, COLORS.green)] : []),
        ...(result.techStack.databases.length > 0 ? [twoColTable('Databases', result.techStack.databases.join(', '), COLORS.textMut, COLORS.yellow)] : []),
      ],
    }),
  ];

  if (result.architecture.apiRoutes.length > 0) {
    overviewChildren.push(
      h3('Detected API Endpoints'),
      ...result.architecture.apiRoutes.map(r => bullet(r, COLORS.accent)),
    );
  }

  if (result.architecture.layers.length > 0) {
    overviewChildren.push(
      h3('Application Layers'),
      ...result.architecture.layers.map((l, i) =>
        new Paragraph({
          children: [
            new TextRun({ text: `${i + 1}. ${l.name}`, bold: true, color: COLORS.textPri, size: 20 }),
            new TextRun({ text: `  —  ${l.role}`, color: COLORS.textSec, size: 20 }),
          ],
          spacing: { after: 80 },
        })
      ),
    );
  }

  overviewChildren.push(pageBreak());

  // ══════════════════════════════════════════
  // 2. TECH STACK
  // ══════════════════════════════════════════
  const techChildren: any[] = [h1('2. Tech Stack')];

  const catOrder = ['language', 'framework', 'database', 'library', 'tool', 'runtime'];
  const catLabels: Record<string, string> = {
    language: 'Languages', framework: 'Frameworks', database: 'Databases',
    library: 'Libraries', tool: 'Build & Dev Tools', runtime: 'Runtimes',
  };
  const catColors: Record<string, string> = {
    language: COLORS.accent, framework: COLORS.green, database: COLORS.yellow,
    library: COLORS.purple, tool: COLORS.red, runtime: '22D3EE',
  };

  for (const cat of catOrder) {
    const items = result.techStack.items.filter(i => i.category === cat);
    if (!items.length) continue;

    techChildren.push(h2(catLabels[cat], catColors[cat]));
    techChildren.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          // Header row
          new TableRow({
            tableHeader: true,
            children: [
              headerCell('Technology', '25'),
              headerCell('Version', '15'),
              headerCell('Description', '60'),
            ],
          }),
          ...items.map(item => new TableRow({
            children: [
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: item.name, bold: true, color: catColors[cat] || COLORS.textPri, size: 19 })] })],
                width: { size: 25, type: WidthType.PERCENTAGE },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: item.version || '—', color: COLORS.textMut, size: 18, font: 'Courier New' })] })],
                width: { size: 15, type: WidthType.PERCENTAGE },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                shading: { type: ShadingType.SOLID, color: COLORS.surface, fill: COLORS.surface },
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: item.description, color: COLORS.textSec, size: 18 })] })],
                width: { size: 60, type: WidthType.PERCENTAGE },
                margins: { top: 80, bottom: 80, left: 120, right: 120 },
                shading: { type: ShadingType.SOLID, color: COLORS.surface, fill: COLORS.surface },
              }),
            ],
          })),
        ],
      }),
      new Paragraph({ spacing: { after: 160 } }),
    );
  }

  techChildren.push(pageBreak());

  // ══════════════════════════════════════════
  // 3. SECURITY ANALYSIS
  // ══════════════════════════════════════════
  const secColor = result.security.score >= 75 ? COLORS.green : result.security.score >= 50 ? COLORS.yellow : COLORS.red;
  const secChildren: any[] = [
    h1('3. Security Analysis'),
    new Paragraph({
      children: [
        new TextRun({ text: `Score: `, color: COLORS.textSec, size: 28 }),
        new TextRun({ text: `${result.security.score}/100`, color: secColor, bold: true, size: 36 }),
        new TextRun({ text: `   Grade: `, color: COLORS.textSec, size: 28 }),
        new TextRun({ text: result.security.grade, color: secColor, bold: true, size: 36 }),
      ],
      spacing: { after: 200 },
    }),
    para(result.security.summary, COLORS.textSec),
    divider(),
  ];

  for (const finding of result.security.findings) {
    const fColor = finding.status === 'secure' ? COLORS.green : finding.status === 'warning' ? COLORS.yellow : COLORS.red;
    secChildren.push(
      new Paragraph({
        children: [
          new TextRun({ text: finding.name, bold: true, color: COLORS.textPri, size: 22 }),
          new TextRun({ text: '   ' }),
          new TextRun({ text: ` ${finding.status.toUpperCase()} `, color: fColor, bold: true, size: 17,
            shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 } }),
          finding.severity !== 'info' ? new TextRun({ text: `  ${finding.severity.toUpperCase()} RISK`, color: fColor, size: 16 }) : new TextRun({ text: '' }),
        ],
        spacing: { before: 200, after: 80 },
      }),
      para(finding.details, COLORS.textSec),
    );
    if (finding.recommendation) {
      secChildren.push(
        new Paragraph({
          children: [
            new TextRun({ text: '💡 Recommendation: ', color: COLORS.yellow, bold: true, size: 19 }),
            new TextRun({ text: finding.recommendation, color: COLORS.textSec, size: 19 }),
          ],
          indent: { left: convertInchesToTwip(0.25) },
          spacing: { after: 120 },
          shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
        }),
      );
    }
    secChildren.push(new Paragraph({
      border: { bottom: { color: COLORS.border, size: 4, style: BorderStyle.SINGLE } },
      spacing: { after: 100 },
    }));
  }

  secChildren.push(pageBreak());

  // ══════════════════════════════════════════
  // 4. CONCEPTS
  // ══════════════════════════════════════════
  const conceptChildren: any[] = [
    h1('4. Concepts & Explanations'),
    para(`${result.concepts.filter(c => c.found).length} concepts detected in this codebase.`, COLORS.textSec),
    divider(),
  ];

  const foundConcepts = result.concepts.filter(c => c.found);
  const categories = [...new Set(foundConcepts.map(c => c.category))];

  for (const cat of categories) {
    const catConcepts = foundConcepts.filter(c => c.category === cat);
    conceptChildren.push(h2(cat, COLORS.green));

    for (const concept of catConcepts) {
      conceptChildren.push(
        h3(concept.name, COLORS.textPri),
        new Paragraph({
          children: [new TextRun({ text: '📌 What is it?', color: COLORS.accent, bold: true, size: 19 })],
          spacing: { after: 60 },
        }),
        para(concept.simpleExplanation),
        new Paragraph({
          children: [new TextRun({ text: '🎯 Why is it used?', color: COLORS.yellow, bold: true, size: 19 })],
          spacing: { before: 120, after: 60 },
        }),
        para(concept.whyUsed),
        new Paragraph({
          children: [new TextRun({ text: '⚙️ How it works here', color: COLORS.green, bold: true, size: 19 })],
          spacing: { before: 120, after: 60 },
        }),
        para(concept.howUsed),
        new Paragraph({ border: { bottom: { color: COLORS.border, size: 4, style: BorderStyle.SINGLE } }, spacing: { before: 160, after: 160 } }),
      );
    }
  }

  conceptChildren.push(pageBreak());

  // ══════════════════════════════════════════
  // 5. INTERVIEW PREP
  // ══════════════════════════════════════════
  const interviewChildren: any[] = [
    h1('5. Interview Preparation'),
    para(`${result.interview.questions.length} questions tailored to this codebase.`, COLORS.textSec),
    divider(),

    h2('Study Guide', COLORS.purple),
  ];

  for (const item of result.interview.studyGuide) {
    const pColor = item.priority === 'high' ? COLORS.red : item.priority === 'medium' ? COLORS.yellow : COLORS.accent;
    interviewChildren.push(
      new Paragraph({
        children: [
          new TextRun({ text: item.topic, bold: true, color: COLORS.textPri, size: 21 }),
          new TextRun({ text: `  [${item.priority.toUpperCase()}]`, color: pColor, bold: true, size: 17 }),
        ],
        spacing: { before: 140, after: 60 },
      }),
      para(item.description, COLORS.textSec, 19),
    );
  }

  interviewChildren.push(divider(), h2('Interview Questions', COLORS.purple));

  for (const [i, q] of result.interview.questions.entries()) {
    const diffColor = q.difficulty === 'beginner' ? COLORS.green : q.difficulty === 'intermediate' ? COLORS.yellow : COLORS.red;

    interviewChildren.push(
      new Paragraph({
        children: [
          new TextRun({ text: `Q${i + 1}. `, color: COLORS.accent, bold: true, size: 22 }),
          new TextRun({ text: q.question, color: COLORS.textPri, bold: true, size: 22 }),
        ],
        spacing: { before: 280, after: 80 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: `Category: `, color: COLORS.textMut, size: 17 }),
          new TextRun({ text: q.category, color: COLORS.textSec, size: 17 }),
          new TextRun({ text: `   Difficulty: `, color: COLORS.textMut, size: 17 }),
          new TextRun({ text: q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1), color: diffColor, bold: true, size: 17 }),
        ],
        spacing: { after: 120 },
      }),
      new Paragraph({
        children: [new TextRun({ text: '✅ Sample Answer', color: COLORS.green, bold: true, size: 19 })],
        spacing: { after: 60 },
        shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
        indent: { left: convertInchesToTwip(0.2) },
      }),
      new Paragraph({
        children: [new TextRun({ text: q.sampleAnswer, color: COLORS.textSec, size: 19 })],
        indent: { left: convertInchesToTwip(0.2) },
        spacing: { after: 100 },
        shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
      }),
    );

    if (q.followUps.length > 0) {
      interviewChildren.push(
        new Paragraph({
          children: [new TextRun({ text: '🔁 Follow-up Questions', color: COLORS.accent, bold: true, size: 18 })],
          spacing: { before: 100, after: 60 },
        }),
        ...q.followUps.map(fu => bullet(`→ ${fu}`, COLORS.textMut)),
      );
    }

    interviewChildren.push(
      new Paragraph({ border: { bottom: { color: COLORS.border, size: 4, style: BorderStyle.SINGLE } }, spacing: { before: 160, after: 80 } }),
    );
  }

  // ══════════════════════════════════════════
  // BUILD DOCUMENT
  // ══════════════════════════════════════════
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', color: COLORS.textSec, size: 20 },
          paragraph: { spacing: { after: 100 } },
        },
      },
      paragraphStyles: [
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          run: { color: COLORS.accent, bold: true, size: 36, font: 'Calibri' },
          paragraph: { spacing: { before: 400, after: 200 } },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          run: { color: COLORS.textPri, bold: true, size: 28, font: 'Calibri' },
          paragraph: { spacing: { before: 300, after: 150 } },
        },
      ],
    },
    numbering: {
      config: [{
        reference: 'bullet-list',
        levels: [
          { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 440, hanging: 260 } } } },
          { level: 1, format: LevelFormat.BULLET, text: '◦', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 880, hanging: 260 } } } },
        ],
      }],
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'CodeIntel Report  •  ', color: COLORS.textMut, size: 16 }),
                  new TextRun({ text: result.projectName, color: COLORS.accent, size: 16, bold: true }),
                ],
                alignment: AlignmentType.RIGHT,
                border: { bottom: { color: COLORS.border, size: 6, style: BorderStyle.SINGLE } },
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'Generated by CodeIntel  •  Page ', color: COLORS.textMut, size: 16 }),
                  new TextRun({ children: [PageNumber.CURRENT], color: COLORS.textMut, size: 16 }),
                  new TextRun({ text: ' of ', color: COLORS.textMut, size: 16 }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], color: COLORS.textMut, size: 16 }),
                ],
                alignment: AlignmentType.CENTER,
                border: { top: { color: COLORS.border, size: 6, style: BorderStyle.SINGLE } },
              }),
            ],
          }),
        },
        children: [
          ...coverChildren,
          ...overviewChildren,
          ...techChildren,
          ...secChildren,
          ...conceptChildren,
          ...interviewChildren,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const { saveAs } = await import('file-saver');
  saveAs(blob, `${result.projectName.replace(/[^a-zA-Z0-9]/g, '-')}-codeintel-report.docx`);
}

// ── Cell helpers ──────────────────────────────────────────
function statCell(label: string, value: string, color: string) {
  return new TableCell({
    children: [
      new Paragraph({ children: [new TextRun({ text: value, color, bold: true, size: 28 })], alignment: AlignmentType.CENTER }),
      new Paragraph({ children: [new TextRun({ text: label, color: COLORS.textMut, size: 16 })], alignment: AlignmentType.CENTER }),
    ],
    margins: { top: 120, bottom: 120, left: 80, right: 80 },
    shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
  });
}

function headerCell(text: string, width: string) {
  return new TableCell({
    children: [new Paragraph({ children: [new TextRun({ text, color: COLORS.textMut, bold: true, size: 17 })] })],
    width: { size: parseInt(width), type: WidthType.PERCENTAGE },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    shading: { type: ShadingType.SOLID, color: COLORS.surface2, fill: COLORS.surface2 },
  });
}
