import crypto from 'crypto';

export interface EncryptionPayload {
  iv: string;
  authTag: string;
  content: string;
}

export class EncryptionService {
  constructor(private readonly secret: string) {
    if (secret.length < 32) {
      throw new Error('CHANNEL_TOKEN_SECRET must be at least 32 characters long.');
    }
  }

  encrypt(plainText: string): EncryptionPayload {
    const iv = crypto.randomBytes(16);
    const key = crypto.createHash('sha256').update(this.secret).digest();
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();

    return {
      iv: iv.toString('base64'),
      authTag: authTag.toString('base64'),
      content: encrypted.toString('base64')
    };
  }

  decrypt(payload: EncryptionPayload): string {
    const key = crypto.createHash('sha256').update(this.secret).digest();
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(payload.iv, 'base64')
    );
    decipher.setAuthTag(Buffer.from(payload.authTag, 'base64'));

    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(payload.content, 'base64')),
      decipher.final()
    ]);

    return decrypted.toString('utf8');
  }
}

export function getEncryptionService(): EncryptionService {
  const secret = process.env.CHANNEL_TOKEN_SECRET || 'default-channel-token-secret-32chars!!';
  return new EncryptionService(secret);
}
