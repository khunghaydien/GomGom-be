import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { fileInterceptor, requireUploadFile, UploadFile } from "@app/core";
import { User } from "@app/database";
import { randomUUID } from "crypto";
import { extname } from "path";
import { CurrentUser, RequireEmployee } from "../auth";
import { StorageService } from "./storage.service";

@Controller("storage")
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post("upload")
  @RequireEmployee()
  @UseInterceptors(fileInterceptor)
  async upload(@CurrentUser() user: User, @UploadedFile() file?: UploadFile) {
    const upload = requireUploadFile(file);
    const ext = extname(upload.originalname).toLowerCase();
    const key = `uploads/${user.id}/${randomUUID()}${ext}`;
    const url = await this.storageService.upload({
      key,
      body: upload.buffer,
      contentType: upload.mimetype || "application/octet-stream",
    });

    return {
      key,
      url,
      contentType: upload.mimetype,
      size: upload.size,
    };
  }
}
