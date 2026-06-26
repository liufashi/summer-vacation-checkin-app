export type AnswerMode = 'text' | 'handwriting' | 'both'

export interface WorksheetAnswer {
  fieldId: string
  text: string
  handwritingDataUrl: string
}

export type WorksheetBlock =
  | { type: 'title'; text: string; highlight?: string }
  | { type: 'meta'; fields: Array<{ id: string; label: string }> }
  | { type: 'section-title'; number: string; label: string; hint?: string }
  | { type: 'calc-grid'; items: CalcItem[] }
  | { type: 'expression-row'; items: ExpressionItem[] }
  | { type: 'equation-row'; items: EquationItem[] }
  | { type: 'drawing-grid'; title: string; cols: number; rows: number; triangle: TriangleSpec }
  | { type: 'word-problem'; index: number; tag?: string; text: string; image?: string; workAreaId: string }
  | { type: 'task-work'; title: string; workAreaId: string; image?: string; images?: string[] }
  | { type: 'rich-section'; title: string; paragraphs: string[]; workAreaId: string; image?: string }
  | { type: 'image'; src: string; alt?: string; width?: string }

export interface CalcItem {
  id: string
  left: string
  operator: string
  right: string
  extra?: string
}

export interface ExpressionItem {
  id: string
  parts: string[]
  display?: string
}

export interface EquationItem {
  id: string
  display: string
}

export interface TriangleSpec {
  points: Array<{ label: string; col: number; row: number }>
  rightAngleAt: string
}

export interface WorksheetDay {
  id: number
  title: string
  subtitle: string
  edition: string
  pageLabel: string
  blocks: WorksheetBlock[]
  answerFieldIds: string[]
}

export interface DailyTask {
  id: string
  subject: 'chinese' | 'math' | 'english'
  title: string
  description: string
  worksheetDayId: number
  totalItems: number
}
