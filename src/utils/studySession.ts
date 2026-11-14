export function notifyStudySessionChanged(): void {
  window.dispatchEvent(new CustomEvent('study-session-changed'));
}
