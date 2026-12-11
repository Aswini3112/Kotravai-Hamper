import { createContext, useContext, useState, useCallback } from 'react'

const NotificationContext = createContext(null)

let notifId = 0

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])

  const addNotification = useCallback(({ type = 'info', title, message, duration = 4000 }) => {
    const id = ++notifId
    setNotifications(prev => [...prev, { id, type, title, message }])
    if (duration > 0) {
      setTimeout(() => removeNotification(id), duration)
    }
    return id
  }, [])

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const notify = {
    success: (title, message) => addNotification({ type: 'success', title, message }),
    error: (title, message) => addNotification({ type: 'error', title, message, duration: 6000 }),
    info: (title, message) => addNotification({ type: 'info', title, message }),
    warning: (title, message) => addNotification({ type: 'warning', title, message }),
  }

  return (
    <NotificationContext.Provider value={{ notifications, notify, removeNotification }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotification() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotification must be used within NotificationProvider')
  return ctx
}
