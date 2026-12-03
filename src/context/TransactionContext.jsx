
import { createContext, useContext, useEffect, useState } from 'react'
import { initialTransactions } from '../data/demoData'

const TransactionContext = createContext(null)

export function TransactionProvider({ children }) {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem('paisapath_transactions')
      return saved ? JSON.parse(saved) : initialTransactions
    } catch {
      return initialTransactions
    }
  })

  const [openingBalance, setOpeningBalance] = useState(() => {
    try {
      const saved = localStorage.getItem('paisapath_opening_balance')
      return saved !== null ? Number(saved) : 0
    } catch {
      return 0
    }
  })

  useEffect(() => {
    localStorage.setItem(
      'paisapath_transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  useEffect(() => {
    localStorage.setItem(
      'paisapath_opening_balance',
      String(openingBalance)
    )
  }, [openingBalance])

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: Date.now(),
    }

    setTransactions((previous) => [
      newTransaction,
      ...previous,
    ])
  }

  const updateTransaction = (id, updatedData) => {
    setTransactions((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, ...updatedData }
          : item
      )
    )
  }

  const deleteTransaction = (id) => {
    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    )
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
