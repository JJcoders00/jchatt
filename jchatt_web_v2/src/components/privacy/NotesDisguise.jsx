import React, { useState } from 'react';
import { FileText, Save, Plus, Trash2, Folder, Search, ArrowLeft, Check } from 'lucide-react';
import './NotesDisguise.css';

const DEFAULT_NOTES = [
  {
    id: 1,
    title: 'Weekly_Sprint_Priorities.md',
    updated: 'Today, 11:20 AM',
    content: `# Engineering Sprint Goals - Q4
1. Refactor data hydration layer for batch operations
2. Benchmark Redis caching latency vs in-memory LRU
3. Update API documentation for telemetry ingestion
4. Review PR #482 on distributed consensus`
  },
  {
    id: 2,
    title: 'Grocery_List.txt',
    updated: 'Yesterday, 6:45 PM',
    content: `Grocery List:
- Almond milk (unsweetened)
- Organic eggs (dozen)
- Olive oil (extra virgin)
- Ground coffee beans
- Avocados (x4)
- Sourdough loaf`
  },
  {
    id: 3,
    title: 'Workout_Routine.txt',
    updated: '3 days ago',
    content: `Upper Body Focus:
- Barbell Bench Press: 4 sets x 8 reps
- Incline Dumbbell Press: 3 sets x 10 reps
- Cable Lateral Raises: 4 sets x 15 reps
- Face Pulls: 3 sets x 12 reps`
  }
];

export default function NotesDisguise({ onExit }) {
  const [notes, setNotes] = useState(DEFAULT_NOTES);
  const [activeNoteId, setActiveNoteId] = useState(1);
  const [search, setSearch] = useState('');
  const [savedStatus, setSavedStatus] = useState(false);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const handleUpdateContent = (newContent) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNoteId ? { ...n, content: newContent, updated: 'Just now' } : n))
    );
  };

  const handleSave = () => {
    setSavedStatus(true);
    setTimeout(() => setSavedStatus(false), 2000);
  };

  return (
    <div className="notes-disguise-root">
      {/* Top Application Bar */}
      <header className="notes-app-header">
        <div className="notes-header-left">
          <button className="notes-back-to-app-btn" onClick={onExit} title="Return to Sanctuary">
            <ArrowLeft size={18} />
          </button>
          <div className="notes-brand-lockup">
            <FileText size={20} color="#3b82f6" />
            <span className="notes-brand-title">Personal Notes & Snippets</span>
          </div>
        </div>

        <div className="notes-header-right">
          <button className="notes-action-btn" onClick={handleSave}>
            {savedStatus ? <Check size={16} color="#10b981" /> : <Save size={16} />}
            <span>{savedStatus ? 'Saved' : 'Save'}</span>
          </button>
          <button className="notes-action-btn exit-disguise-btn" onClick={onExit}>
            <span>Exit Disguise</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="notes-workspace-body">
        {/* Notes Sidebar */}
        <aside className="notes-sidebar">
          <div className="notes-search-wrap">
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Filter notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="notes-search-input"
            />
          </div>

          <div className="notes-list-scroll scrollable-y">
            {notes
              .filter((n) => n.title.toLowerCase().includes(search.toLowerCase()))
              .map((note) => (
                <div
                  key={note.id}
                  className={`notes-list-item ${note.id === activeNoteId ? 'note-active' : ''}`}
                  onClick={() => setActiveNoteId(note.id)}
                >
                  <h4 className="note-item-title">{note.title}</h4>
                  <span className="note-item-time">{note.updated}</span>
                  <p className="note-item-preview">{note.content.slice(0, 60)}...</p>
                </div>
              ))}
          </div>
        </aside>

        {/* Note Editor Area */}
        <main className="notes-editor-area">
          <div className="editor-meta-bar">
            <input
              type="text"
              className="editor-title-input"
              value={activeNote?.title || ''}
              onChange={(e) => {
                const newTitle = e.target.value;
                setNotes((prev) =>
                  prev.map((n) => (n.id === activeNoteId ? { ...n, title: newTitle } : n))
                );
              }}
            />
            <span className="editor-last-saved">Last modified: {activeNote?.updated}</span>
          </div>

          <textarea
            className="editor-textarea scrollable-y"
            value={activeNote?.content || ''}
            onChange={(e) => handleUpdateContent(e.target.value)}
            placeholder="Type your notes here..."
            spellCheck="false"
          />
        </main>
      </div>
    </div>
  );
}
