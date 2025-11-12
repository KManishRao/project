"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Newspaper,
  ExternalLink,
  Filter,
  Sparkles,
  MapPin,
  TrendingUp,
  Cpu,
  Landmark,
} from "lucide-react";
import { Card } from "@/components/ui/card";

type Article = {
  title: string;
  description?: string;
  url: string;
  image?: string;
  publishedAt?: string;
  source?: { name?: string };
};

const API_KEY = "96e25133d8138ddfd36a80f6e15a0661";
const BASE_URL = "https://gnews.io/api/v4";

const ALLOWED_SOURCES = [
  "Times of India",
  "Hindustan Times",
  "The Indian Express",
  "The Hindu",
  "India Today",
  "Deccan Herald",
  "BBC",
  "CNN",
  "Reuters",
  "Al Jazeera",
  "The Guardian",
  "NDTV",
  "Film Companion",
  "Variety",
  "Bollywood Hungama",
  "Pinkvilla",
  "ESPN",
  "Sky Sports",
  "The Hindu Business Line",
  "Cricbuzz",
];

const CATEGORIES = [
  { key: "for-you", label: "For You" },
  { key: "local", label: "Local News" },
  { key: "dk_region", label: "Dakshina Kannada" },
  { key: "nation", label: "National" },
  { key: "politics", label: "Politics" },
  { key: "sports", label: "Sports" },
  { key: "entertainment", label: "Entertainment" },
  { key: "technology", label: "Technology" },
];

