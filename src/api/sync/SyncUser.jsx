'use client';

import axios from 'axios';

// Create a pre-configured axios instance for DRY headers
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getUserID = async (getAccessTokenSilently) => {
  try {
    const token = await getAccessTokenSilently({
      audience: import.meta.env.VITE_AUTH0_AUDIENCE,
    });

    const res = await api.get('/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.data || !res.data._id) {
      throw new Error('User ID not found in backend response');
    }

    console.log('Fetched backend user ID:', res.data._id);
    return res.data._id;
  } catch (err) {
    console.error(
      'Error fetching current backend user ID:',
      err.response?.data || err
    );
    throw err;
  }
};
