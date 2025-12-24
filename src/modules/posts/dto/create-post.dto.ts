/**
 * 게시글 생성 DTO
 */

import { IsString, IsUrl, MaxLength, IsOptional } from 'class-validator';

export class CreatePostDto {
  @IsUrl()
  imageUrl: string;

  @IsOptional()
  @IsString()
  @MaxLength(2200)
  caption?: string;
}

