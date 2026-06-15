import { create } from 'zustand'
import type { Question, PracticeSession } from '../../shared/types'

type PracticeMode = PracticeSession['mode']

interface PracticeState {
  mode: PracticeMode | null
  chapterId: number | null
  questions: Question[]
  currentIndex: number
  answers: Record<number, number>
  startTime: number | null
  isFinished: boolean

  startPractice: (mode: PracticeMode, questions: Question[], chapterId?: number) => void
  submitAnswer: (questionId: number, answer: number) => void
  nextQuestion: () => void
  prevQuestion: () => void
  goToQuestion: (index: number) => void
  finishPractice: () => void
  resetPractice: () => void

  getCurrentQuestion: () => Question | null
  getProgress: () => number
  getCorrectCount: () => number
  getWrongCount: () => number
  getDuration: () => number
}

export const usePracticeStore = create<PracticeState>((set, get) => ({
  mode: null,
  chapterId: null,
  questions: [],
  currentIndex: 0,
  answers: {},
  startTime: null,
  isFinished: false,

  startPractice: (mode, questions, chapterId?) => {
    set({
      mode,
      questions,
      chapterId: chapterId ?? null,
      currentIndex: 0,
      answers: {},
      startTime: Date.now(),
      isFinished: false,
    })
  },

  submitAnswer: (questionId, answer) => {
    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: answer,
      },
    }))
  },

  nextQuestion: () => {
    set((state) => {
      if (state.currentIndex < state.questions.length - 1) {
        return { currentIndex: state.currentIndex + 1 }
      }
      return state
    })
  },

  prevQuestion: () => {
    set((state) => {
      if (state.currentIndex > 0) {
        return { currentIndex: state.currentIndex - 1 }
      }
      return state
    })
  },

  goToQuestion: (index) => {
    set((state) => {
      if (index >= 0 && index < state.questions.length) {
        return { currentIndex: index }
      }
      return state
    })
  },

  finishPractice: () => {
    set({ isFinished: true })
  },

  resetPractice: () => {
    set({
      mode: null,
      chapterId: null,
      questions: [],
      currentIndex: 0,
      answers: {},
      startTime: null,
      isFinished: false,
    })
  },

  getCurrentQuestion: () => {
    const state = get()
    if (state.questions.length === 0) return null
    return state.questions[state.currentIndex] ?? null
  },

  getProgress: () => {
    const state = get()
    if (state.questions.length === 0) return 0
    return Math.round(((state.currentIndex + 1) / state.questions.length) * 100)
  },

  getCorrectCount: () => {
    const state = get()
    let count = 0
    for (const question of state.questions) {
      const userAnswer = state.answers[question.id]
      if (userAnswer !== undefined && userAnswer === question.answer) {
        count++
      }
    }
    return count
  },

  getWrongCount: () => {
    const state = get()
    let count = 0
    for (const question of state.questions) {
      const userAnswer = state.answers[question.id]
      if (userAnswer !== undefined && userAnswer !== question.answer) {
        count++
      }
    }
    return count
  },

  getDuration: () => {
    const state = get()
    if (!state.startTime) return 0
    return Math.floor((Date.now() - state.startTime) / 1000)
  },
}))
