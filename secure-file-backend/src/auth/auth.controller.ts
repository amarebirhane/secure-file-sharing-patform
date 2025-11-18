import { Controller, Post, Body, Res, HttpCode } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Response } from 'express';
import { MailerService } from '@nestjs-modules/mailer';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private mailerService: MailerService,
  ) {}

  @Post('forgot-password')
  async forgotPassword(@Body('email') email: string) {
    const token = this.authService.generateResetToken(email);
    await this.mailerService.sendMail({
      to: email,
      subject: 'Password Reset',
      template: 'reset', // Use Handlebars if set up
      context: { token, url: `http://localhost:3000/reset-password?token=${token}` }, // Frontend link
    });
    return { message: 'Reset email sent' };
  }

  @Post('send-otp')
  @HttpCode(200)
  async sendOTP(@Body('email') email: string, @Res() res: Response) {
    const otp = this.authService.generateOTP(email);
    await this.mailerService.sendMail({
      to: email,
      subject: 'Your OTP Code',
      text: `Your OTP is: ${otp}. Expires in 5 minutes.`,
    });
    res.status(200).send({ message: 'OTP sent' }); // Don't return OTP
  }

  @Post('verify-otp')
  async verifyOTP(@Body() body: { email: string; otp: string }) {
    return this.authService.verifyOTP(body.email, body.otp);
  }

  @Post('reset-password')
  async resetPassword(@Body() body: { email: string; token: string; password: string }) {
    return this.authService.resetPassword(body.email, body.token, body.password);
  }

  // ... existing login/register ...
}