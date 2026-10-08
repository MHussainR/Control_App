import { Routes, Route, Navigate } from 'react-router-dom';
import { StartupRedirect } from './ui/components/StartupRedirect';
import { Layout } from './ui/Layout';
import { DashboardPage } from './ui/dashboard/DashboardPage';
import { CoursesPage } from './ui/courses/CoursesPage';
import { CourseDetailPage } from './ui/courses/CourseDetailPage';
import { DocumentsPage } from './ui/documents/DocumentsPage';
import { TasksPage } from './ui/tasks/TasksPage';
import { SettingsPage } from './ui/settings/SettingsPage';
import { SearchPalette } from './ui/search/SearchPalette';
import { CommandPalette } from './ui/search/CommandPalette';
import { PdfReaderPage } from './ui/reader/PdfReaderPage';
import { NotesPage } from './ui/notes/NotesPage';
import { NoteEditorPage } from './ui/notes/NoteEditorPage';
import { NotebooksPage } from './ui/notebooks/NotebooksPage';
import { NotebookEditorPage } from './ui/notebooks/NotebookEditorPage';
import { StudyPage } from './ui/study/StudyPage';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

export default function App() {
  useKeyboardShortcuts();

  return (
    <>
      <StartupRedirect />
      <Routes>
        <Route path="/reader/:id" element={<PdfReaderPage />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="courses/:id" element={<CourseDetailPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="notes" element={<NotesPage />} />
          <Route path="notes/:id" element={<NoteEditorPage />} />
          <Route path="notebooks" element={<NotebooksPage />} />
          <Route path="notebooks/:id" element={<NotebookEditorPage />} />
          <Route path="study" element={<StudyPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <SearchPalette />
      <CommandPalette />
    </>
  );
}
