"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Music, Cloud, Newspaper, Film, Notebook, Moon, Sun, LogIn, LogOut } from "lucide-react"

interface NavbarProps {
  darkMode: boolean
  setDarkMode: (value: boolean) => void
}

export default function Navbar({ darkMode, setDarkMode }: NavbarProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const navigate = useNavigate()

  // 🔍 Check login status from localStorage
  useEffect(() => {
    const checkLoginStatus = () => {
      const token = localStorage.getItem("token")
      setIsLoggedIn(!!token)
    }

    checkLoginStatus()

    // Listen for token changes across tabs or same tab (custom event)
    window.addEventListener("storage", checkLoginStatus)
    window.addEventListener("tokenChange", checkLoginStatus)

    return () => {
      window.removeEventListener("storage", checkLoginStatus)
      window.removeEventListener("tokenChange", checkLoginStatus)
    }
  }, [])

  // 🔐 Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token")
    setIsLoggedIn(false)
    // Dispatch event so other components can detect logout
    window.dispatchEvent(new Event("tokenChange"))
    navigate("/login")
  }

  // 🔐 Handle login redirect
  const handleLogin = () => {
    navigate("/login")
  }

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800"
    >
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Left Section: Logo + Links */}
        <div className="flex items-center gap-8">
          <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">D</span>
            </div>
            <span className="text-xl font-bold text-white hidden sm:inline">Dashboard</span>
          </motion.div>

          <div className="hidden md:flex items-center gap-6">
            {[
              { icon: Music, label: "Music" },
              { icon: Cloud, label: "Weather" },
              { icon: Newspaper, label: "News" },
              { icon: Film, label: "Movies" },
              { icon: Notebook, label: "Notes" },
            ].map((item, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.1 }}
                className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                <item.icon size={18} />
                <span className="text-sm">{item.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Section: Dark Mode + Auth Buttons */}
        <div className="flex items-center gap-3">
          {/* 🌗 Dark/Light Toggle */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-slate-600" />}
          </motion.button>

          {/* 🔐 Login / Logout */}
          {isLoggedIn ? (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-red-500 to-orange-600 text-white font-medium hover:opacity-90 transition"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogin}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium hover:opacity-90 transition"
            >
              <LogIn size={16} />
              <span>Login</span>
            </motion.button>
          )}
        </div>
      </div>
    </motion.nav>
  )
}
