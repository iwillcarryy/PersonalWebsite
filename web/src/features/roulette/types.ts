export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'latenight'

export interface Dish {
  id: string
  name: string
}

export interface HistoryItem {
  id: string
  slot: MealSlot
  name: string
  at: number
}

export interface MenuStore {
  dishes: Record<MealSlot, Dish[]>
  history: HistoryItem[]
}
