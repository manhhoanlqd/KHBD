export type TextbookSeries =
  | "Kết nối tri thức với cuộc sống"
  | "Chân trời sáng tạo"
  | "Cánh diều";

export type GradeLevel = 6 | 7 | 8 | 9;

export type NlsProficiencyLevel = "TC1" | "TC2";

export interface NlsIndicator {
  code: string;
  domainId: number;
  domainName: string;
  componentCode: string;
  componentTitle: string;
  level: NlsProficiencyLevel;
  descriptor: string;
}

export interface AtmIndicator {
  code: string;
  groupName: string;
  title: string;
  descriptor: string;
  sampleScenario: string;
  legalBasis: string;
}

export interface AiCompetencyIndicator {
  code: string;
  grade: GradeLevel;
  category: "Cốt lõi" | "Mở rộng";
  strandId: 1 | 2 | 3 | 4;
  strandCode: "A" | "B" | "C" | "D";
  strandName: string;
  subTopic: string;
  title: string;
  descriptor: string;
}

export interface CurriculumLesson {
  id: string;
  grade: GradeLevel;
  topicCode: string;
  topicName: string;
  lessonNumber: string;
  title: string;
  periods: number;
  ppct?: string;
  textbooks: TextbookSeries[];
  defaultNlsCodes: string[];
  defaultAtmCodes: string[];
  defaultAiCodes: string[];
  keyFocus: string;
  atmRequirement?: string;
}

export interface SavedLessonPlan {
  id: string;
  title: string;
  grade: GradeLevel;
  textbook: TextbookSeries;
  topic: string;
  periods: number;
  mode: "created" | "integrated";
  nlsCodes: string[];
  atmCodes: string[];
  aiCodes?: string[];
  content: string;
  schoolName?: string;
  teacherName?: string;
  createdAt: string;
  updatedAt: string;
}

export type ActiveTab = "create" | "integrate" | "matrix" | "library";
