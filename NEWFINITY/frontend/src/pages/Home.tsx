import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Navbar from "@/components/navbar"
import Music from "@/components/music"
import Weather from "@/components/weather"
import News from "@/components/news"
// import Movies from "@/components/movies"
import Notepad from "@/components/notepad"

export default function Home() {
  const [darkMode, setDarkMode] = useState(true)

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [darkMode])

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? "dark bg-slate-950" : "bg-white"
      }`}
    >
      {/* <Navbar darkMode={darkMode} setDarkMode={setDarkMode} /> */}

      <main className="pt-24 px-4 pb-12">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 mb-2">
              Dashboard
            </h1>
            <p className="text-slate-400">
              Your personal hub for music, weather, news, movies, and notes
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {/* 🎵 Music */}
              <div className="h-[80vh] overflow-y-scroll">
                <Music />
              </div>

              {/* 🌤 Weather */}
              <div className="h-[80vh] overflow-y-scroll">
                <Weather />
              </div>

              {/* 📰 News */}
              <div className="h-[80vh] overflow-y-scroll">
                <News />
              </div>

              {/* 🗒️ Notepad */}
              <div className="md:col-span-2 lg:col-span-3 mt-6">
                <Notepad />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
