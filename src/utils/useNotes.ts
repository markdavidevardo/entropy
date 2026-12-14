import { useEffect, useState } from 'react';
import { NOTES_KEY, loadNotes } from './notes';

export function useNotes() {
  const [notes, setNotes] = useState(loadNotes);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error('Notes save failed', error);
    }
  }, [notes]);

  return [notes, setNotes] as const;
}
