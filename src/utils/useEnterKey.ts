import { useEffect } from 'react';

/**
 * Enter confirms the open dialog or inline question, like in any other app.
 * Buttons mark themselves with data-enter. Fields that handle Enter themselves are left alone,
 * and in a multi-line box it takes Ctrl+Enter.
 */
export function useEnterKey() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || e.shiftKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, select, [contenteditable="true"]')) return;
      if (target?.closest('textarea') && !(e.ctrlKey || e.metaKey)) return;
      const buttons = document.querySelectorAll<HTMLButtonElement>('[data-enter]:not(:disabled)');
      const button = buttons[buttons.length - 1];
      if (!button) return;
      e.preventDefault();
      button.click();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
