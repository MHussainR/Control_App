import { describe, it, expect } from 'vitest';
import os from 'os';
import path from 'path';
import { expandPath } from '../electron/infrastructure/filesystem/pathUtils.js';

describe('expandPath', () => {
  it('expands ~/ prefix', () => {
    expect(expandPath('~/Masters/Control')).toBe(path.join(os.homedir(), 'Masters/Control'));
  });

  it('expands lone ~', () => {
    expect(expandPath('~')).toBe(os.homedir());
  });

  it('leaves absolute paths unchanged', () => {
    expect(expandPath('/tmp/test')).toBe('/tmp/test');
  });
});
