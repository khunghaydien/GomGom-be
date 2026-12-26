import { BadRequestException } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";

export const MAX_UPLOAD_FILE_SIZE = 100 * 1024 * 1024;

export type UploadFile = {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
};

export const fileInterceptor = FileInterceptor("file", {
  storage: memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_FILE_SIZE },
});

export function requireUploadFile(file: UploadFile | undefined) {
  if (!file?.buffer?.length) {
    throw new BadRequestException("File is required");
  }
  return file;
}
