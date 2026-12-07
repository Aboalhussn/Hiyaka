import { useEffect, useState } from 'react'

const PREFIX = 'hiyaka:'

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* التخزين مو متاح */
  }
}

export function usePersisted<T>(key: string, fallback: T) {
  const [v, setV] = useState<T>(() => load(key, fallback))
  useEffect(() => save(key, v), [key, v])
  return [v, setV] as const
}

export interface Counter {
  id: string
  name: string
  rows: number
  sts: number
  updated: number
}
