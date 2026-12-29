import { useCallback, useEffect, useRef, useState } from 'react';

export default function useDismissibleMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  const closeMenu = useCallback(({ restoreFocus = true } = {}) => {
    setIsOpen(false);

    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const toggleMenu = useCallback(() => {
    setIsOpen((open) => !open);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const dismissForOutsidePointer = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        closeMenu();
      }
    };

    const dismissForEscape = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
      }
    };

    document.addEventListener('pointerdown', dismissForOutsidePointer);
    document.addEventListener('keydown', dismissForEscape);

    return () => {
      document.removeEventListener('pointerdown', dismissForOutsidePointer);
      document.removeEventListener('keydown', dismissForEscape);
    };
  }, [closeMenu, isOpen]);

  return {
    closeMenu,
    isOpen,
    menuRef,
    toggleMenu,
    triggerRef,
  };
}
