/**
 * 게시글 컨트롤러
 * 
 * 게시글 관련 API 엔드포인트 처리
 */

import { Controller, Get, Post, Body, Param, UseGuards, Req, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { JwtAuthGuard } from '../../../common/guard/jwt-auth.guard';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  /**
   * 게시글 생성
   * @param req Request 객체 (JWT에서 사용자 ID 추출)
   * @param createPostDto 게시글 데이터
   * @returns 생성된 게시글 정보
   */
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Req() req: Request, @Body() createPostDto: CreatePostDto) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User ID not found in token');
    }
    return this.postsService.create(userId, createPostDto);
  }

  /**
   * 피드 조회
   * @param req Request 객체
   * @returns 게시글 배열
   */
  @UseGuards(JwtAuthGuard)
  @Get('feed')
  async getFeed(@Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User ID not found in token');
    }
    return this.postsService.getFeed(userId);
  }

  /**
   * 특정 사용자의 게시글 조회
   * @param userId 사용자 ID
   * @returns 게시글 이미지 배열
   */
  @Get('user/:userId')
  async getUserPosts(@Param('userId') userId: string) {
    return this.postsService.getUserPosts(userId);
  }
}

