export type Goal = {
  id: string
  monthsLeft: number
  name: string
  percent: number
  reached: boolean
  requiredMonthlyPiastres: number
  savedPiastres: number
  targetDate: string
  targetPiastres: number
}

export type CreateGoalInput = {
  name: string
  savedPiastres?: number
  targetDate: string
  targetPiastres: number
}

export type UpdateGoalInput = Partial<CreateGoalInput> & { id: string }
