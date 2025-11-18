import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  generateOTP(email: string): string {
    const otp = crypto.randomInt(100000, 999999).toString();
    // Store in Redis/DB with TTL 5min, e.g., this.userRepository.update({ email }, { otp, otpExpiry: new Date(Date.now() + 5*60*1000) });
    console.log(`Stored OTP for ${email}: ${otp}`); // Mock
    return otp;
  }

  verifyOTP(email: string, otp: string): boolean {
    // Fetch from DB, check expiry and match
    const storedOtp = '123456'; // Mock fetch
    return storedOtp === otp; // && !expired
  }

  generateResetToken(email: string): string {
    const token = crypto.randomBytes(32).toString('hex');
    // Store in DB with expiry
    console.log(`Stored reset token for ${email}: ${token}`);
    return token;
  }

  async resetPassword(email: string, token: string, newPassword: string): Promise<boolean> {
    // Verify token from DB
    const valid = true; // Mock
    if (valid) {
      const hashed = await bcrypt.hash(newPassword, 10);
      // Update user password in DB
      console.log(`Password reset for ${email}`);
      return true;
    }
    return false;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}