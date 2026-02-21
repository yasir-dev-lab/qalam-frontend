import { useState, useCallback, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Toolbar from './components/Toolbar';
import SearchBar from './components/SearchBar';
import TagManager from './components/TagManager';
import Home from './pages/Home';
import NoteView from './pages/NoteView';
import NoteEditorPage from './pages/NoteEditorPage';

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [tagManagerOpen, setTagManagerOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [insertMarkdownFn, setInsertMarkdownFn] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // Detect editor page
  const isEditorPage = location.pathname === '/new' || location.pathname.startsWith('/edit/');

  const handleNewNote = () => {
    navigate('/new');
  };

  // Callback from NoteEditorPage to register its insertMarkdown function
  const handleToolbarReady = useCallback((fn) => {
    // Wrap in a function so React doesn't treat it as a state updater
    setInsertMarkdownFn(() => fn);
  }, []);

  // Global Ctrl+K to toggle search (not in editor mode)
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      <Routes>
        <Route path="/" element={<Home refreshKey={refreshKey} />} />
        <Route path="/note/:id" element={
          <NoteView onRefresh={refresh} refreshKey={refreshKey} />
        } />
        <Route path="/new" element={
          <NoteEditorPage onToolbarReady={handleToolbarReady} onSaved={refresh} />
        } />
        <Route path="/edit/:id" element={
          <NoteEditorPage onToolbarReady={handleToolbarReady} onSaved={refresh} />
        } />
      </Routes>

      <Toolbar
        onNewNote={handleNewNote}
        onSearch={() => setSearchOpen(true)}
        onTagManager={() => setTagManagerOpen(true)}
        editorMode={isEditorPage}
        onInsertMarkdown={insertMarkdownFn}
      />

      <SearchBar
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />

      <TagManager
        open={tagManagerOpen}
        onClose={() => setTagManagerOpen(false)}
        onTagsChanged={refresh}
      />
    </>
  );
}
