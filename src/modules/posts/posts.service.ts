/**
 * 게시글 서비스
 * 
 * 게시글 관련 데이터베이스 작업 처리
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
  private readonly supabase;

  constructor(private readonly supabaseService: SupabaseService) {
    this.supabase = this.supabaseService.getClient();
  }

  /**
   * 게시글 생성
   * @param userId 사용자 ID
   * @param createPostDto 게시글 데이터
   * @returns 생성된 게시글 정보
   */
  async create(userId: string, createPostDto: CreatePostDto) {
    const { data, error } = await this.supabase
      .from('posts')
      .insert([
        {
          user_id: userId,
          image_url: createPostDto.imageUrl,
          caption: createPostDto.caption || null,
        },
      ])
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  /**
   * 피드 조회 (팔로우한 사용자들의 게시글)
   * @param userId 현재 사용자 ID
   * @returns 게시글 배열
   */
  async getFeed(userId: string) {
    // TODO: 팔로우 기능 구현 후, 팔로우한 사용자들의 게시글만 조회
    // 현재는 모든 게시글을 최신순으로 조회
    const { data: posts, error } = await this.supabase
      .from('posts')
      .select('id, image_url, caption, created_at, user_id')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      throw error;
    }

    if (!posts || posts.length === 0) {
      return [];
    }

    // 각 게시글의 작성자 정보 조회
    const userIds = [...new Set(posts.map((post: any) => post.user_id))];
    const { data: users, error: usersError } = await this.supabase
      .from('users')
      .select('id, nickname, profile_url')
      .in('id', userIds);

    if (usersError) {
      throw usersError;
    }

    // 사용자 정보를 Map으로 변환 (빠른 조회)
    const usersMap = new Map<any, any>((users || []).map((user: any) => [user.id, user]));

    // 응답 형식 변환
    return posts.map((post: any) => {
      const user: any = usersMap.get(post.user_id) || null;
      return {
        id: post.id,
        username: user?.nickname || user?.id || 'unknown',
        profileImage: user?.profile_url || null,
        imageUrl: post.image_url || '',
        caption: post.caption || '',
        likes: 0, // TODO: 좋아요 기능 구현 후
        comments: 0, // TODO: 댓글 기능 구현 후
        timestamp: post.created_at || new Date().toISOString(),
      };
    });
  }

  /**
   * 특정 사용자의 게시글 조회
   * @param userId 사용자 ID
   * @returns 게시글 이미지 배열
   */
  async getUserPosts(userId: string) {
    const { data, error } = await this.supabase
      .from('posts')
      .select('id, image_url, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    // 응답 형식 변환
    return (data || []).map((post: any) => ({
      id: post.id,
      imageUrl: post.image_url,
      thumbnailUrl: post.image_url,
    }));
  }
}

