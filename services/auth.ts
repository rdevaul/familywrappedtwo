import { UserProfile } from "../types";

// Scopes required for Auth + Photos
// We add 'email' and 'profile' to identify the user for the whitelist
export const SCOPES = 'https://www.googleapis.com/auth/photoslibrary.readonly email profile openid';

export const fetchUserProfile = async (accessToken: string): Promise<UserProfile> => {
  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user profile');
    }

    const data = await response.json();
    return {
      name: data.name,
      email: data.email,
      picture: data.picture
    };
  } catch (error) {
    console.error("Error fetching user profile:", error);
    throw error;
  }
};