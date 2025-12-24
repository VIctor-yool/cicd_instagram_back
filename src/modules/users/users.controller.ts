/**
 * 사용자 컨트롤러
 * 
 * 사용자 관련 API 엔드포인트 처리
 */

import { Controller, Get, Patch, Param, UseGuards, Req, NotFoundException, Body, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../../common/guard/jwt-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * 현재 로그인한 사용자 정보 조회
   * @param req Request 객체 (JWT에서 사용자 ID 추출)
   * @returns 사용자 정보
   */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: Request) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User ID not found in token');
    }
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 비밀번호 제외하고 반환
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * 현재 로그인한 사용자 프로필 업데이트
   * @param req Request 객체
   * @param updateUserDto 업데이트할 프로필 데이터
   * @returns 업데이트된 사용자 정보
   */
  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateMe(@Req() req: Request, @Body() updateUserDto: UpdateUserDto) {
    const userId = req.user?.sub;
    if (!userId) {
      throw new UnauthorizedException('User ID not found in token');
    }
    const updatedUser = await this.usersService.updateUser(userId, updateUserDto);

    // 비밀번호 제외하고 반환
    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  /**
   * 특정 사용자 프로필 조회
   * @param id 사용자 ID
   * @returns 사용자 정보
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findOne(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}
