import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config/environment';
import { logger } from '../utils/logger';
import { AppError } from '../utils/AppError';
import { HTTP_STATUS, ERROR_CODES } from '../config/constants';

/**
 * Turn a Supabase Storage error into something actionable.
 *
 * A network-level failure surfaces as the bare string "fetch failed" (Node's
 * undici wrapper), which tells the operator nothing. That happens when the
 * project URL does not resolve at all — a deleted or renamed Supabase project,
 * or a wrong SUPABASE_URL — so name that cause explicitly.
 *
 * The previous `error.message ?? '<hint>'` only showed the hint when the
 * message was empty, so for "fetch failed" the hint never appeared.
 */
const describeStorageError = (error: { message?: string } | null): string => {
  const raw = error?.message ?? '';
  if (/fetch failed|ENOTFOUND|EAI_AGAIN|ECONNREFUSED|getaddrinfo|socket hang up/i.test(raw)) {
    return (
      'cannot reach Supabase. The project URL did not resolve — verify SUPABASE_URL ' +
      'points at a project that still exists, and that SUPABASE_SERVICE_ROLE_KEY and ' +
      'SUPABASE_STORAGE_BUCKET match it in the Render environment.'
    );
  }
  if (/bucket not found/i.test(raw)) {
    return (
      `bucket "${config.supabase.storageBucket}" not found — create it in Supabase ` +
      'Storage or correct SUPABASE_STORAGE_BUCKET.'
    );
  }
  return raw || 'unknown Supabase Storage error.';
};

class SupabaseService {
  private client: SupabaseClient | null = null;

  initialize(): void {
    if (!config.supabase.url || !config.supabase.serviceRoleKey) {
      logger.warn('Supabase credentials not configured. Profile image upload will be disabled.');
      return;
    }

    this.client = createClient(config.supabase.url, config.supabase.serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    logger.info('Supabase client initialized');
  }

  isEnabled(): boolean {
    return this.client !== null;
  }

  async uploadProfileImage(
    file: Buffer,
    fileName: string,
    contentType: string,
    userId: number
  ): Promise<string> {
    if (!this.client) {
      throw new AppError(
        'Supabase not configured',
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      );
    }

    const filePath = `users/${userId}/${Date.now()}-${fileName}`;

    const { data, error } = await this.client.storage
      .from(config.supabase.storageBucket)
      .upload(filePath, file, {
        contentType,
        upsert: false,
      });

    if (error) {
      logger.error(
        `Supabase upload error (bucket: ${config.supabase.storageBucket}):`,
        error.message ?? error
      );
      throw new AppError(
        `Image upload failed: ${describeStorageError(error)}`,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      );
    }

    const { data: urlData } = this.client.storage
      .from(config.supabase.storageBucket)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  }

  async uploadDeviceImage(
    file: Buffer,
    fileName: string,
    contentType: string,
    deviceId: number
  ): Promise<string> {
    if (!this.client) {
      throw new AppError(
        'Image upload not available — SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set in environment',
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      );
    }

    const filePath = `devices/${deviceId}/${Date.now()}-${fileName}`;

    const { data, error } = await this.client.storage
      .from(config.supabase.storageBucket)
      .upload(filePath, file, {
        contentType,
        upsert: false,
      });

    if (error) {
      logger.error(
        `Supabase upload error (bucket: ${config.supabase.storageBucket}):`,
        error.message ?? error
      );
      throw new AppError(
        `Image upload failed: ${describeStorageError(error)}`,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      );
    }

    const { data: urlData } = this.client.storage
      .from(config.supabase.storageBucket)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  }

  async uploadQrCode(file: Buffer, fileName: string, contentType: string): Promise<string> {
    if (!this.client) {
      throw new AppError(
        'Supabase not configured',
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      );
    }

    const filePath = `payment-qr/${Date.now()}-${fileName}`;

    const { data, error } = await this.client.storage
      .from(config.supabase.storageBucket)
      .upload(filePath, file, { contentType, upsert: false });

    if (error) {
      logger.error(
        `Supabase QR upload error (bucket: ${config.supabase.storageBucket}):`,
        error.message ?? error
      );
      throw new AppError(
        `QR upload failed: ${describeStorageError(error)}`,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      );
    }

    const { data: urlData } = this.client.storage
      .from(config.supabase.storageBucket)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  }

  async uploadReceiptImage(
    file: Buffer,
    fileName: string,
    contentType: string,
    tenantId: number
  ): Promise<string> {
    if (!this.client) {
      throw new AppError(
        'Supabase not configured',
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      );
    }

    const filePath = `receipts/${tenantId}/${Date.now()}-${fileName}`;

    const { data, error } = await this.client.storage
      .from(config.supabase.storageBucket)
      .upload(filePath, file, {
        contentType,
        upsert: false,
      });

    if (error) {
      logger.error(
        `Supabase receipt upload error (bucket: ${config.supabase.storageBucket}):`,
        error.message ?? error
      );
      throw new AppError(
        `Receipt upload failed: ${describeStorageError(error)}`,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_ERROR
      );
    }

    const { data: urlData } = this.client.storage
      .from(config.supabase.storageBucket)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  }

  async deleteImage(url: string): Promise<void> {
    if (!this.client) {
      return;
    }

    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    const filePath = pathParts
      .slice(pathParts.indexOf(config.supabase.storageBucket) + 1)
      .join('/');

    const { error } = await this.client.storage
      .from(config.supabase.storageBucket)
      .remove([filePath]);

    if (error) {
      logger.error('Supabase delete error:', error);
    }
  }
}

export const supabaseService = new SupabaseService();
