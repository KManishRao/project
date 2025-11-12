"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Music,
  Search,
  Play,
  Pause,
  Heart,
  Sparkles,
  TrendingUp,
  Filter,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

// ---------- TYPES ----------
type Track = {
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100: string;
  previewUrl?: string;
  collectionName?: string;
  primaryGenreName?: string;
  trackTimeMillis?: number;
};

type MusicProfile = {
  genres: Record<string, number>;
  artists: Record<string, number>;
  tracks: Record<string, number>;
  playHistory: number[];
  likedTracks: Set<number>;
  lastUpdated: number;
  totalPlays: number;
};

// ---------- CONSTANTS ----------
const STORAGE_KEY = "music_ai_profile_v1";

// Simplified and improved categories
const GENRE_MOODS = [
  {
    key: "romantic",
    label: "Romantic",
    emoji: "💕",
    keywords: ["love", "romantic", "ishq", "pyar", "valentine", "dil", "prem", "tum", "tera", "heart"],
  },
  {
    key: "sad",
    label: "Sad",
    emoji: "😢",
    keywords: ["sad", "cry", "heartbreak", "miss", "bekhayali", "dard", "yaad", "tears", "lonely"],
  },
  {
    key: "happy",
    label: "Happy",
    emoji: "😊",
    keywords: ["happy", "joy", "fun", "dance", "party", "celebrate", "smile", "energy"],
  },
  {
    key: "melody",
    label: "Melody",
    emoji: "🎵",
    keywords: [
      "melody",
      "tune",
      "classical",
      "raag",
      "ghazal",
      "soft",
      "soulful",
      "soothing",
      "peaceful",
      "violin",
      "flute",
      "piano",
      "acoustic",
      "slow",
      "romantic melody",
    ],
  },
  {
    key: "retro",
    label: "Old Classics",
    emoji: "📻",
    keywords: [
      "old",
      "classic",
      "retro",
      "evergreen",
      "vintage",
      "70s",
      "80s",
      "90s",
      "kishore",
      "r.d. burman",
      "lata",
      "mohammed rafi",
      "asha bhosle",
    ],
  },
];

// Simplified section selector
const MUSIC_SECTIONS = [
  { key: "for-you", label: "For You" },
  { key: "all", label: "All" },
  ...GENRE_MOODS.map((m) => ({ key: m.key, label: m.label })),
];

// ---------- UTILITIES ----------
function loadProfile(): MusicProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        likedTracks: new Set(parsed.likedTracks || []),
      };
    }
  } catch {}
  return {
    genres: {},
    artists: {},
    tracks: {},
    playHistory: [],
    likedTracks: new Set(),
    lastUpdated: Date.now(),
    totalPlays: 0,
  };
}

