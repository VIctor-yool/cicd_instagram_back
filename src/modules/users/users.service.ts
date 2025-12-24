/**
 * 사용자 서비스
 * 
 * 사용자 관련 데이터베이스 작업 처리
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private readonly supabase;

  constructor(private readonly supabaseService: SupabaseService) {
    this.supabase = this.supabaseService.getClient();
  }

  /**
   * ID로 사용자 조회
   * @param id 사용자 ID
   * @returns 사용자 정보
   */
  async findById(id: string) {
    const { data, error } = await this.supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return data;
  }

  /**
   * 닉네임으로 사용자 조회
   * @param nickname 닉네임
   * @returns 사용자 정보
   */
  async findByNickname(nickname: string) {
    const { data, error } = await this.supabase
      .from('users')
      .select('*')
      .eq('nickname', nickname)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return data;
  }

  /**
   * 사용자 생성
   * @param id 사용자 ID
   * @param nickname 닉네임
   * @param password 비밀번호
   * @param profileUrl 프로필 이미지 URL (선택)
   * @returns 생성된 사용자 정보
   */
  async createUser(id: string, nickname: string, password: string, profileUrl?: string) {
    const hashed = await bcrypt.hash(password, 10);

    const { data, error } = await this.supabase.from('users').insert([
      {
        id,
        nickname,
        password: hashed,
        profile_url: profileUrl || null,
      },
    ]).select()
    .single();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * 사용자 인증 (ID와 비밀번호 검증)
   * @param id 사용자 ID
   * @param password 비밀번호
   * @returns 인증 성공 시 사용자 정보, 실패 시 null
   */
  async validateUser(id: string, password: string) {
    const user = await this.findById(id);
    if (!user) {
      return null;
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return null;
    }

    return user;
  }

  /**
   * 사용자 프로필 업데이트
   * @param id 사용자 ID
   * @param updateData 업데이트할 데이터
   * @returns 업데이트된 사용자 정보
   */
  async updateUser(id: string, updateData: { nickname?: string; bio?: string; profile_url?: string }) {
    const { data, error } = await this.supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return data;
  }

  /**
   * 사용자 프로필 조회 (비밀번호 제외)
   * @param id 사용자 ID
   * @returns 사용자 프로필 정보
   */
  async findOne(id: string) {
    const user = await this.findById(id);
    if (!user) {
      return null;
    }

    // 비밀번호 제외하고 반환
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
