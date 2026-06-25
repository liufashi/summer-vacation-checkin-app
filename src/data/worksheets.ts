import type { WorksheetDay } from '@/types/worksheet'
import { worksheetDay1 } from './worksheet-day1'
import generated from './worksheets.generated.json'

export const TOTAL_WORKSHEET_PAGES = 50

const generatedSheets = generated as unknown as Record<string, WorksheetDay>

export const worksheets: Record<number, WorksheetDay> = {
  ...Object.fromEntries(
    Object.entries(generatedSheets).map(([k, v]) => [Number(k), v]),
  ),
  1: worksheetDay1,
}

export function getWorksheet(dayId: number): WorksheetDay | null {
  return worksheets[dayId] ?? null
}

export function getWorksheetPageImage(dayId: number): string {
  const id = String(dayId).padStart(2, '0')
  return `/static/worksheets/pages/page-${id}.png`
}

export function getPageLabel(dayId: number): string {
  return `第 ${dayId} 页 共 ${TOTAL_WORKSHEET_PAGES} 页`
}

export function clampPage(dayId: number): number {
  return Math.min(TOTAL_WORKSHEET_PAGES, Math.max(1, dayId))
}