function saveProfile(p: MusicProfile) {
  try {
    const toSave = {
      ...p,
      likedTracks: Array.from(p.likedTracks),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {}
}

function bump(map: Record<string, number>, key: string, by: number) {
  if (!key) return;
  map[key] = (map[key] || 0) + by;
}

function categorizeTrack(track: Track): string[] {
  const text = `${track.trackName ?? ""} ${track.collectionName ?? ""} ${
    track.primaryGenreName ?? ""
  } ${track.artistName ?? ""}`.toLowerCase();

  const matched: string[] = [];

  GENRE_MOODS.forEach((mood) => {
    if (mood.keywords.some((kw) => text.includes(kw))) matched.push(mood.key);
  });

  return matched.length > 0 ? matched : ["general"];
}

function computeTrackScore(track: Track, profile: MusicProfile, section?: string): number {
  let score = 0;
  const trackGenres = categorizeTrack(track);

  trackGenres.forEach((g) => (score += (profile.genres[g] || 0) * 0.4));
  score += (profile.artists[track.artistName] || 0) * 0.25;
  score += (profile.tracks[track.trackId.toString()] || 0) * 0.2;

  if (profile.likedTracks.has(track.trackId)) score += 0.15;
  if (!profile.playHistory.includes(track.trackId)) score += 0.05;

  if (section && section !== "for-you" && section !== "all") {
    if (trackGenres.includes(section)) score += 0.35;
  }

  return score;
}

function buildBuckets(tracks: Track[]) {
  const buckets: Record<string, Track[]> = { all: [...tracks], "for-you": [] };
  GENRE_MOODS.forEach((m) => (buckets[m.key] = []));

  for (const t of tracks) {
    const cats = categorizeTrack(t);
    for (const c of cats) if (buckets[c]) buckets[c].push(t);
  }
  return buckets;
}

// ---------- MAIN COMPONENT ----------
export default function MusicComponent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [allTracks, setAllTracks] = useState<Track[]>([]);
  const [buckets, setBuckets] = useState<Record<string, Track[]>>({});
  const [displayTracks, setDisplayTracks] = useState<Track[]>([]);
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState<number | null>(null);
  const [profile, setProfile] = useState<MusicProfile>(loadProfile);
  const [section, setSection] = useState<string>("for-you");

  useEffect(() => saveProfile(profile), [profile]);

  const fetchFromItunes = async (query: string, attribute?: "artistTerm" | "albumTerm") => {
    const baseUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(
      query
    )}&media=music&entity=musicTrack&limit=120`;
    const url = attribute ? `${baseUrl}&attribute=${attribute}` : baseUrl;

    const res = await fetch(url);
    const data = await res.json();
    if (data?.results?.length > 0) {
      const valid: Track[] = data.results.filter((t: Track) => t.previewUrl);
      return valid;
    }
    return [];
  };

  const searchMusic = async () => {
    if (!searchQuery.trim()) {
      setError("Please enter an artist, movie, or song name.");
      return;
    }

    setError("Searching...");
    setAllTracks([]);
    setBuckets({});
    setDisplayTracks([]);

    try {
      let results = await fetchFromItunes(searchQuery, "artistTerm");

      if (results.length === 0) {
        results = await fetchFromItunes(searchQuery, "albumTerm");
      }
      if (results.length === 0) {
        results = await fetchFromItunes(searchQuery);
      }

      if (results.length > 0) {
        const unique = Array.from(new Map(results.map((t) => [t.trackId, t])).values());
        setAllTracks(unique);
        const b = buildBuckets(unique);
        setBuckets(b);

        const ranked =
          section === "for-you"
            ? rankTracks(unique, "for-you")
            : rankTracks(b[section] ?? unique, section);
        setDisplayTracks(ranked);
        setError("");
      } else {
        setError("No songs found. Try another name.");
      }
    } catch {
      setError("Failed to fetch songs. Please try again.");
    }
  };

  function rankTracks(list: Track[], activeSection: string) {
    return list
      .map((t) => ({ t, s: computeTrackScore(t, profile, activeSection) }))
      .sort((a, b) => b.s - a.s)
      .map((x) => x.t)
      .slice(0, 60);
  }

  useEffect(() => {
    if (!allTracks.length) return;
    const list =
      section === "for-you"
        ? rankTracks(allTracks, "for-you")
        : section === "all"
        ? rankTracks(allTracks, "all")
        : rankTracks(buckets[section] ?? [], section);
    setDisplayTracks(list);
  }, [section, allTracks, buckets, profile]);

  const recordPlay = (track: Track) => {
    setPlaying(track.trackId);
    setProfile((p) => {
      const copy = structuredClone(p);
      copy.playHistory.unshift(track.trackId);
      if (copy.playHistory.length > 200) copy.playHistory.pop();
      categorizeTrack(track).forEach((g) => bump(copy.genres, g, 1.5));
      bump(copy.artists, track.artistName, 1.2);
      bump(copy.tracks, track.trackId.toString(), 0.8);
      copy.totalPlays++;
      copy.lastUpdated = Date.now();
      return copy;
    });
  };

  const toggleLike = (trackId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setProfile((p) => {
      const copy = structuredClone(p);
      if (copy.likedTracks.has(trackId)) copy.likedTracks.delete(trackId);
      else copy.likedTracks.add(trackId);
      copy.lastUpdated = Date.now();
      return copy;
    });
  };

  const headerTitle = useMemo(
    () => MUSIC_SECTIONS.find((s) => s.key === section)?.label || "Music",
    [section]
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <Card className="bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700 overflow-hidden hover:shadow-xl transition-shadow">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
                <Music size={24} className="text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white capitalize">
                  {headerTitle}
                  {section === "for-you" && " (Personalized)"}
                </h2>
                {profile.totalPlays > 0 && (
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                    <TrendingUp size={12} />
                    {profile.totalPlays} plays • {profile.likedTracks.size} liked
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Filter size={18} className="text-slate-400" />
              <select
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="bg-slate-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none"
              >
                {MUSIC_SECTIONS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex gap-2 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 text-slate-500" size={18} />
              <Input
                placeholder="Search singer, movie, or song..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchMusic()}
                className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
              />
            </div>
            <button
              onClick={searchMusic}
              className="px-6 py-2 rounded-md bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:opacity-90 transition"
            >
              Search
            </button>
          </div>

          {error && <p className="text-slate-400 mb-4 text-sm">{error}</p>}

          {displayTracks.length > 0 && (
            <div className="space-y-3">
              {section === "for-you" && (
                <div className="mb-2 p-3 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-600/10 border border-green-500/20">
                  <p className="text-green-400 text-sm flex items-center gap-2">
                    <Sparkles size={16} />
                    AI recommendations based on your likes & plays
                  </p>
                </div>
              )}

              {displayTracks.map((track) => (
                <motion.div
                  key={track.trackId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  whileHover={{ x: 4 }}
                  onClick={() => recordPlay(track)}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-700/50 hover:bg-slate-700 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={track.artworkUrl100}
                      alt={track.trackName}
                      className="w-14 h-14 rounded-md object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{track.trackName}</p>
                      <p className="text-slate-400 text-sm truncate">
                        {track.artistName} {track.collectionName ? `• ${track.collectionName}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      onClick={(e) => toggleLike(track.trackId, e)}
                      className="p-2 rounded-lg hover:bg-slate-600 transition-colors"
                    >
                      <Heart
                        size={18}
                        className={
                          profile.likedTracks.has(track.trackId)
                            ? "text-red-400 fill-red-400"
                            : "text-slate-500"
                        }
                      />
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        recordPlay(track);
                      }}
                      className="p-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600"
                    >
                      {track.trackId === playing ? (
                        <Pause size={18} className="text-white" />
                      ) : (
                        <Play size={18} className="text-white" />
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {playing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 rounded-lg bg-slate-700 border border-slate-600"
            >
              <audio
                controls
                autoPlay
                src={allTracks.find((t) => t.trackId === playing)?.previewUrl}
                onEnded={() => setPlaying(null)}
                className="w-full"
              />
            </motion.div>
          )}

          {displayTracks.length === 0 && !error && (
            <div className="text-center py-12">
              <Music size={48} className="text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg mb-2">Search to get started</p>
              <p className="text-slate-500 text-sm">
                Try searching a singer (e.g., “Arijit Singh”) or movie/album (e.g., “Aashiqui 2”)
              </p>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
