import { describe, expect, it } from 'vitest';
import { games, initialProgress, isWordBuilt, letters, normalizeWord, syllableRows, wordCards } from './content';

describe('BALIS learning content', () => {
  it('provides a complete A-Z letter set without duplicates', () => {
    expect(letters).toHaveLength(26);
    expect(new Set(letters.map((letter) => letter.letter)).size).toBe(26);
    expect(letters[0].letter).toBe('A');
    expect(letters[25].letter).toBe('Z');
  });
  it('contains all requested open syllable patterns', () => {
    expect(syllableRows.flat()).toContain('BA');
    expect(syllableRows.flat()).toContain('BO');
    expect(syllableRows.flat()).toContain('MA');
    expect(syllableRows.flat()).toContain('SO');
  });
  it('uses unique words with matching syllable combinations', () => {
    expect(new Set(wordCards.map((word) => word.plain)).size).toBe(wordCards.length);
    expect(wordCards.find((word) => word.plain === 'BUKU')?.syllables.join('')).toBe('BUKU');
  });
  it('classifies every game as practice for reading or writing', () => {
    expect(games.every((game) => game.pillar === 'baca' || game.pillar === 'tulis')).toBe(true);
  });
  it('includes at least eight distinct game mechanics', () => {
    expect(games.length).toBeGreaterThanOrEqual(8);
    expect(new Set(games.map((game) => game.kind)).size).toBeGreaterThanOrEqual(8);
  });
  it('normalizes and checks word tile order', () => {
    expect(normalizeWord('bu-ku')).toBe('BUKU');
    expect(isWordBuilt(['B', 'O', 'L', 'A'], 'BOLA')).toBe(true);
    expect(isWordBuilt(['B', 'A', 'L', 'O'], 'BOLA')).toBe(false);
  });
  it('keeps independent initial reading and writing progress keys', () => {
    expect(initialProgress.letters).toBe(0);
    expect(initialProgress.writeLetters).toBeDefined();
    expect(Object.hasOwn(initialProgress, 'words')).toBe(true);
    expect(Object.hasOwn(initialProgress, 'writeWords')).toBe(true);
    expect(initialProgress.words).toBe(0);
    expect(initialProgress.writeWords).toBe(0);
    expect(initialProgress.games).toBe(0);
  });
});
