/**
 * 인증 컨트롤러
 * 
 * 로그인, 회원가입, 로그아웃 API 엔드포인트 처리
 */

import { Body, Controller, Post, Res, HttpCode, HttpStatus } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * 회원가입
   * @param signupDto 회원가입 정보
   * @returns 생성된 사용자 정보
   */
  @Post('signup')
  async signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(
      signupDto.id,
      signupDto.nickname,
      signupDto.password,
      signupDto.profile_url,
    );
  }

  /**
   * 로그인
   * @param loginDto 로그인 정보
   * @param res Express Response 객체 (쿠키 설정용)
   * @returns 인증 성공 메시지 및 사용자 정보
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { token, user } = await this.authService.login(loginDto.id, loginDto.password);

    // JWT 토큰을 HTTP-only 쿠키로 설정
    res.cookie('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 24시간
    });

    return {
      message: 'Login successful',
      user,
    };
  }

  /**
   * 로그아웃
   * @param res Express Response 객체 (쿠키 삭제용)
   * @returns 로그아웃 성공 메시지
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token');
    return { message: 'Logout successful' };
  }
}
