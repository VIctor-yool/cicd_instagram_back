/**
 * JWT 인증 가드
 * 
 * JWT 토큰을 통한 인증 보호
 */

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
