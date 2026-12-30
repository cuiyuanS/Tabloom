import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/** Returns the wrapped target index for forward or backward modal tabbing. */
export function getNextModalFocusIndex(
  currentIndex: number,
  itemCount: number,
  backwards: boolean,
): number {
  if (itemCount <= 0) return -1;
  if (currentIndex < 0) return backwards ? itemCount - 1 : 0;
  return (currentIndex + (backwards ? -1 : 1) + itemCount) % itemCount;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return [
    ...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ].filter((element) => {
    const style = window.getComputedStyle(element);
    return (
      !element.hidden &&
      style.display !== 'none' &&
      style.visibility !== 'hidden'
    );
  });
}

/** Traps keyboard focus inside a modal and isolates the covered page content. */
export function useModalFocusTrap(
  backdropRef: RefObject<HTMLElement | null>,
  dialogRef: RefObject<HTMLElement | null>,
  onClose: () => void,
): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (backdrop === null || dialog === null) {
      if (backdrop === null) {
        console.warn('useModalFocusTrap: backdrop ref is null — focus trapping disabled.');
      }
      if (dialog === null) {
        console.warn('useModalFocusTrap: dialog ref is null — focus trapping disabled.');
      }
      return undefined;
    }

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const siblings = [...(backdrop.parentElement?.children ?? [])]
      .filter(
        (element): element is HTMLElement => element instanceof HTMLElement,
      )
      .filter((element) => element !== backdrop)
      .map((element) => ({ element, inert: element.inert }));

    siblings.forEach(({ element }) => {
      element.inert = true;
    });
    document.body.style.overflow = 'hidden';
    (getFocusableElements(dialog)[0] ?? dialog).focus();

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusableElements(dialog);
      const currentIndex = focusable.findIndex(
        (element) => element === document.activeElement,
      );
      const nextIndex = getNextModalFocusIndex(
        currentIndex,
        focusable.length,
        event.shiftKey,
      );
      event.preventDefault();
      if (nextIndex >= 0) focusable[nextIndex]?.focus();
      else dialog.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      siblings.forEach(({ element, inert }) => {
        element.inert = inert;
      });
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [backdropRef, dialogRef]);
}
