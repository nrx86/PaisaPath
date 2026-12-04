
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'

import { supabase } from '../lib/supabaseClient'

const BudgetContext = createContext(null)

function toMonthKey(date) {
  return String(date).slice(0, 7)
}

function toDatabaseMonth(monthKey) {
  return `${monthKey}-01`
}

function mapBudgetRows(rows) {
  return (rows || []).reduce((result, item) => {
    const monthKey = toMonthKey(item.month)

    if (!result[monthKey]) {
      result[monthKey] = {}
    }

    result[monthKey][item.category] = Number(item.monthly_limit)

    return result
  }, {})
}

export function BudgetProvider({ children, userId }) {
  const [budgets, setBudgets] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchBudgets = useCallback(async () => {
    if (!userId) {
      setBudgets({})
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('budgets')
        .select('*')
        .eq('user_id', userId)
        .order('month', { ascending: false })

      if (fetchError) throw fetchError

      setBudgets(mapBudgetRows(data))
    } catch (err) {
      console.error('PaisaPath budget fetch error:', err)
      setError(err.message || 'Unable to load budgets.')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let active = true

    const load = async () => {
      if (!userId) {
        setBudgets({})
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const { data, error: fetchError } = await supabase
          .from('budgets')
          .select('*')
          .eq('user_id', userId)
          .order('month', { ascending: false })

        if (fetchError) throw fetchError

        if (active) {
          setBudgets(mapBudgetRows(data))
        }
      } catch (err) {
        if (!active) return

        console.error('PaisaPath budget fetch error:', err)
        setError(err.message || 'Unable to load budgets.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()

    return () => {
      active = false
    }
  }, [userId])

  const saveBudget = async (category, amount, monthKey) => {
    if (!userId) throw new Error('You must be logged in.')

    const numericAmount = Number(amount)

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error('Budget amount must be greater than zero.')
    }

    setError(null)

    const { data, error: saveError } = await supabase
      .from('budgets')
      .upsert(
        {
          user_id: userId,
          category,
          month: toDatabaseMonth(monthKey),
          monthly_limit: numericAmount,
        },
        {
          onConflict: 'user_id,category,month',
        }
      )
      .select()
      .single()

    if (saveError) {
      setError(saveError.message)
      throw saveError
    }

    setBudgets((previous) => ({
      ...previous,
      [monthKey]: {
        ...previous[monthKey],
        [category]: Number(data.monthly_limit),
      },
    }))

    return data
  }

  const deleteBudget = async (category, monthKey) => {
    if (!userId) throw new Error('You must be logged in.')

    setError(null)

    const { error: deleteError } = await supabase
      .from('budgets')
      .delete()
      .eq('user_id', userId)
      .eq('category', category)
      .eq('month', toDatabaseMonth(monthKey))

    if (deleteError) {
      setError(deleteError.message)
      throw deleteError
    }

    setBudgets((previous) => {
      const updatedMonth = { ...(previous[monthKey] || {}) }
      delete updatedMonth[category]

      return {
        ...previous,
        [monthKey]: updatedMonth,
      }
    })
  }

  return (
    <BudgetContext.Provider
      value={{
        budgets,
        saveBudget,
        deleteBudget,
        loading,
        error,
        refreshBudgets: fetchBudgets,
      }}
    >
      {children}
    </BudgetContext.Provider>
  )
}

export function useBudgets() {
  const context = useContext(BudgetContext)

  if (!context) {
    throw new Error('useBudgets must be used inside BudgetProvider')
  }

  return context
}
