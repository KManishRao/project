"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Notebook,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Star,
  Search,
  Sun,
  Moon,
  Download,
  Upload,
  Sparkles,
  Calendar,
  BarChart2,
  Tag,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  favorite?: boolean;
  tags?: string[];
  reminder?: string;
}

export default function SmartNotepad() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [reminder, setReminder] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [darkMode, setDarkMode] = useState(true);

  // ✅ Load from localStorage only once on mount
useEffect(() => {
  const savedNotes = localStorage.getItem("notes");
  if (savedNotes) {
    try {
      const parsedNotes = JSON.parse(savedNotes);
      if (Array.isArray(parsedNotes)) {
        setNotes(parsedNotes);
      }
    } catch (err) {
      console.error("Error parsing notes:", err);
    }
  }

  const theme = localStorage.getItem("theme");
  if (theme) setDarkMode(theme === "dark");
}, []);

// ✅ Save to localStorage when notes change
useEffect(() => {
  // Prevent overwriting with empty data on first render
  if (notes.length > 0) {
    localStorage.setItem("notes", JSON.stringify(notes));
  }
}, [notes]);

  // Add Note with Auto Tagging
  const addNote = () => {
    if (!newNoteTitle.trim() && !newNoteContent.trim()) return;
    const autoTags = generateTags(newNoteContent);
    const newNote: Note = {
      id: Date.now().toString(),
      title: newNoteTitle || "Untitled",
      content: newNoteContent,
      createdAt: Date.now(),
      favorite: false,
      tags: autoTags,
      reminder: reminder || "",
    };
    setNotes([newNote, ...notes]);
    setNewNoteTitle("");
    setNewNoteContent("");
    setReminder("");
  };

  // Delete Note
  const deleteNote = (id: string) => setNotes(notes.filter((n) => n.id !== id));

  // Toggle Favorite
  const toggleFavorite = (id: string) =>
    setNotes(
      notes.map((n) => (n.id === id ? { ...n, favorite: !n.favorite } : n))
    );

  // Smart Tag Generator
  const generateTags = (content: string): string[] => {
    const tags: string[] = [];
    const lower = content.toLowerCase();
    if (lower.includes("project") || lower.includes("work")) tags.push("Work");
    if (lower.includes("college") || lower.includes("study")) tags.push("Study");
    if (lower.includes("shopping") || lower.includes("buy")) tags.push("Personal");
    if (lower.includes("meeting") || lower.includes("deadline"))
      tags.push("Important");
    return tags.length ? tags : ["General"];
  };

  // Filter & Sort
  const filteredNotes = notes
    .filter(
      (note) =>
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags?.some((t) =>
          t.toLowerCase().includes(searchQuery.toLowerCase())
        )
    )
    .sort((a, b) => {
      if (sortOrder === "newest") return b.createdAt - a.createdAt;
      if (sortOrder === "oldest") return a.createdAt - b.createdAt;
      return a.title.localeCompare(b.title);
    });

  // Export Notes as JSON
  const exportNotes = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes));
    const a = document.createElement("a");
    a.href = dataStr;
    a.download = "notes_backup.json";
    a.click();
  };

  // Import Notes
  const importNotes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const imported = JSON.parse(event.target?.result as string);
      setNotes(imported);
    };
    reader.readAsText(file);
  };

  // Export Single Note as TXT
  const exportAsText = (note: Note) => {
    const blob = new Blob([`${note.title}\n\n${note.content}`], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${note.title}.txt`;
    a.click();
  };

  const themeClasses = darkMode
    ? "from-slate-800 to-slate-900 text-white"
    : "from-gray-100 to-white text-gray-900";

  // 📊 Analytics
  const totalNotes = notes.length;
  const favNotes = notes.filter((n) => n.favorite).length;
  const upcomingReminders = notes.filter(
    (n) => n.reminder && new Date(n.reminder) > new Date()
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card
        className={`bg-gradient-to-br ${themeClasses} border-slate-600 overflow-hidden hover:shadow-xl`}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600">
                <Notebook size={24} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold">Smart Notepad+</h2>
            </div>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                onClick={exportNotes}
                className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Download size={16} />
              </motion.button>
              <label className="cursor-pointer p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white">
                <Upload size={16} />
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={importNotes}
                />
              </label>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="p-3 rounded-lg bg-slate-700/40 text-center">
              <BarChart2 size={18} className="mx-auto mb-1 text-emerald-400" />
              <p className="text-sm">Total Notes</p>
              <p className="font-bold">{totalNotes}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-700/40 text-center">
              <Star size={18} className="mx-auto mb-1 text-yellow-400" />
              <p className="text-sm">Favorites</p>
              <p className="font-bold">{favNotes}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-700/40 text-center">
              <Calendar size={18} className="mx-auto mb-1 text-blue-400" />
              <p className="text-sm">Reminders</p>
              <p className="font-bold">{upcomingReminders}</p>
            </div>
          </div>

          {/* Add Note */}
          <div className="p-4 rounded-lg bg-slate-700/40 mb-5">
            <Input
              placeholder="Title..."
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              className="mb-3 bg-slate-700 text-white border-slate-600"
            />
            <textarea
              placeholder="Write your note..."
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              className="w-full p-3 mb-3 rounded-lg bg-slate-700 border border-slate-600 text-white resize-none"
              rows={3}
            />
            <div className="flex items-center justify-between mb-3">
              <input
                type="date"
                value={reminder}
                onChange={(e) => setReminder(e.target.value)}
                className="bg-slate-700 text-white rounded-lg px-3 py-2 border border-slate-600"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={addNote}
                className="flex items-center gap-2 py-2 px-4 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium"
              >
                <Plus size={16} />
                Add Note
              </motion.button>
            </div>
          </div>

          {/* Search */}
          <div className="mb-4 flex items-center gap-2">
            <Search size={18} className="text-slate-400" />
            <Input
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-700 text-white border-slate-600"
            />
          </div>

          {/* Notes List */}
          <div className="space-y-3 max-h-[26rem] overflow-y-auto">
            <AnimatePresence>
              {filteredNotes.length === 0 ? (
                <motion.p className="text-center text-slate-400 py-10">
                  No notes found. Create your first!
                </motion.p>
              ) : (
                filteredNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 rounded-lg ${
                      note.favorite ? "bg-emerald-700/40" : "bg-slate-700/50"
                    } border border-slate-600 group`}
                  >
                    <div className="flex justify-between">
                      <div>
                        <h3 className="font-bold text-white flex items-center gap-1">
                          {note.favorite && (
                            <Star size={14} className="text-yellow-400" />
                          )}
                          {note.title}
                        </h3>
                        <p className="text-slate-400 text-sm mt-1 line-clamp-2">
                          {note.content}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {note.tags?.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-1 rounded-md text-xs bg-slate-600 text-emerald-300 flex items-center gap-1"
                            >
                              <Tag size={10} />
                              {tag}
                            </span>
                          ))}
                        </div>
                        {note.reminder && (
                          <p className="text-xs text-blue-400 mt-1">
                            Reminder: {new Date(note.reminder).toDateString()}
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          onClick={() => toggleFavorite(note.id)}
                          className="p-2 rounded-lg bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-400"
                        >
                          <Star size={14} />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          onClick={() => exportAsText(note)}
                          className="p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 text-blue-400"
                        >
                          <Download size={14} />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          onClick={() => deleteNote(note.id)}
                          className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-400"
                        >
                          <Trash2 size={14} />
                        </motion.button>
                      </div>
                    </div>
                    <p className="text-slate-500 text-xs mt-2">
                      {new Date(note.createdAt).toLocaleString()}
                    </p>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
