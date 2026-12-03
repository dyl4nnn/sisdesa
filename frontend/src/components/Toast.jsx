import { useEffect } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export default function Toast({ toasts, remove }) {
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} remove={remove} />
      ))}
    </div>
  )
}

function ToastItem({ toast, remove }) {
  useEffect(() => {
    const timer = setTimeout(() => remove(toast.id), 3500)
    return () => clearTimeout(timer)
  }, [toast.id, remove])

  const isSuccess = toast.type === 'success'
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium min-w-[280px] animate-slide-in
      ${isSuccess ? 'bg-white border-desa-200 text-desa-800' : 'bg-white border-red-200 text-red-800'}`}>
      {isSuccess
        ? <CheckCircle size={18} className="text-desa-600 flex-shrink-0" />
        : <XCircle    size={18} className="text-red-500 flex-shrink-0" />}
      <span className="flex-1">{toast.message}</span>
      <button onClick={() => remove(toast.id)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
        <X size={14} />
      </button>
    </div>
  )
}

// Hook untuk pakai Toast
import { useState, useCallback } from 'react'
export function useToast() {
  const [toasts, setToasts] = useState([])
  const add = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
  }, [])
  const remove = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])
  return { toasts, toast: add, remove }
}
