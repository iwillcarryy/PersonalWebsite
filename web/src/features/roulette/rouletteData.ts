import type { Dish, MealSlot } from './types'

export const SLOTS: { id: MealSlot; label: string; emoji: string }[] = [
  { id: 'breakfast', label: '早餐', emoji: '🥐' },
  { id: 'lunch', label: '午餐', emoji: '🍱' },
  { id: 'dinner', label: '晚餐', emoji: '🍲' },
  { id: 'latenight', label: '夜宵', emoji: '🌙' },
]

// 每个时段一份独立的预置菜库
export const DEFAULT_DISHES: Record<MealSlot, string[]> = {
  breakfast: ['豆浆油条', '小笼包', '煎饼果子', '皮蛋瘦肉粥', '手抓饼', '肠粉', '包子', '三明治'],
  lunch: ['番茄鸡蛋盖饭', '黄焖鸡米饭', '兰州牛肉面', '麻辣烫', '沙县小吃', '螺蛳粉', '猪脚饭', '便当'],
  dinner: ['火锅', '烧烤', '家常小炒', '饺子', '冒菜', '日式咖喱', '酸菜鱼', '披萨'],
  latenight: ['关东煮', '炒粉', '泡面加蛋', '串串香', '烤冷面', '卤味', '小龙虾', '铁板鱿鱼'],
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function defaultDishes(slot: MealSlot): Dish[] {
  return DEFAULT_DISHES[slot].map((name) => ({ id: uid(), name }))
}

// 根据当前时间判断默认时段
export function defaultSlotByNow(): MealSlot {
  const h = new Date().getHours()
  if (h >= 5 && h < 10) return 'breakfast'
  if (h >= 10 && h < 15) return 'lunch'
  if (h >= 16 && h < 21) return 'dinner'
  return 'latenight'
}
