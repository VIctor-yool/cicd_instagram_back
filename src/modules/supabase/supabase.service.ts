/**
 * Supabase 서비스
 * 
 * Supabase 클라이언트 제공
 */

import { Inject, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  constructor(
    @Inject('SUPABASE_CLIENT')
    private readonly supabase: SupabaseClient,
  ) {}

  /**
   * Supabase 클라이언트 반환
   * @returns SupabaseClient 인스턴스
   */
  getClient(): SupabaseClient {
    return this.supabase;
  }
}
