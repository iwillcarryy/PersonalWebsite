import { useEffect, useState } from 'react'
import { SLOTS, defaultDishes, uid } from './rouletteData'
import type { Dish, MealSlot, MenuStore } from './types'

const KEY = 'pcw.menu.v1'

function emptyStore(): MenuStore {
  const dishes = {} as Record<MealSlot, Dish[]>
  for (const s of SLOTS) dishes[s.id] = defaultDishes(s.id)
  return { dishes, history: [] }
}

function load(): MenuStore {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyStore()
    const parsed = JSON.parse(raw) as Partial<MenuStore>
    const base = emptyStore()
    if (parsed.dishes) {
      for (const s of SLOTS) {
        const list = parsed.dishes[s.id]
        if (Array.isArray(list)) base.dishes[s.id] = list
      }
    }
    if (Array.isArray(parsed.history)) base.history = parsed.history
    return base
  } catch {
    return emptyStore()
  }
}

export function useMenuStore() {
  const [store, setStore] = useState<MenuStore>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(store))
    } catch {
      /* 忽略写入失败（如隐私模式） */
    }
  }, [store])

  const addDish = (slot: MealSlot, name: string) => {
    const nm = name.trim()
    if (!nm) return
    setStore((s) => ({
      ...s,
      dishes: { ...s.dishes, [slot]: [...s.dishes[slot], { id: uid(), name: nm }] },
    }))
  }

  const removeDish = (slot: MealSlot, id: string) => {
    setStore((s) => ({
      ...s,
      dishes: { ...s.dishes, [slot]: s.dishes[slot].filter((d) => d.id !== id) },
    }))
  }

  const resetSlot = (slot: MealSlot) => {
    setStore((s) => ({ ...s, dishes: { ...s.dishes, [slot]: defaultDishes(slot) } }))
  }

  const pushHistory = (slot: MealSlot, name: string) => {
    setStore((s) => ({
      ...s,
      history: [{ id: uid(), slot, name, at: Date.now() }, ...s.history].slice(0, 20),
    }))
  }

  return { store, addDish, removeDish, resetSlot, pushHistory }
}
