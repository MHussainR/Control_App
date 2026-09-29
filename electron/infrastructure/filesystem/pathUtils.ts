import os from 'os';
import path from 'path';

export function expandPath(input: string): string {
  const trimmed = input.trim();
  if (trimmed.startsWith('~/')) {
    return path.join(os.homedir(), trimmed.slice(2));
  }
  if (trimmed === '~') {
    return os.homedir();
  }
  return trimmed;
}
