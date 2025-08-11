/**
 * Fetches the user ID from the backend.
 * In a production environment with IAP, the backend will determine the user
 * from the IAP-signed JWT header.
 * In a local environment, the backend will return a default user ID.
 */



const API_SERVER_DOMAIN = process.env.REACT_APP_API_SERVER_DOMAIN || 'http://localhost:8000';
export const getUserId = async (): Promise<string> => {
  try {
    let url = `${API_SERVER_DOMAIN}/user`;
    // Add CORS header
    const response = await fetch(url, {
      headers: {
        credentials: 'include'
      },
    });
    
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
