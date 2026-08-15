const DEFAULT_API = 'https://park-smart-backend-sphh.onrender.com/api';

const originOf = (url) => {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
};

export const API_URL = import.meta.env.VITE_API_URL || DEFAULT_API;
export const SOCKET_URL = import.meta.env.VITE_API_URL ? originOf(import.meta.env.VITE_API_URL) : originOf(DEFAULT_API);