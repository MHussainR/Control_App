import type Database from 'better-sqlite3';
import type { AppSettings, NavSection, Theme } from '../../../../shared/types.js';
import { sanitizeSettingsPatch } from '../../../application/validation/inputValidation.js';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  default_course_id: null,
  startup_behavior: 'dashboard',
  sidebar_collapsed: false,
  last_nav_section: 'dashboard',
  last_course_id: null,
  restore_pdf_workspace: true,
  pdf_workspace: null,
  window_width: 1280,
  window_height: 800,
  window_x: null,
  window_y: null,
};

export class SettingsRepository {
  constructor(private db: Database.Database) {}

  get(): AppSettings {
    const rows = this.db.prepare('SELECT key, value FROM app_settings').all() as { key: string; value: string }[];
    const settings = { ...DEFAULT_SETTINGS };

    for (const row of rows) {
      const key = row.key as keyof AppSettings;
      const raw = row.value;
      if (key === 'sidebar_collapsed' || key === 'restore_pdf_workspace') {
        settings[key] = raw === 'true';
      } else if (key === 'pdf_workspace') {
        settings.pdf_workspace = raw === 'null' ? null : raw;
      } else if (key === 'window_width' || key === 'window_height') {
        settings[key] = parseInt(raw, 10);
      } else if (key === 'window_x' || key === 'window_y') {
        settings[key] = raw === 'null' ? null : parseInt(raw, 10);
      } else if (key === 'theme') {
        settings.theme = raw as Theme;
      } else if (key === 'last_nav_section') {
        settings.last_nav_section = raw as NavSection;
      } else if (key === 'startup_behavior') {
        settings.startup_behavior = raw as AppSettings['startup_behavior'];
      } else if (key === 'default_course_id' || key === 'last_course_id') {
        settings[key] = raw === 'null' ? null : raw;
      }
    }

    return settings;
  }

  update(partial: Partial<AppSettings>): AppSettings {
    const entries = Object.entries(sanitizeSettingsPatch(partial)) as [keyof AppSettings, unknown][];
    const stmt = this.db.prepare('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)');

    for (const [key, value] of entries) {
      stmt.run(key, String(value));
    }

    return this.get();
  }
}
