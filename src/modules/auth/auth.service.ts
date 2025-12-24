/**
 * 인증 서비스
 * 
 * 로그인, 회원가입, JWT 토큰 생성 등 인증 관련 비즈니스 로직 처리
 */

import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * 회원가입
   * @param id 사용자 ID
   * @param nickname 닉네임
   * @param password 비밀번호
   * @param profileUrl 프로필 이미지 URL (선택)
   * @returns 생성된 사용자 정보
   * @throws ConflictException 이미 존재하는 사용자인 경우
   */
  async signup(id: string, nickname: string, password: string, profileUrl?: string) {
    // 중복 ID 체크
    const existingUser = await this.usersService.findById(id);
    if (existingUser) {
      throw new ConflictException('User with this ID already exists');
    }

    // 사용자 생성
    const user = await this.usersService.createUser(id, nickname, password, profileUrl);

    // JWT 토큰 생성
    const token = this.generateToken(user.id);

    return {
      message: 'Signup successful',
      user: {
        id: user.id,
        nickname: user.nickname,
        profile_url: user.profile_url || profileUrl || null,
      },
      token,
    };
  }

  /**
   * 로그인
   * @param id 사용자 ID
   * @param password 비밀번호
   * @returns JWT 토큰 및 사용자 정보
   * @throws UnauthorizedException 인증 실패 시
   */
  async login(id: string, password: string) {
    // 사용자 검증
    const user = await this.usersService.validateUser(id, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // JWT 토큰 생성
    const token = this.generateToken(user.id);

    return {
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        profile_url: user.profile_url || null,
      },
    };
  }

  /**
   * JWT 토큰 생성
   * @param userId 사용자 ID
   * @returns JWT 토큰
   */
  private generateToken(userId: string): string {
    const payload = { sub: userId };
    return this.jwtService.sign(payload, {
      expiresIn: '24h',
    });
  }
}
