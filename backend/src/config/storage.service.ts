import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

@Injectable()
export class StorageService {
  private readonly s3Client: S3Client
  private readonly bucket: string
  private readonly accountId: string

  constructor(private readonly configService: ConfigService) {
    this.accountId = this.configService.get<string>('CLOUDFLARE_R2_ACCOUNT_ID')
    const accessKey = this.configService.get<string>('CLOUDFLARE_R2_ACCESS_KEY')
    const secretKey = this.configService.get<string>('CLOUDFLARE_R2_SECRET_KEY')
    this.bucket = this.configService.get<string>('CLOUDFLARE_R2_BUCKET', 'sawaarifly-media')

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${this.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      },
    })
  }

  async uploadFile(
    bucket: string,
    key: string,
    buffer: Buffer,
    contentType: string,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: bucket || this.bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })

    await this.s3Client.send(command)

    // Return public URL (requires R2 custom domain or public bucket)
    return `https://${this.accountId}.r2.cloudflarestorage.com/${bucket || this.bucket}/${key}`
  }

  async getSignedUploadUrl(
    bucket: string,
    key: string,
    contentType: string,
    expiresIn: number = 300,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: bucket || this.bucket,
      Key: key,
      ContentType: contentType,
    })

    return getSignedUrl(this.s3Client, command, { expiresIn })
  }

  async deleteFile(bucket: string, key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: bucket || this.bucket,
      Key: key,
    })

    await this.s3Client.send(command)
  }

  async getSignedDownloadUrl(bucket: string, key: string, expiresIn: number = 300): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: bucket || this.bucket,
      Key: key,
    })

    return getSignedUrl(this.s3Client, command, { expiresIn })
  }
}
