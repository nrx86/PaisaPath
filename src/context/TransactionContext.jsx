
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'

import { supabase } from '../lib/supabaseClient'

const TransactionContext = createContext(null)

export function TransactionProvider({ children, userId }) {
  const [transactions, setTransactions] = useState([])
  const [openingBalance, setOpeningBalanceState] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch this user's transactions and profile balance.
  const fetchData = useCallback(async () => {
    if (!userId) {
      setTransactions([])
      setOpeningBalanceState(0)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [transactionResult, profileResult] = await Promise.all([
        supabase
          .from('transactions')
          .select('*')
          .eq('user_id', userId)
          .order('transaction_date', { ascending: false }),

        supabase
          .from('profiles')
          .select('opening_balance')
          .eq('id', userId)
          .single(),
      ])

      if (transactionResult.error) throw transactionResult.error
      if (profileResult.error) throw profileResult.error

      const mappedTransactions = (transactionResult.data || []).map(
        (item) => ({
          ...item,
          date: item.transaction_date,
        })
      )

      setTransactions(mappedTransactions)
      setOpeningBalanceState(Number(profileResult.data.opening_balance))
    } catch (err) {
      console.error('PaisaPath data fetch error:', err)
      setError(err.message || 'Unable to load your financial data.')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    let active = true

    const load = async () => {
      if (!userId) {
        setTransactions([])
        setOpeningBalanceState(0)
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const [transactionResult, profileResult] = await Promise.all([
          supabase
            .from('transactions')
            .select('*')
            .eq('user_id', userId)
            .order('transaction_date', { ascending: false }),

          supabase
            .from('profiles')
            .select('opening_balance')
            .eq('id', userId)
            .single(),
        ])

        if (transactionResult.error) throw transactionResult.error
        if (profileResult.error) throw profileResult.error

        if (!active) return

        setTransactions(
          (transactionResult.data || []).map((item) => ({
            ...item,
            date: item.transaction_date,
          }))
        )

        setOpeningBalanceState(Number(profileResult.data.opening_balance))
      } catch (err) {
        if (!active) return
        console.error('PaisaPath data fetch error:', err)
        setError(err.message || 'Unable to load your financial data.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()

    return () => {
      active = false
    }
  }, [userId])

  // Add a transaction.
  const addTransaction = async (transaction) => {
    if (!userId) throw new Error('You must be logged in.')

    setError(null)

    const { id, transaction_date, date, ...rest } = transaction

    const { data, error: insertError } = await supabase
      .from('transactions')
      .insert({
        ...rest,
        user_id: userId,
        transaction_date: transaction_date || date,
      })
      .select()
      .single()

    if (insertError) {
      setError(insertError.message)
      throw insertError
    }

    const newTransaction = {
      ...data,
      date: data.transaction_date,
    }

    setTransactions((previous) => [newTransaction, ...previous])

    return newTransaction
  }

  // Update a transaction.
  const updateTransaction = async (id, updatedData) => {
    if (!userId) throw new Error('You must be logged in.')

    setError(null)

    const { id: ignoredId, date, transaction_date, ...rest } = updatedData

    const updates = {
      ...rest,
    }

    if (date !== undefined || transaction_date !== undefined) {
      updates.transaction_date = transaction_date || date
    }

    const { data, error: updateError } = await supabase
      .from('transactions')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (updateError) {
      setError(updateError.message)
      throw updateError
    }

    const updatedTransaction = {
      ...data,
      date: data.transaction_date,
    }

    setTransactions((previous) =>
      previous.map((item) =>
        item.id === id ? updatedTransaction : item
      )
    )

    return updatedTransaction
  }

  // Delete a transaction.
  const deleteTransaction = async (id) => {
    if (!userId) throw new Error('You must be logged in.')

    setError(null)

    const { error: deleteError } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (deleteError) {
      setError(deleteError.message)
      throw deleteError
    }

    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    )
  }

  // Update opening balance in the user's profile.
  const setOpeningBalance = async (value) => {
    if (!userId) throw new Error('You must be logged in.')

    const nextValue =
      typeof value === 'function'
        ? value(openingBalance)
        : value

    const numericValue = Number(nextValue)

    if (!Number.isFinite(numericValue)) {
      throw new Error('Opening balance must be a valid number.')
    }

    setError(null)

    const { error: balanceError } = await supabase
      .from('profiles')
      .update({ opening_balance: numericValue })
      .eq('id', userId)

    if (balanceError) {
      setError(balanceError.message)
      throw balanceError
    }

    setOpeningBalanceState(numericValue)
  }

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        openingBalance,
        setOpeningBalance,
        loading,
        error,
        refreshTransactions: fetchData,
      }}
    >
      {children}
    </TransactionContext.Provider>
  )
}

export function useTransactions() {
  const context = useContext(TransactionContext)

  if (!context) {
    throw new Error(
      'useTransactions must be used inside TransactionProvider'
    )
  }

  return context
}
