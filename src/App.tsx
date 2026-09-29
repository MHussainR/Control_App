import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './ui/Layout';
import { DashboardPage } from './ui/dashboard/DashboardPage';
import { CoursesPage } from './ui/courses/CoursesPage';
import { CourseDetailPage } from './ui/courses/CourseDetailPage';
import { DocumentsPage } from './ui/documents/DocumentsPage';
import { TasksPage } from './ui/tasks/TasksPage';
import { SettingsPage } from './ui/settings/SettingsPage';
import { SearchPalette } from './ui/search/SearchPalette';
import { CommandPalette } from './ui/search/CommandPalette';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

export default function App() {
  useKeyboardShortcuts();

  useEffect(() => {
    window.api.settings.get().then(s => {
      if (s.last_nav_section && s.last_nav_section !== 'search') {
        // Navigation state restored via Layout
      }
    });
  }, []);

  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="courses/:id" element={<CourseDetailPage />} />
          <Route path="documents" element={<DocumentsPage />} />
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
