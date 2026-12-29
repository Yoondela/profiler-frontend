import { useAuth0 } from '@auth0/auth0-react';
import { usePortfolioContext } from '@/api/context/portfolioContext';
import { User, LogOut, Building2, HelpCircle, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function UserAvatarMenu({ id, placement = 'desktop', onClose }) {
  const { user, logout } = useAuth0();
  const { portfolioDataCtx } = usePortfolioContext();

  const companyName =
    portfolioDataCtx?.company?.name || user?.name || 'Service Provider';

  return (
    <div id={id} className={`user-menu user-menu--${placement}`}>
      <div className="user-menu-links">
        <Link to="/user-profile" onClick={onClose}>
          <User size={16} style={{ marginRight: '8px' }} />
          {user?.email}
        </Link>

        <Link to="/account" onClick={onClose}>
          <KeyRound size={16} style={{ marginRight: '8px' }} />
          Account
        </Link>

        {portfolioDataCtx?.company && (
          <Link
            to="/provider-page"
            onClick={onClose}
            className="user-menu-company"
          >
            <Building2 size={16} style={{ marginRight: '8px' }} />
            {companyName}
          </Link>
        )}

        <Link to="/actions" onClick={onClose}>
          <HelpCircle size={16} style={{ marginRight: '8px' }} />
          Actions
        </Link>
      </div>

      <div className="user-menu-divider"></div>

      <button
        type="button"
        onClick={() => {
          onClose?.();
          logout({
            logoutParams: {
              returnTo: `${window.location.origin}/create-account-preview`,
            },
          });
        }}
        className="user-menu-logout"
      >
        <LogOut size={16} style={{ marginRight: '8px' }} />
        Logout
      </button>
    </div>
  );
}
