import mongoose from 'mongoose';
import { encrypt, decrypt } from '../utils/encryptionUtils.js';

const integrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  outlook: {
    connected: { type: Boolean, default: false },
    email: String,
    displayName: String,
    accessToken: { type: String, select: false },
    refreshToken: { type: String, select: false },
    tokenExpiresAt: Date,
    scopes: [String],
    connectedAt: Date,
    lastUsedAt: Date,
  },
  onedrive: {
    connected: { type: Boolean, default: false },
    rootFolderPath: { type: String, default: '/DocFlow' },
  }
}, { timestamps: true });

integrationSchema.methods.getDecryptedAccessToken = function () {
  if (!this.outlook.accessToken) return null;
  return decrypt(this.outlook.accessToken);
};

integrationSchema.methods.getDecryptedRefreshToken = function () {
  if (!this.outlook.refreshToken) return null;
  return decrypt(this.outlook.refreshToken);
};

integrationSchema.methods.setTokens = function (accessToken, refreshToken, tokenExpiresAt) {
  if (accessToken) this.outlook.accessToken = encrypt(accessToken);
  if (refreshToken) this.outlook.refreshToken = encrypt(refreshToken);
  if (tokenExpiresAt) this.outlook.tokenExpiresAt = tokenExpiresAt;
};

const Integration = mongoose.model('Integration', integrationSchema);
export default Integration;
