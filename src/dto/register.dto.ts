import {
  IsArray,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsUrl,
  Length,
  Min,
  MinLength,
} from 'class-validator';
import { TradeCategory } from '@prisma/client';

export class RegisterCustomerDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsPhoneNumber('NG')
  phone: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;
}

export class RegisterWorkerDto extends RegisterCustomerDto {
  @IsString()
  @Length(11, 11)
  nin: string;

  @IsEnum(TradeCategory)
  tradeCategory: TradeCategory;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  yearsExperience?: number;

  @IsOptional()
  @IsArray()
  @IsUrl(undefined, { each: true })
  portfolioPhotos?: string[];
}
