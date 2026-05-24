import { IsPhoneNumber, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsPhoneNumber('NG')
  phone: string;

  @IsString()
  @MinLength(8)
  password: string;
}

export class RefreshTokenDto {
  @IsString()
  refreshToken: string;
}

export class VerifyOtpDto {
  @IsPhoneNumber('NG')
  phone: string;

  @IsString()
  @MinLength(6)
  code: string;
}

export class ForgotPasswordDto {
  @IsPhoneNumber('NG')
  phone: string;
}

export class ResetPasswordDto extends VerifyOtpDto {
  @IsString()
  @MinLength(8)
  newPassword: string;
}
