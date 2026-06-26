import { defineStore } from 'pinia'
import type { WorksheetAnswer } from '@/types/worksheet'

const STORAGE_KEY = 'summer_checkin_app_v1'

interface PersistedState {
  streak: number
  totalCheckins: number
  completedDays: number[]
  taskProgress: Record<string, { done: number; total: number; completed: boolean }>
  answers: Record<string, WorksheetAnswer>
  profile: {
    name: string
    grade: string
  }
}

const defaultState = (): PersistedState => ({
  streak: 15,
  totalCheckins: 15,
  completedDays: [],
  taskProgress: {
    math: { done: 0, total: 50, completed: false },
  },
  answers: {},
  profile: {
    name: '小达人',
    grade: '三年级',
  },
})

export const useAppStore = defineStore('app', {
  state: (): PersistedState => defaultState(),
  getters: {
    attendanceRate: (s) => {
      if (s.totalCheckins === 0) return 0
      return Math.round((s.completedDays.length / 50) * 100)
    },
    badgeCount: (s) => Math.min(8, Math.floor(s.totalCheckins / 2)),
    completedDaySet: (s) => new Set(s.completedDays),
    sortedCompletedDays: (s) => [...s.completedDays].sort((a, b) => a - b),
  },
  actions: {
    hydrate() {
      try {
        const raw = uni.getStorageSync(STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw as string) as PersistedState
          Object.assign(this.$state, { ...defaultState(), ...parsed })
          if (this.taskProgress.math) {
            this.taskProgress.math.total = 50
            this.taskProgress.math.done = this.completedDays.length
          }
        }
      } catch {
        // ignore corrupt storage
      }
    },
    persist() {
      uni.setStorageSync(STORAGE_KEY, JSON.stringify(this.$state))
    },
    getAnswer(fieldId: string): WorksheetAnswer {
      return (
        this.answers[fieldId] ?? {
          fieldId,
          text: '',
          handwritingDataUrl: '',
        }
      )
    },
    setAnswer(fieldId: string, patch: Partial<WorksheetAnswer>) {
      const current = this.getAnswer(fieldId)
      this.answers[fieldId] = { ...current, ...patch, fieldId }
      this.persist()
    },
    markTaskProgress(subject: string, done: number) {
      const t = this.taskProgress[subject]
      if (!t) return
      t.done = done
      t.completed = done >= t.total
      this.persist()
    },
    completeWorksheetDay(dayId: number) {
      if (!this.completedDays.includes(dayId)) {
        this.completedDays.push(dayId)
        this.totalCheckins += 1
        this.streak += 1
      }
      const math = this.taskProgress.math
      if (math) {
        math.done = this.completedDays.length
        math.completed = math.done >= math.total
      }
      this.persist()
    },
  },
})
