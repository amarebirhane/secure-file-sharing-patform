import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { ScheduleModule } from '@nestjs/schedule';
import { FilesModule } from './files/files.module';
import { NotificationsModule } from './notifications/notifications.module'; // New
import { MailerModule } from '@nestjs-modules/mailer'; // npm install @nestjs-modules/mailer
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { WinstonModule } from 'nest-winston';
import { HelmetModule } from '@nestjs/helmet';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]), // Rate limit
    ScheduleModule.forRoot(),
    WinstonModule.forRoot({ /* Logger config */ }),
    HelmetModule,
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'amare',
      database: 'securefiles',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),
    JwtModule.register({
      secret: 'secretKey', // Use env var
      signOptions: { expiresIn: '1h' },
    }),
    AuthModule,
    FilesModule,
    ScheduleModule.forRoot(),
    MailerModule.forRoot({
      transport: {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      },
      defaults: { from: '"SecureShare" <noreply@secureshare.com>' },
    }),
    AuthModule,
    FilesModule,
    NotificationsModule,
    AuthModule,
    FilesModule,
    AdminModule, // New
    AnalyticsModule, // New
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    // JWT Auth Guard global
  ],
})
export class AppModule {}