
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

  useEffect(() => {
    localStorage.setItem(
      'paisapath_transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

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

  return (
    <TransactionContext.Provider
      value={{ transactions, addTransaction }}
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
