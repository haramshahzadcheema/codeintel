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

export async function analyzeCodebase(
  files: Record<string, string>,
  projectName: string = 'Analyzed Project',
  languages: Record<string, number> = {},
): Promise<AnalysisResult> {
  const totalLines = Object.values(files).reduce((sum, content) => sum + content.split('\n').length, 0);

  const techStack = detectTechStack(files);
  const concepts = detectConcepts(files);
  const security = analyzeSeecurity(files);
  const architecture = analyzeArchitecture(files);
  const interview = generateInterviewPrep(techStack, concepts, security);

  const detectedConceptNames = concepts.filter(c => c.found).map(c => c.name);

  const summary = [
    `${projectName} is a ${techStack.primaryLanguage} project`,
    techStack.frameworks.length > 0 ? `using ${techStack.frameworks.slice(0, 2).join(' and ')}` : '',
    techStack.databases.length > 0 ? `with ${techStack.databases[0]} as the database` : '',
    `The codebase contains ${Object.keys(files).length} files across ${totalLines.toLocaleString()} lines of code`,
    detectedConceptNames.length > 0 ? `Key patterns include ${detectedConceptNames.slice(0, 4).join(', ')}` : '',
    `Security score: ${security.score}/100`,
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
