import { createContext, useContext, useState, useCallback } from 'react'

const HamperContext = createContext(null)

const DEFAULT_BUDGET = 1200

export function HamperProvider({ children }) {
  const [items, setItems] = useState([])
  const [hamperName, setHamperName] = useState('')
  const [message, setMessage] = useState('')
  const [logoFile, setLogoFile] = useState(null)
  const [budgetPerHamper, setBudgetPerHamper] = useState(DEFAULT_BUDGET)
  const [quantity, setQuantity] = useState(50)

  const addItem = useCallback((product) => {
    setItems(prev => {
      const existing = prev.find(i => i.id === product.id)
      if (existing) {
        return prev.map(i => i.id === product.id
          ? { ...i, qty: i.qty + 1 }
          : i
        )
      }
      return [...prev, { ...product, qty: 1 }]
    })
  }, [])

  const removeItem = useCallback((productId) => {
    setItems(prev => prev.filter(i => i.id !== productId))
  }, [])

  const updateQty = useCallback((productId, qty) => {
    if (qty <= 0) {
      setItems(prev => prev.filter(i => i.id !== productId))
    } else {
      setItems(prev => prev.map(i => i.id === productId ? { ...i, qty } : i))
    }
  }, [])

  const clearHamper = useCallback(() => {
    setItems([])
    setHamperName('')
    setMessage('')
    setLogoFile(null)
  }, [])

  const totalCost = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const budgetUsed = totalCost
  const budgetRemaining = budgetPerHamper - totalCost
  const isOverBudget = totalCost > budgetPerHamper
  const itemCount = items.reduce((sum, i) => sum + i.qty, 0)

  return (
    <HamperContext.Provider value={{
      items,
      hamperName,
      setHamperName,
      message,
      setMessage,
      logoFile,
      setLogoFile,
      budgetPerHamper,
      setBudgetPerHamper,
      quantity,
      setQuantity,
      addItem,
      removeItem,
      updateQty,
      clearHamper,
      totalCost,
      budgetUsed,
      budgetRemaining,
      isOverBudget,
      itemCount,
    }}>
      {children}
    </HamperContext.Provider>
  )
}

export function useHamper() {
  const ctx = useContext(HamperContext)
  if (!ctx) throw new Error('useHamper must be used within HamperProvider')
  return ctx
}
