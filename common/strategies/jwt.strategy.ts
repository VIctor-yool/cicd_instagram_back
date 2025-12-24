/**
 * JWT 전략
 * 
 * Passport JWT 전략 구현
 */

import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // 쿠키에서 JWT 토큰 추출
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          return request?.cookies?.access_token;
        },
        ExtractJwt.fromAuthHeaderAsBearerToken(), // Bearer 토큰도 지원
      ]),
      secretOrKey: process.env.JWT_SECRET || 'your-secret-key',
      ignoreExpiration: false,
    });
  }

  /**
   * JWT 페이로드 검증
   * @param payload JWT 페이로드
   * @returns 사용자 정보 객체
   */
  async validate(payload: any) {
    return { sub: payload.sub };
  }
}
