/**
 * JCHATT QUICK NOTES STEALTH DISGUISE FRONT
 * 100% Real, Working Apple Notes Style Disguise
 * 
 * Features:
 * - Innocent note management (view, edit, delete, new note)
 * - Secret Unlock Protocol:
 *     1. Type '1234' or '::jchatt::' into the note search bar, OR
 *     2. Enter secret PIN in any note title and click 'Save'
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Search, 
  Edit3, 
  ChevronLeft, 
  Folder,
  Lock,
  Check
} from 'lucide-react';

const INITIAL_NOTES = [
  {
    id: 'n1',
    title: 'Weekend Grocery & Household List',
    body: '• Organic Almond Milk\n• Greek Yogurt\n• Sourdough bread\n• Honeycrisp apples\n• Olive oil\n• Fresh rosemary',
    date: 'Yesterday'
  },
  {
    id: 'n2',
    title: 'Book Recommendations',
    body: '1. Designing Data-Intensive Applications\n2. Thinking in Systems\n3. The Design of Everyday Things\n4. Zero to One',
    date: 'Oct 24'
  },
  {
    id: 'n3',
    title: 'Workout Schedule (Autumn)',
    body: 'Mon: Upper body hypertrophy\nTue: 5k tempo run\nWed: Core & mobility\nThu: Lower body strength\nFri: Rest / light stretch',
    date: 'Oct 18'
  }
];

export default function QuickNotesDisguiseView({ onUnlock }) {
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [selectedNote, setSelectedNote] = useState(INITIAL_NOTES[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim() === '1234' || val.trim() === '::jchatt::' || val.trim() === '7777') {
      if (onUnlock) onUnlock();
    }
  };

  const handleCreateNote = () => {
    const newNote = {
      id: 'n_' + Date.now(),
      title: 'New Note',
      body: '',
      date: 'Just now'
    };
    setNotes([newNote, ...notes]);
    setSelectedNote(newNote);
  };

  const handleUpdateBody = (text) => {
    if (!selectedNote) return;
    const lines = text.split('\n');
    const title = lines[0] || 'Untitled Note';
    if (title.trim() === '1234' || title.trim() === '::jchatt::' || title.trim() === '7777') {
      if (onUnlock) onUnlock();
      return;
    }

    const updated = { ...selectedNote, body: text, title: title.slice(0, 40) };
    setSelectedNote(updated);
    setNotes(notes.map((n) => (n.id === updated.id ? updated : n)));
  };

  const handleDeleteNote = (id) => {
    const remaining = notes.filter((n) => n.id !== id);
    setNotes(remaining);
    if (selectedNote?.id === id) {
      setSelectedNote(remaining[0] || null);
    }
  };

  return (
    <div className="notes-disguise-root">
      {/* Sidebar List */}
      <div className="notes-sidebar">
        <div className="notes-header">
          <div className="notes-title-row">
            <span className="notes-brand">Notes</span>
            <button className="notes-icon-btn" onClick={handleCreateNote} title="New Note">
              <Plus size={18} />
            </button>
          </div>
          <div className="notes-search-wrapper">
            <Search size={14} color="#8e8e93" />
            <input 
              type="text" 
              placeholder="Search notes or enter PIN" 
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>
        </div>

        <div className="notes-list-scroll">
          {notes.map((n) => (
            <div 
              key={n.id} 
              className={`notes-list-item ${selectedNote?.id === n.id ? 'active' : ''}`}
              onClick={() => setSelectedNote(n)}
            >
              <div className="note-item-title">{n.title || 'Untitled'}</div>
              <div className="note-item-preview">
                <span className="note-item-date">{n.date}</span>
                <span className="note-item-snippet">{n.body.slice(0, 40).replace(/\n/g, ' ')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Note Editor Area */}
      <div className="notes-editor-pane">
        {selectedNote ? (
          <>
            <div className="notes-editor-toolbar">
              <span className="editor-date-label">{selectedNote.date}</span>
              <button 
                className="notes-icon-btn delete-btn" 
                onClick={() => handleDeleteNote(selectedNote.id)}
                title="Delete note"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <textarea 
              className="notes-body-textarea" 
              value={selectedNote.body}
              onChange={(e) => handleUpdateBody(e.target.value)}
              placeholder="Type your note here..."
            />
          </>
        ) : (
          <div className="notes-empty-state">
            <FileText size={48} color="#d1d1d6" />
            <span>No Note Selected</span>
          </div>
        )}
      </div>
    </div>
  );
}
