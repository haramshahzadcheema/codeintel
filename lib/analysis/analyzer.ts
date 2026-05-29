import { detectTechStack, type TechStackResult } from './techStack';
import { detectConcepts, type Concept } from './conceptDetector';
import { analyzeSeecurity, type SecurityResult } from './securityAnalyzer';
import { analyzeArchitecture, type ArchitectureResult } from './architectureAnalyzer';
import { generateInterviewPrep, type InterviewResult } from './interviewGenerator';

export interface AnalysisResult {
  projectName: string;
  fileCount: number;
  totalLines: number;
  languages: Record<string, number>;
  techStack: TechStackResult;
  concepts: Concept[];
  security: SecurityResult;
  architecture: ArchitectureResult;
  interview: InterviewResult;
  summary: string;
  analyzedAt: string;
}

// Files that should never be scanned for concept/security detection
// because they contain patterns as strings (like our own analyzer code)
const ANALYSIS_NOISE_PATTERNS = [
  /\banalyzer\b/i,
  /\bdetector\b/i,
  /conceptDetect/i,
  /securityAnalyz/i,
  /techStack\./i,
  /interviewGenerat/i,
  /architectureAnalyz/i,
  /fileExtract/i,
  /exportDOCX/i,
  /exportPDF/i,
];

// Paths that are clearly config/tooling, not actual app logic
const CONFIG_NOISE_PATTERNS = [
  /node_modules/,
  /\.next\//,
  /dist\//,
  /build\//,
  /coverage\//,
  /\.min\.(js|css)$/,
  /package-lock\.json/,
  /yarn\.lock/,
  /pnpm-lock/,
];

function filterFilesForConceptDetection(files: Record<string, string>): Record<string, string> {
  const filtered: Record<string, string> = {};
  for (const [path, content] of Object.entries(files)) {
    // Skip config/build noise
    if (CONFIG_NOISE_PATTERNS.some(p => p.test(path))) continue;
    // Skip our own analyzer files (they contain patterns as string literals)
    if (ANALYSIS_NOISE_PATTERNS.some(p => p.test(path))) continue;
    filtered[path] = content;
  }
  // If filtering removed everything (e.g. someone uploaded our own code),
  // fall back to all files — better than returning nothing
  return Object.keys(filtered).length > 0 ? filtered : files;
}

export async function analyzeCodebase(
  files: Record<string, string>,
  projectName: string = 'Analyzed Project',
  languages: Record<string, number> = {},
): Promise<AnalysisResult> {
  const totalLines = Object.values(files).reduce((sum, content) => sum + content.split('\n').length, 0);

  // Use filtered files for concept/security detection to avoid false positives
  const filteredFiles = filterFilesForConceptDetection(files);

  const techStack = detectTechStack(files); // use all files for tech detection (needs package.json etc)
  const concepts = detectConcepts(filteredFiles);
  const security = analyzeSeecurity(filteredFiles);
  const architecture = analyzeArchitecture(filteredFiles);
  const interview = generateInterviewPrep(techStack, concepts, security);

  const detectedConceptNames = concepts.filter(c => c.found).map(c => c.name);

  const summary = [
    `${projectName} is a ${techStack.primaryLanguage} project`,
    techStack.frameworks.length > 0 ? `using ${techStack.frameworks.slice(0, 2).join(' and ')}` : '',
    techStack.databases.length > 0 ? `with ${techStack.databases[0]} as the database` : '',
    `The codebase contains ${Object.keys(files).length} files across ${totalLines.toLocaleString()} lines of code`,
    detectedConceptNames.length > 0 ? `Key patterns include ${detectedConceptNames.slice(0, 4).join(', ')}` : '',
  ].filter(Boolean).join('. ') + '.';

  return {
    projectName,
    fileCount: Object.keys(files).length,
    totalLines,
    languages,
    techStack,
    concepts,
    security,
    architecture,
    interview,
    summary,
    analyzedAt: new Date().toISOString(),
  };
}