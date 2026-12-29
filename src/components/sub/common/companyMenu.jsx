import { useId } from 'react';
import { Link } from 'react-router-dom';
import AvatarColors from '@/data/avatar-colors.json';
import { useAuth0 } from '@auth0/auth0-react';
import { usePortfolioContext } from '@/api/context/portfolioContext';
import { toast } from 'sonner';
import useDismissibleMenu from '@/hooks/useDismissibleMenu';

import { MoreVertical, ScanEye, Settings2, SettingsIcon } from 'lucide-react';
import { PiLink } from 'react-icons/pi';

export default function CompanyMenu() {
  const { user } = useAuth0();
  const { portfolioDataCtx } = usePortfolioContext();
  const { closeMenu, isOpen, menuRef, toggleMenu, triggerRef } =
    useDismissibleMenu();

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  const avatarColor = AvatarColors[userInitial] || '#888';
  const publicUrl = portfolioDataCtx?.company?.publicUrl;
  const publicPageUrl = publicUrl
    ? `${window.location.origin}${publicUrl}`
    : `${window.location.origin}/`;
  const menuId = `company-options-${useId()}`;

  const handleCopyPublicLink = async () => {
    if (!publicUrl) return;

    try {
      await navigator.clipboard.writeText(publicPageUrl);
      toast.success('Public link copied.');
      closeMenu();
    } catch (err) {
      console.error('Failed to copy public link:', err);
      toast.error('Could not copy the public link.');
    }
  };

  return (
    <div ref={menuRef}>
      <div>
        <button
          type="button"
          style={{ '--hover-color': avatarColor }}
          className="
            user-menu-company-more
            transition-colors
            hover:bg-[var(--hover-color)]
            hover:text-white
          "
          onClick={toggleMenu}
          aria-controls={menuId}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close company options' : 'Open company options'}
          ref={triggerRef}
        >
          <MoreVertical size={15} />
        </button>
      </div>

      {isOpen && (
        <div id={menuId} className="user-company-menu">
          <div className="user-company-menu-links">
            <Link
              to="/concern-config"
              onClick={() => closeMenu({ restoreFocus: false })}
            >
              <SettingsIcon size={16} className="mr-2" />
              Settings
            </Link>
            <Link
              to="/concern-config"
              onClick={() => closeMenu({ restoreFocus: false })}
            >
              <Settings2 size={16} className="mr-2" />
              Manage
            </Link>

            {publicUrl && (
              <Link
                to={publicUrl}
                onClick={() => closeMenu({ restoreFocus: false })}
              >
                <ScanEye size={16} className="mr-2" />
                Business Page
              </Link>
            )}

            <button
              type="button"
              onClick={handleCopyPublicLink}
              className="flex items-center w-full"
            >
              <PiLink size={16} className="mr-2" />
              Copy public link
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
