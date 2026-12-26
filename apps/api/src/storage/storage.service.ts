import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { Readable } from "stream";

@Injectable()
export class StorageService {
  private client?: S3Client;
  private bucketName?: string;
  private baseUrl?: string;

  async upload(input: {
    key: string;
    body: Buffer;
    contentType: string;
  }): Promise<string> {
    await this.s3().send(
      new PutObjectCommand({
        Bucket: this.bucket(),
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
      }),
    );

    return `${this.publicBaseUrl()}/${input.key}`;
  }

  async getObject(url: string) {
    const key = this.keyFromUrl(url);
    if (!key) {
      return null;
    }

    const result = await this.s3().send(
      new GetObjectCommand({
        Bucket: this.bucket(),
        Key: key,
      }),
    );
    if (!result.Body) {
      throw new NotFoundException("File not found");
    }

    return {
      body: result.Body as Readable,
      contentType: result.ContentType || "application/octet-stream",
      contentLength: result.ContentLength,
    };
  }

  async deleteByUrl(url: string) {
    const key = this.keyFromUrl(url);
    if (!key) {
      return;
    }

    await this.s3().send(
      new DeleteObjectCommand({
        Bucket: this.bucket(),
        Key: key,
      }),
    );
  }

  private keyFromUrl(url: string) {
    const prefix = `${this.publicBaseUrl()}/`;
    if (!url.startsWith(prefix)) {
      return null;
    }
    return decodeURIComponent(url.slice(prefix.length));
  }

  private s3() {
    if (!this.client) {
      this.client = new S3Client({
        region: process.env.CLOUDFLARE_REGION ?? "auto",
        endpoint: (process.env.CLOUDFLARE_BUCKET_URL ?? "").replace(/\/$/, ""),
        credentials: {
          accessKeyId: process.env.CLOUDFLARE_ACCESS_KEY ?? "",
          secretAccessKey: process.env.CLOUDFLARE_SECRET_KEY ?? "",
        },
        requestChecksumCalculation: "WHEN_REQUIRED",
        responseChecksumValidation: "WHEN_REQUIRED",
      });
    }
    return this.client;
  }

  private bucket() {
    if (!this.bucketName) {
      const bucket = process.env.CLOUDFLARE_BUCKET_NAME ?? "";
      if (!bucket) {
        throw new InternalServerErrorException("Storage is not configured");
      }
      this.bucketName = bucket;
    }
    return this.bucketName;
  }

  private publicBaseUrl() {
    if (!this.baseUrl) {
      const publicUrl = (process.env.CLOUDFLARE_PUBLIC_URL ?? "").replace(
        /\/$/,
        "",
      );
      if (publicUrl) {
        this.baseUrl = publicUrl;
      } else {
        const endpoint = (process.env.CLOUDFLARE_BUCKET_URL ?? "").replace(
          /\/$/,
          "",
        );
        this.baseUrl = `${endpoint}/${this.bucket()}`;
      }
    }
    return this.baseUrl;
  }
}
