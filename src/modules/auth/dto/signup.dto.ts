/**
 * 회원가입 DTO
 */

import { IsString, MinLength, MaxLength, IsOptional } from 'class-validator';

export class SignupDto {
  @IsString()
  id: string;

  @IsString()
  @MinLength(2)
  @MaxLength(20)
  nickname: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsString()
  profile_url?: string;
}
