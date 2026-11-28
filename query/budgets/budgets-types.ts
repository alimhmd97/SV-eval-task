export type BudgetState = 'careful' | 'good' | 'over'

export type Budget = {
  category: string
  id: string
  monthlyLimitPiastres: number
  percent: number
  spentPiastres: number
  state: BudgetState
}

export type UpdateBudgetInput = { id: string; monthlyLimitPiastres: number }
