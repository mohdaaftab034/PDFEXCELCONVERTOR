import {
  getAuthorizationUrl,
  handleCallback,
  disconnectOutlook,
} from '../services/outlook/outlookAuth.js';
import {
  sendMailWithAttachment,
  saveToOneDrive,
  getMicrosoftProfile,
} from '../services/outlook/graphService.js';
import Integration from '../models/Integration.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const connectOutlook = asyncHandler(async (req, res) => {
  const url = await getAuthorizationUrl(req.user._id);
  res.redirect(302, url);
});

export const outlookCallback = asyncHandler(async (req, res) => {
  // Callback usually has state (which we set to userId) and code
  const { code, state, error, error_description } = req.query;

  if (error) {
    return res.redirect(`${process.env.CLIENT_URL}/integrations?error=${encodeURIComponent(error_description || error)}`);
  }

  if (!code || !state) {
    return res.redirect(`${process.env.CLIENT_URL}/integrations?error=Invalid_callback_parameters`);
  }

  try {
    await handleCallback(state, code);
    res.redirect(`${process.env.CLIENT_URL}/integrations?success=true`);
  } catch (err) {
    res.redirect(`${process.env.CLIENT_URL}/integrations?error=${encodeURIComponent(err.message)}`);
  }
});

export const getStatus = asyncHandler(async (req, res) => {
  const integration = await Integration.findOne({ user: req.user._id });
  
  res.status(200).json({
    success: true,
    data: {
      outlook: integration?.outlook?.connected ? {
        connected: true,
        email: integration.outlook.email,
        displayName: integration.outlook.displayName,
        connectedAt: integration.outlook.connectedAt,
        lastUsedAt: integration.outlook.lastUsedAt,
      } : { connected: false },
      onedrive: integration?.onedrive?.connected ? {
        connected: true,
        rootFolderPath: integration.onedrive.rootFolderPath,
      } : { connected: false }
    }
  });
});

export const disconnect = asyncHandler(async (req, res) => {
  await disconnectOutlook(req.user._id);
  res.status(200).json({ success: true, message: 'Disconnected from Microsoft successfully' });
});

export const sendViaOutlook = asyncHandler(async (req, res) => {
  const { to, subject, body, jobId } = req.body;
  
  try {
    const result = await sendMailWithAttachment(req.user._id, { to, subject, body, jobId });
    res.status(200).json({ success: true, message: 'Email sent successfully', messageId: result.response?.id });
  } catch (err) {
    throw ApiError.internal(`Failed to send email: ${err.message}`);
  }
});

export const saveToDrive = asyncHandler(async (req, res) => {
  const { jobId, folderPath } = req.body;

  try {
    const result = await saveToOneDrive(req.user._id, jobId, folderPath);
    res.status(200).json({ success: true, message: 'File saved to OneDrive', file: result });
  } catch (err) {
    throw ApiError.internal(`Failed to save to OneDrive: ${err.message}`);
  }
});
