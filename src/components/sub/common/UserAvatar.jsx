import { useId } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import AvatarColors from '@/data/avatar-colors.json';
import UserAvatarMenu from './AvatarMenu';
import { ChevronDown } from 'lucide-react';
import useDismissibleMenu from '@/hooks/useDismissibleMenu';

export default function UserAvatar({ menu, menuPlacement = 'desktop' }) {
  const { user } = useAuth0();
  const { closeMenu, isOpen, menuRef, toggleMenu, triggerRef } =
    useDismissibleMenu();

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  const avatarColor = AvatarColors[userInitial] || '#888';

  const isMenuEnabled = menu !== 'false';
  const isMobilePlacement = menuPlacement === 'mobile';
  const menuId = `user-avatar-menu-${useId()}`;

  const handleToggleMenu = () => {
    if (isMenuEnabled) toggleMenu();
  };

  return (
    <div
      ref={menuRef}
      className={`user-avatar-container ${
        isMobilePlacement ? 'user-avatar-container--mobile' : ''
      }`}
    >
      {isMenuEnabled ? (
        <button
          type="button"
          className={`user-avatar ${isMobilePlacement ? 'user-avatar--mobile' : ''}`}
          style={{ backgroundColor: avatarColor }}
          onClick={handleToggleMenu}
          aria-controls={menuId}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close account options' : 'Open account options'}
          ref={triggerRef}
        >
          <p>{userInitial}</p>
        </button>
      ) : (
        <div
          aria-hidden="true"
          className={`user-avatar ${isMobilePlacement ? 'user-avatar--mobile' : ''}`}
          style={{ backgroundColor: avatarColor }}
        >
          <p>{userInitial}</p>
        </div>
      )}

      {isMenuEnabled && isMobilePlacement && (
        <button
          type="button"
          className="user-avatar-toggle md:hidden"
          aria-label="Open avatar menu"
          onClick={handleToggleMenu}
        >
          <ChevronDown size={18} />
        </button>
      )}

      {isOpen && isMenuEnabled && (
        <UserAvatarMenu
          id={menuId}
          placement={menuPlacement}
          onClose={() => closeMenu({ restoreFocus: false })}
        />
      )}
    </div>
  );
}
