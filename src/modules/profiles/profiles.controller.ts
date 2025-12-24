import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { JwtAuthGuard } from '../../../common/guard/jwt-auth.guard';
import type { Request } from 'express';

@Controller('profiles')
export class ProfilesController {
  constructor(private profiles: ProfilesService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  getMyProfile(@Req() req: Request) {
    return this.profiles.getProfile(req.user?.sub || '');
  }
}
