import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import {
  createCipheriv,
  createHash,
  randomBytes,
  randomInt,
  randomUUID,
  scryptSync,
} from 'crypto';
import {
  OtpPurpose,
  Role,
  User,
  WorkerProfile,
  WorkerStatus,
} from '@prisma/client';
import {
  ForgotPasswordDto,
  LoginDto,
  ResetPasswordDto,
  VerifyOtpDto,
} from '../dto/login.dto';
import { RegisterCustomerDto, RegisterWorkerDto } from '../dto/register.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  private readonly accessTokenTtl = '15m';
  private readonly refreshTokenDays = 30;
  private readonly otpMinutes = 5;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async registerCustomer(dto: RegisterCustomerDto) {
    await this.ensureUniqueIdentity(dto.phone, dto.email);

    const user = await this.prisma.user.create({
      data: {
        phone: dto.phone.trim(),
        email: dto.email?.trim().toLowerCase(),
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        passwordHash: await argon2.hash(dto.password),
        role: Role.CUSTOMER,
      },
    });

    const otp = await this.createOtp(user.id, OtpPurpose.PHONE_VERIFICATION);

    return {
      user: this.toSafeUser(user),
      verificationRequired: true,
      ...this.devOtp(otp.code),
    };
  }

  async registerWorker(dto: RegisterWorkerDto) {
    await this.ensureUniqueIdentity(dto.phone, dto.email);

    const user = await this.prisma.user.create({
      data: {
        phone: dto.phone.trim(),
        email: dto.email?.trim().toLowerCase(),
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        passwordHash: await argon2.hash(dto.password),
        role: Role.WORKER,
        workerProfile: {
          create: {
            nin: this.encryptSensitiveValue(dto.nin),
            tradeCategory: dto.tradeCategory,
            bio: dto.bio?.trim(),
            yearsExperience: dto.yearsExperience,
            portfolioPhotos: dto.portfolioPhotos ?? [],
            status: WorkerStatus.PENDING,
          },
        },
      },
      include: { workerProfile: true },
    });

    const otp = await this.createOtp(user.id, OtpPurpose.PHONE_VERIFICATION);

    return {
      user: this.toSafeUser(user),
      workerProfile: this.toSafeWorkerProfile(user.workerProfile),
      verificationRequired: true,
      ...this.devOtp(otp.code),
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { phone: dto.phone.trim() },
      include: { workerProfile: true },
    });

    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) {
      throw new UnauthorizedException('Invalid phone number or password');
    }

    if (!user.isActive) {
      throw new ForbiddenException('Account is inactive');
    }

    if (!user.isVerified) {
      throw new UnauthorizedException('Phone number is not verified');
    }

    return this.issueAuthResponse(user);
  }

  async refresh(refreshToken: string) {
    const tokenHash = await this.hashToken(refreshToken);
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { include: { workerProfile: true } } },
    });

    if (
      !storedToken ||
      storedToken.revokedAt ||
      storedToken.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });

    return this.issueAuthResponse(storedToken.user);
  }

  async logout(refreshToken: string) {
    const tokenHash = await this.hashToken(refreshToken);

    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const user = await this.prisma.user.findUnique({
      where: { phone: dto.phone.trim() },
      include: { workerProfile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.consumeOtp(user.id, OtpPurpose.PHONE_VERIFICATION, dto.code);

    const verifiedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
      include: { workerProfile: true },
    });

    return this.issueAuthResponse(verifiedUser);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { phone: dto.phone.trim() },
    });

    if (!user) {
      return { resetStarted: true };
    }

    const otp = await this.createOtp(user.id, OtpPurpose.PASSWORD_RESET);

    return {
      resetStarted: true,
      ...this.devOtp(otp.code),
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { phone: dto.phone.trim() },
      include: { workerProfile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.consumeOtp(user.id, OtpPurpose.PASSWORD_RESET, dto.code);

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await argon2.hash(dto.newPassword),
        refreshTokens: {
          updateMany: {
            where: { revokedAt: null },
            data: { revokedAt: new Date() },
          },
        },
      },
      include: { workerProfile: true },
    });

    return this.issueAuthResponse(updatedUser);
  }

  private async ensureUniqueIdentity(phone: string, email?: string) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [
          { phone: phone.trim() },
          ...(email ? [{ email: email.trim().toLowerCase() }] : []),
        ],
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'A user with this phone or email already exists',
      );
    }
  }

  private async issueAuthResponse(
    user: User & { workerProfile?: WorkerProfile | null },
  ) {
    const payload = {
      sub: user.id,
      role: user.role,
      phone: user.phone,
    };
    const refreshToken = randomUUID();
    const refreshTokenExpiresAt = new Date(
      Date.now() + this.refreshTokenDays * 24 * 60 * 60 * 1000,
    );

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: await this.hashToken(refreshToken),
        expiresAt: refreshTokenExpiresAt,
      },
    });

    return {
      accessToken: await this.jwtService.signAsync(payload, {
        expiresIn: this.accessTokenTtl,
      }),
      refreshToken,
      refreshTokenExpiresAt,
      user: this.toSafeUser(user),
      workerProfile: this.toSafeWorkerProfile(user.workerProfile),
    };
  }

  private async createOtp(userId: string, purpose: OtpPurpose) {
    const code = randomInt(100000, 1000000).toString();

    await this.prisma.otpCode.create({
      data: {
        userId,
        purpose,
        codeHash: await argon2.hash(code),
        expiresAt: new Date(Date.now() + this.otpMinutes * 60 * 1000),
      },
    });

    return { code };
  }

  private async consumeOtp(userId: string, purpose: OtpPurpose, code: string) {
    const otp = await this.prisma.otpCode.findFirst({
      where: {
        userId,
        purpose,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    if (otp.attempts >= 3) {
      throw new UnauthorizedException('OTP attempt limit exceeded');
    }

    const isValid = await argon2.verify(otp.codeHash, code);

    if (!isValid) {
      await this.prisma.otpCode.update({
        where: { id: otp.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    await this.prisma.otpCode.update({
      where: { id: otp.id },
      data: { consumedAt: new Date() },
    });
  }

  private async hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private encryptSensitiveValue(value: string) {
    const key = this.encryptionKey();
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([
      cipher.update(value, 'utf8'),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();

    return [iv, tag, encrypted]
      .map((part) => part.toString('base64'))
      .join(':');
  }

  private encryptionKey() {
    const configuredKey = process.env.ENCRYPTION_KEY;

    if (configuredKey && Buffer.byteLength(configuredKey) === 32) {
      return Buffer.from(configuredKey);
    }

    if (process.env.NODE_ENV === 'production') {
      throw new Error('ENCRYPTION_KEY must be a 32-byte value in production');
    }

    return scryptSync('fundi-development-encryption-key', 'fundi-auth', 32);
  }

  private toSafeUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      isVerified: user.isVerified,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private toSafeWorkerProfile(workerProfile?: WorkerProfile | null) {
    if (!workerProfile) {
      return undefined;
    }

    return {
      id: workerProfile.id,
      userId: workerProfile.userId,
      ninVerified: workerProfile.ninVerified,
      tradeCategory: workerProfile.tradeCategory,
      bio: workerProfile.bio,
      yearsExperience: workerProfile.yearsExperience,
      portfolioPhotos: workerProfile.portfolioPhotos,
      status: workerProfile.status,
      isAvailable: workerProfile.isAvailable,
      avgRating: workerProfile.avgRating,
      totalJobs: workerProfile.totalJobs,
      isPro: workerProfile.isPro,
      createdAt: workerProfile.createdAt,
    };
  }

  private devOtp(code: string) {
    return process.env.NODE_ENV === 'production' ? {} : { devOtpCode: code };
  }
}
