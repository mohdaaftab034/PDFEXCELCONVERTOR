import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import s3Client from '../../config/s3.js';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const BUCKET = process.env.AWS_S3_BUCKET;
const USE_LOCAL = process.env.USE_LOCAL_STORAGE === 'true';
const LOCAL_DIR = process.env.LOCAL_UPLOAD_PATH || './uploads';

if (USE_LOCAL && !fs.existsSync(LOCAL_DIR)) {
  fs.mkdirSync(LOCAL_DIR, { recursive: true });
}

export const uploadBuffer = async (buffer, key, mimetype) => {
  if (USE_LOCAL) {
    const fullPath = path.join(LOCAL_DIR, key.replace(/\//g, '_'));
    await fs.promises.writeFile(fullPath, buffer);
    return { url: fullPath, key: fullPath };
  }

  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    Body: buffer,
    ContentType: mimetype,
  });

  await s3Client.send(command);
  return { url: `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`, key };
};

export const getBuffer = async (key) => {
  if (USE_LOCAL) {
    return await fs.promises.readFile(key);
  }

  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
  });

  const response = await s3Client.send(command);
  const stream = response.Body;
  
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', chunk => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
  });
};

export const deleteFile = async (key) => {
  if (USE_LOCAL) {
    try {
      await fs.promises.unlink(key);
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
    return;
  }

  const command = new DeleteObjectCommand({
    Bucket: BUCKET,
    Key: key,
  });
  await s3Client.send(command);
};

export const generateSignedUrl = async (key, expiresIn = 3600) => {
  if (USE_LOCAL) {
    // In dev mode, return a dummy local path or implement a local download route
    return `/local-download?path=${encodeURIComponent(key)}`;
  }

  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
  });

  return await getSignedUrl(s3Client, command, { expiresIn });
};
