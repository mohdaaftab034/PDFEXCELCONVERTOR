import { Client } from '@microsoft/microsoft-graph-client';
import 'isomorphic-fetch'; // Polyfill required for graph client in node
import { getValidAccessToken } from './outlookAuth.js';
import Integration from '../../models/Integration.js';
import Job from '../../models/Job.js';
import { getBuffer } from '../storage/s3Service.js';
import path from 'path';

function getAuthenticatedClient(accessToken) {
  return Client.init({
    authProvider: (done) => {
      done(null, accessToken);
    },
  });
}

export async function sendMailWithAttachment(userId, opts) {
  const { to, subject, body, jobId } = opts;
  
  const accessToken = await getValidAccessToken(userId);
  const client = getAuthenticatedClient(accessToken);
  
  const job = await Job.findById(jobId);
  if (!job || !job.outputFile || !job.outputFile.s3Key) {
    throw new Error('Job output file not found');
  }

  const fileBuffer = await getBuffer(job.outputFile.s3Key);
  const base64Content = fileBuffer.toString('base64');

  const message = {
    subject: subject,
    body: {
      contentType: 'HTML',
      content: body,
    },
    toRecipients: to.map(email => ({
      emailAddress: { address: email }
    })),
    attachments: [
      {
        '@odata.type': '#microsoft.graph.fileAttachment',
        name: job.outputFile.name,
        contentBytes: base64Content,
        contentType: job.outputFile.mimeType,
      }
    ]
  };

  const response = await client.api('/me/sendMail').post({ message });
  
  await Integration.findOneAndUpdate(
    { user: userId },
    { 'outlook.lastUsedAt': new Date() }
  );

  return { success: true, response };
}

export async function saveToOneDrive(userId, jobId, folderPath = '/DocFlow') {
  const accessToken = await getValidAccessToken(userId);
  const client = getAuthenticatedClient(accessToken);
  
  const job = await Job.findById(jobId);
  if (!job || !job.outputFile || !job.outputFile.s3Key) {
    throw new Error('Job output file not found');
  }

  const fileBuffer = await getBuffer(job.outputFile.s3Key);
  
  // Clean folder path avoiding double slashes
  const cleanFolderPath = path.join('/', folderPath).replace(/\\/g, '/');
  const filename = job.outputFile.name;
  
  const normalizedPath = `${cleanFolderPath}/${filename}`.replace(/\/\//g, '/');

  const response = await client
    .api(`/me/drive/root:${normalizedPath}:/content`)
    .put(fileBuffer);
    
  return {
    id: response.id,
    name: response.name,
    webUrl: response.webUrl,
    size: response.size
  };
}

export async function getMicrosoftProfile(userId) {
  const accessToken = await getValidAccessToken(userId);
  const client = getAuthenticatedClient(accessToken);
  
  const profile = await client.api('/me').get();
  return {
    displayName: profile.displayName,
    mail: profile.mail,
    userPrincipalName: profile.userPrincipalName
  };
}
