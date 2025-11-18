// src/files/files.controller.ts
import { Controller, Post, UseInterceptors, UploadedFile, Body, Get } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { S3Service } from './s3.service'; // Implement S3 upload with encryption

import { Get, Res } from '@nestjs/common';

@Controller('files')
export class FilesController {
  constructor(private s3Service: S3Service) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Body() body: { password: string }) {
    // Encrypt with AES-256 using body.password, upload to S3
    const encryptedKey = await this.s3Service.encryptAndUpload(file.buffer, body.password);
    return { key: encryptedKey, message: 'File uploaded securely' };
  }

  @Get(':key/download')
  async download(@Param('key') key: string, @Query('password') password: string) {
    // Decrypt and stream
    return this.s3Service.decryptAndDownload(key, password);
  }
  @Get('backup')
  async getBackup(@Req() req: any, @Res() res: Response) {
    const userId = req.user.sub; // From JWT guard
    return this.filesService.createBackup(userId, res);
  }
}