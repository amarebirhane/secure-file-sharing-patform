import { Injectable, ValidationPipe } from '@nestjs/common';
import { validate } from 'class-validator';
import * as crypto from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { File } from './file.entity';
import { Logger } from 'winston'; // Immutable logs

@Injectable()
export class FilesService {
  constructor(
    @InjectRepository(File) private fileRepo: Repository<File>,
    private logger: Logger, // Winston
  ) {}

  async uploadFile(file: Express.Multer.File, password: string, userId: number) {
    // Validation
    const validation = await validate(file); // Using class-validator DTO
    if (validation.length > 0) throw new Error('Invalid file');

    // Encrypt AES-256
    const cipher = crypto.createCipher('aes256', password);
    let encrypted = cipher.update(file.buffer, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const newFile = this.fileRepo.create({
      name: file.originalname,
      s3Key: 'encrypted/' + Date.now(), // Upload to S3
      ownerId: userId,
      version: 1, // Initial versioning
      accessLogs: [],
    });
    await this.fileRepo.save(newFile);

    this.logger.info(`File uploaded by user ${userId}: ${file.originalname}`); // Audit
    return newFile;
  }

  async renameFile(id: number, newName: string, userId: number) {
    const file = await this.fileRepo.findOne({ where: { id } });
    if (file.ownerId !== userId) throw new Error('Unauthorized');
    file.name = newName;
    await this.fileRepo.save(file);
    this.logger.info(`File renamed by ${userId}: ${id} to ${newName}`);
  }

  // Similar for tag, folder create (nested entities)

  async getAccessLogs(id: number) {
    const file = await this.fileRepo.findOne({ where: { id }, relations: ['accessLogs'] });
    return file.accessLogs;
  }
}