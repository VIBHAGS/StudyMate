"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect } from "react"

interface User {
  username: string
  sessionId: string
  loginTime: Date
}

interface UserContextType {
  user: User | null
  login: (username: string) => void
  logout: () => void
  isLoading: boolean
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load user session from localStorage on mount
    const loadUserSession = () => {
      try {
        const storedUser = localStorage.getItem("studymate_user")
        const storedSession = localStorage.getItem("studymate_session")

        if (storedUser && storedSession) {
          const sessionData = JSON.parse(storedSession)
          const loginTime = new Date(sessionData.loginTime)

          // Check if session is still valid (24 hours)
          const now = new Date()
          const hoursSinceLogin = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60)

          if (hoursSinceLogin < 24) {
            setUser({
              username: storedUser,
              sessionId: sessionData.sessionId,
              loginTime,
            })
          } else {
            // Session expired, clear storage
            localStorage.removeItem("studymate_user")
            localStorage.removeItem("studymate_session")
          }
        }
      } catch (error) {
        console.error("Error loading user session:", error)
        // Clear corrupted data
        localStorage.removeItem("studymate_user")
        localStorage.removeItem("studymate_session")
      } finally {
        setIsLoading(false)
      }
    }

    loadUserSession()
  }, [])

  const login = (username: string) => {
    const sessionId = Math.random().toString(36).substr(2, 9)
    const loginTime = new Date()

    const newUser: User = {
      username: username.trim(),
      sessionId,
      loginTime,
    }

    setUser(newUser)

    // Store in localStorage
    localStorage.setItem("studymate_user", newUser.username)
    localStorage.setItem(
      "studymate_session",
      JSON.stringify({
        sessionId: newUser.sessionId,
        loginTime: newUser.loginTime.toISOString(),
      }),
    )
  }

  const logout = () => {
    setUser(null)

    // Clear localStorage
    localStorage.removeItem("studymate_user")
    localStorage.removeItem("studymate_session")

    // Clear user-specific data
    if (user) {
      localStorage.removeItem(`studymate_messages_${user.username}`)
      localStorage.removeItem(`studymate_processed_${user.username}`)
    }
  }

  return <UserContext.Provider value={{ user, login, logout, isLoading }}>{children}</UserContext.Provider>
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider")
  }
  return context
}
