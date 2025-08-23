/**
 * Fetches the user ID from the backend.
 * In a production environment with IAP, the backend will determine the user
 * from the IAP-signed JWT header.
 * In a local environment, the backend will return a default user ID.
 */

import { apiFetch } from './api';

export const getUserId = async (): Promise<string> => {
  try {
    const response = await apiFetch('/user');
    
    if (!response.ok) {
      throw new Error('Failed to fetch user ID');
    }
    const data = await response.json();
    return data.userId;
  } catch (error) {
    console.error('Error fetching user ID:', error);
    // Fallback to a local user ID in case of an error
    return 'user';
  }
};
