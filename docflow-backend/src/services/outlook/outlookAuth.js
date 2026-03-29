import msalClient from '../../config/msal.js';
import redisClient from '../../config/redis.js';
import crypto from 'crypto';
import Integration from '../../models/Integration.js';
import dotenv from 'dotenv';
dotenv.config();

const REDIRECT_URI = process.env.MICROSOFT_REDIRECT_URI;
const SCOPES = ['Mail.Send', 'Mail.ReadWrite', 'Files.ReadWrite', 'User.Read', 'offline_access'];

export async function getAuthorizationUrl(userId) {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  
  const authCodeUrlParameters = {
    scopes: SCOPES,
    redirectUri: REDIRECT_URI,
    state: userId.toString(),
    codeChallenge: crypto.createHash('sha256').update(codeVerifier).digest('base64url'),
    codeChallengeMethod: 'S256',
  };

  await redisClient.set(`pkce:${userId}`, codeVerifier, 'EX', 600); // 10 minutes

  return await msalClient.getAuthCodeUrl(authCodeUrlParameters);
}

export async function handleCallback(userId, authCode) {
  const codeVerifier = await redisClient.get(`pkce:${userId}`);
  if (!codeVerifier) throw new Error('Auth session expired or invalid');

  const tokenRequest = {
    code: authCode,
    scopes: SCOPES,
    redirectUri: REDIRECT_URI,
    codeVerifier: codeVerifier,
  };

  const response = await msalClient.acquireTokenByCode(tokenRequest);
  
  if (!response.accessToken || !response.account) {
    throw new Error('Failed to acquire tokens');
  }

  let integration = await Integration.findOne({ user: userId });
  if (!integration) {
    integration = new Integration({ user: userId });
  }

  integration.outlook.connected = true;
  integration.outlook.email = response.account.username;
  integration.outlook.displayName = response.account.name;
  integration.outlook.scopes = response.scopes;
  integration.outlook.connectedAt = new Date();
  
  // Set tokens encrypts them internally
  let refreshToken = null;
  // MSAL node doesn't always expose refresh token in the response object directly,
  // we can get it from the token cache if needed, but acquireTokenByCode caches it. 
  // We'll rely on MSAL's cache or capture it if available.
  const tokenCache = msalClient.getTokenCache().serialize();
  const cacheObj = JSON.parse(tokenCache);
  if (cacheObj.RefreshToken) {
    const rtKeys = Object.keys(cacheObj.RefreshToken);
    if (rtKeys.length > 0) {
      refreshToken = cacheObj.RefreshToken[rtKeys[0]].secret;
    }
  }

  integration.setTokens(response.accessToken, refreshToken, response.expiresOn);
  await integration.save();
  await redisClient.del(`pkce:${userId}`);

  return integration;
}

export async function getValidAccessToken(userId) {
  const integration = await Integration.findOne({ user: userId }).select('+outlook.accessToken +outlook.refreshToken');
  if (!integration || !integration.outlook.connected) {
    throw new Error('Microsoft account not connected');
  }

  // Check if token expires within 5 minutes
  const now = new Date();
  const expiresAt = integration.outlook.tokenExpiresAt;
  
  if (!expiresAt || expiresAt.getTime() - now.getTime() < 5 * 60 * 1000) {
    // Need refresh
    const refreshToken = integration.getDecryptedRefreshToken();
    if (!refreshToken) throw new Error('No refresh token available');

    const silentRequest = {
      account: await msalClient.getTokenCache().getAccountByHomeId(integration.outlook.email), // might need proper account matching
      scopes: SCOPES,
      forceRefresh: true,
    };

    try {
      // If we don't have account object, we can use acquireTokenByRefreshToken
      const refreshTokenRequest = {
        refreshToken,
        scopes: SCOPES,
      };

      const response = await msalClient.acquireTokenByRefreshToken(refreshTokenRequest);
      
      let newRt = refreshToken; // Fallback
      const tokenCache = msalClient.getTokenCache().serialize();
      const cacheObj = JSON.parse(tokenCache);
      if (cacheObj.RefreshToken) {
        const rtKeys = Object.keys(cacheObj.RefreshToken);
        if (rtKeys.length > 0) {
          newRt = cacheObj.RefreshToken[rtKeys[0]].secret;
        }
      }

      integration.setTokens(response.accessToken, newRt, response.expiresOn);
      await integration.save();
      return response.accessToken;
    } catch (error) {
       integration.outlook.connected = false;
       await integration.save();
       throw new Error('Token refresh failed. Please reconnect.');
    }
  }

  return integration.getDecryptedAccessToken();
}

export async function disconnectOutlook(userId) {
  const integration = await Integration.findOne({ user: userId });
  if (integration && integration.outlook.connected) {
    
    // MSAL Node does not have a direct revoke method. You remove from cache.
    const account = await msalClient.getTokenCache().getAccountByHomeId(integration.outlook.email);
    if (account) {
      await msalClient.getTokenCache().removeAccount(account);
    }
    
    integration.outlook.connected = false;
    integration.outlook.email = undefined;
    integration.outlook.displayName = undefined;
    integration.outlook.accessToken = undefined;
    integration.outlook.refreshToken = undefined;
    integration.outlook.tokenExpiresAt = undefined;
    integration.outlook.scopes = [];
    
    await integration.save();
  }
}
