"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Film, Star, Play } from "lucide-react"
import { Card } from "@/components/ui/card"

const recommendedMovies = [
  {
    id: 1,
    title: "Cosmic Adventure",
    rating: 8.5,
    genre: "Sci-Fi",
    image: "/sci-fi-movie-poster.png",
  },
  {
    id: 2,
    title: "Mystery Unfolds",
    rating: 8.2,
    genre: "Thriller",
    image: "/thriller-movie.jpg",
  },
  {
    id: 3,
    title: "Love in Paris",
    rating: 7.9,
    genre: "Romance",
    image: "/romance-movie.png",
  },
]

export default function MoviesComponent() {
  const [hoveredMovie, setHoveredMovie] = useState<number | null>(null)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 overflow-hidden hover:shadow-xl transition-shadow">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-gradient-to-br from-pink-500 to-rose-600">
              <Film size={24} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Movies</h2>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {recommendedMovies.map((movie) => (
              <motion.div
                key={movie.id}
                onMouseEnter={() => setHoveredMovie(movie.id)}
                onMouseLeave={() => setHoveredMovie(null)}
                whileHover={{ scale: 1.05 }}
                className="relative rounded-lg overflow-hidden cursor-pointer group"
              >
                <img src={movie.image || "/placeholder.svg"} alt={movie.title} className="w-full h-32 object-cover" />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: hoveredMovie === movie.id ? 1 : 0 }}
                  className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 transition-opacity"
                >
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 rounded-full bg-gradient-to-r from-pink-500 to-rose-600"
                  >
                    <Play size={16} className="text-white fill-white" />
                  </motion.button>
                  <div className="text-center">
                    <p className="text-white text-xs font-medium line-clamp-1">{movie.title}</p>
                    <div className="flex items-center gap-1 justify-center mt-1">
                      <Star size={12} className="text-yellow-400 fill-yellow-400" />
                      <span className="text-yellow-400 text-xs">{movie.rating}</span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