export default function NewsComponent() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("for-you");
  const [locationEnabled, setLocationEnabled] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<{ place?: string; city?: string; region?: string }>({});

  // Location handling for local category
  useEffect(() => {
    if (category !== "local") return;

    async function getLocation() {
      if (!navigator.geolocation) {
        setError("Geolocation is not supported by your browser.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            setLocationEnabled(true);
            const { latitude, longitude } = pos.coords;

            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await res.json();

            const place =
              data.address?.suburb ||
              data.address?.village ||
              data.address?.town ||
              data.address?.neighbourhood ||
              data.address?.hamlet;
            const city =
              data.address?.city ||
              data.address?.district ||
              data.address?.municipality ||
              data.address?.county;
            const region = data.address?.state || data.address?.region;

            if (!city && !region) {
              setError("Unable to determine your exact location. Try again later.");
            }

            setUserLocation({ place, city, region });
          } catch (e) {
            console.error("Reverse geocoding failed:", e);
            setError("Failed to fetch location details.");
          }
        },
        (err) => {
          console.error("Location permission denied:", err);
          setLocationEnabled(false);
          setError("Please enable location access in your browser to view local news.");
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }

    getLocation();
  }, [category]);

  // Fetch news whenever category or location changes
  useEffect(() => {
    if (category === "local" && locationEnabled && userLocation.city) {
      fetchNews("local");
    } else {
      fetchNews(category);
    }
  }, [category, userLocation, locationEnabled]);

  async function fetchMany(urls: string[]): Promise<Article[]> {
    const results = await Promise.allSettled(
      urls.map((u) => fetch(u).then((r) => r.json()))
    );
    const all: Article[] = [];
    for (const r of results) {
      if (r.status === "fulfilled" && Array.isArray(r.value?.articles)) {
        all.push(...r.value.articles);
      }
    }
    return all;
  }

  async function fetchNews(cat: string) {
    setLoading(true);
    setError("");
    try {
      let items: Article[] = [];

      if (cat === "local" && locationEnabled && userLocation.city) {
        const queries = [userLocation.place, userLocation.city, userLocation.region]
          .filter(Boolean)
          .map((q) => `"${q}"`)
          .join(" OR ");
        const url = `${BASE_URL}/search?q=${encodeURIComponent(
          queries
        )}&lang=en&country=in&max=150&token=${API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();
        items = data?.articles || [];
      }
      else if (cat === "dk_region") {
        // Dakshina Kannada specific places
        const localTowns = [
          "Mangaluru",
          "Mangalore",
          "Sullia",
          "Dharmasthala",
          "Belthangady",
          "Puttur",
          "Vittla",
          "Bantwal",
        ];
        const queries = localTowns
          .map((t) => `"${t}"`)
          .join(" OR ");
        const url = `${BASE_URL}/search?q=${encodeURIComponent(
          queries
        )}&lang=en&country=in&max=150&token=${API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();
        items = data?.articles || [];
      }
      else if (cat === "politics") {
        const queries = [
          "Indian politics OR parliament OR election OR government OR Prime Minister OR political parties",
          "World politics OR global affairs OR international relations OR diplomacy OR UN OR White House OR Kremlin",
          "elections OR political reforms OR democracy OR foreign policy OR war and peace OR political debate",
        ];
        const urls = queries.map(
          (q) =>
            `${BASE_URL}/search?q=${encodeURIComponent(q)}&lang=en&max=100&token=${API_KEY}`
        );
        items = await fetchMany(urls);
      }
      else if (cat === "sports") {
        const queries = [
          "cricket OR IPL OR World Cup OR T20 OR ODI OR Test match OR Virat Kohli OR Rohit Sharma OR BCCI",
          "football OR soccer OR FIFA OR Premier League OR La Liga OR UEFA OR Messi OR Ronaldo",
          "hockey OR FIH OR Indian Hockey Team OR Asian Games hockey",
          "basketball OR NBA OR FIBA OR Indian basketball team",
          "volleyball OR pro volleyball OR Indian volleyball league",
          "kabaddi OR Pro Kabaddi League OR PKL OR Indian kabaddi team",
          "golf OR PGA OR LPGA OR Indian golf OR Masters Tournament",
          "sports highlights OR live scores OR tournaments OR match results OR athletes OR championships",
        ];
        const urls = queries.map(
          (q) =>
            `${BASE_URL}/search?q=${encodeURIComponent(q)}&lang=en&country=in&max=120&token=${API_KEY}`
        );
        items = await fetchMany(urls);
      }
      else if (cat === "entertainment") {
        const queries = [
          "Bollywood OR Hollywood OR Kollywood OR Tollywood OR Mollywood OR Sandalwood film news",
          "actors directors producers movies trailers box office reviews awards",
        ];
        const urls = queries.map(
          (q) =>
            `${BASE_URL}/search?q=${encodeURIComponent(q)}&lang=en&country=in&max=100&token=${API_KEY}`
        );
        items = await fetchMany(urls);
      }
      else {
        const url = `${BASE_URL}/top-headlines?topic=${cat}&lang=en&country=in&max=100&token=${API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();
        items = data?.articles || [];
      }

      if (!items.length) throw new Error("No news found.");

      const filtered = items.filter(
        (a) =>
          a.source?.name &&
          ALLOWED_SOURCES.some((s) =>
            a.source!.name!.toLowerCase().includes(s.toLowerCase())
          )
      );

      setArticles(filtered.length ? filtered.slice(0, 150) : items.slice(0, 150));
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to fetch news");
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }

  function formatPublishedDate(dateString?: string): string {
    if (!dateString) return "Date unknown";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Invalid date";
    }
  }

  const headerTitle = useMemo(
    () => CATEGORIES.find((c) => c.key === category)?.label || "News",
    [category]
  );

  const getIcon = (key: string) => {
    switch (key) {
      case "politics":
        return <Landmark size={22} className="text-white" />;
      case "sports":
        return <TrendingUp size={22} className="text-white" />;
      case "local":
        return <MapPin size={22} className="text-white" />;
      case "dk_region":
        return <MapPin size={22} className="text-white" />;
      case "for-you":
        return <Sparkles size={22} className="text-white" />;
      default:
        return <Newspaper size={22} className="text-white" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 overflow-hidden hover:shadow-xl transition-shadow">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex flex-col">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                {getIcon(category)}
                {headerTitle}
              </h2>

              {category === "local" && (
                <div className="mt-1 text-sm text-slate-300 flex items-center gap-1">
                  <MapPin size={14} />
                  {locationEnabled && userLocation.city ? (
                    <span>
                      {[userLocation.place, userLocation.city, userLocation.region]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  ) : (
                    <span className="text-yellow-400">
                      Please enable location access to view your local news
                    </span>
                  )}
                </div>
              )}

              {/* AI Recommendation note */}
              <div className="mt-2 text-sm text-indigo-400 flex items-center gap-1">
                <Cpu size={14} />
                <span>AI-recommended news provided based on your reading preferences.</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Filter size={18} className="text-slate-400" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Loading/Error */}
          {loading && (
            <p className="text-slate-400 text-sm">
              {category === "local"
                ? "Fetching local headlines..."
                : "Loading latest news..."}
            </p>
          )}
          {error && !loading && <p className="text-red-400 text-sm">{error}</p>}

          {/* Articles List */}
          <div className="space-y-4 mt-4">
            {!loading &&
              !error &&
              articles.map((a, i) => (
                <motion.div
                  key={(a.url || "") + i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  whileHover={{ x: 4 }}
                  className="flex gap-4 p-3 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors group"
                >
                  <a href={a.url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={a.image || "https://via.placeholder.com/150?text=No+Image"}
                      alt={a.title}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                  </a>
                  <div className="flex-1 min-w-0">
                    <a href={a.url} target="_blank" rel="noopener noreferrer">
                      <p className="text-white font-medium line-clamp-2 group-hover:text-orange-400 transition-colors">
                        {a.title}
                      </p>
                    </a>
                    <p className="text-slate-400 text-xs mt-1">{a.source?.name || "Unknown Source"}</p>
                    <p className="text-slate-500 text-xs">{formatPublishedDate(a.publishedAt)}</p>
                  </div>
                  <ExternalLink size={16} className="text-slate-500 mt-1" />
                </motion.div>
              ))}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
