// src/utils/profileSync.js

/** Compare two flat objects and return changed fields */
export const diffShallow = (original, updated) => {
  const changes = {};
  Object.keys(updated || {}).forEach((k) => {
    if (updated[k] !== (original ? original[k] : undefined)) {
      changes[k] = updated[k];
    }
  });
  return changes;
};

/** Compare preferences (nested) and return changes */
export const diffPreferences = (original, updated) => {
  const changes = {};
  if (!original) original = {};

  if (
    updated.preferredContactMethod !==
    (original.preferredContactMethod ?? 'email')
  ) {
    changes.preferredContactMethod = updated.preferredContactMethod;
  }

  const origNotif = original.notificationSettings || {
    email: true,
    sms: false,
  };
  const updNotif = updated.notificationSettings || { email: true, sms: false };
  if (updNotif.email !== origNotif.email || updNotif.sms !== origNotif.sms) {
    changes.notificationSettings = updNotif;
  }

  const origAddresses = JSON.stringify(original.savedAddresses || []);
  const updAddresses = JSON.stringify(updated.savedAddresses || []);
  if (origAddresses !== updAddresses) {
    changes.savedAddresses = updated.savedAddresses || [];
  }

  return changes;
};

/** Fetch the user profile using email */
export const fetchProfile = async (api, userEmail) => {
  if (!userEmail) return null;
  const res = await api.get(
    `/profiles/me/mail/${encodeURIComponent(userEmail)}`
  );
  return res.data.userAccount;
};

/** Update user profile */
export const updateProfile = async (api, userEmail, changes) => {
  if (!userEmail) throw new Error('No user email provided');
  const res = await api.patch(
    `/profiles/update-by-mail/${encodeURIComponent(userEmail)}`,
    changes
  );
  return res.data;
};

/** Delete one saved address owned by the authenticated application user */
export const deleteSavedAddress = async (api, addressId) => {
  if (!addressId) throw new Error('No saved address provided');
  const res = await api.delete(`/profiles/saved-addresses/${addressId}`);
  return res.data;
};

/** Search saved addresses owned by the authenticated application user */
export const searchSavedAddresses = async (api, query, options = {}) => {
  // Normalize here as a second safety check; the hook also applies this rule.
  const normalizedQuery = typeof query === 'string' ? query.trim() : '';
  if (normalizedQuery.length < 2) return [];

  // The shared API client supplies authentication. The optional signal lets
  // the calling hook cancel a request when the user changes the query.
  const res = await api.get('/profiles/saved-addresses/search', {
    params: { q: normalizedQuery },
    signal: options.signal,
  });

  // Keep the adapter's contract small: callers receive the address list only.
  return res.data.savedAddresses || [];
};
