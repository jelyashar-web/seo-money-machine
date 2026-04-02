'use client'

import { createContext, useContext, useEffect, ReactNode } from 'react'

interface RTLContextType {
  isRTL: boolean
}

const RTLContext = createContext<RTLContextType>({ isRTL: true })

export function useRTL() {
  return useContext(RTLContext)
}

interface RTLWrapperProps {
  children: ReactNode
}

export function RTLWrapper({ children }: RTLWrapperProps) {
  useEffect(() => {
    document.documentElement.dir = 'rtl'
    document.documentElement.lang = 'he'
  }, [])

  return (
    <RTLContext.Provider value={{ isRTL: true }}>
      <div dir="rtl" className="text-right">{children}</div>
    </RTLContext.Provider>
  )
}
