/**
 * 로그인 DTO
 */

import { IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  id: string;

  @IsString()
  @MinLength(6)
  password: string;
}
