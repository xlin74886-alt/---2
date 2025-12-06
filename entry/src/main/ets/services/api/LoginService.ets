import { HttpClient } from '../http/HttpClient';

/**
 * 登录请求参数
 */
export interface LoginRequest {
  username: string;  // 用户名或手机号
  password: string;
}

/**
 * 登录响应数据
 */
export interface LoginResponse {
  code: number;
  message: string;
  data?: {
    user_id: number;
    username: string;
    phone: string;
    created_time: string;
  };
}

/**
 * 用户信息响应
 */
export interface UserInfoResponse {
  code: number;
  message: string;
  data?: {
    user_id: number;
    username: string;
    phone: string;
    created_time: string;
    updated_time: string;
  };
}

/**
 * 登录服务
 */
export class LoginService {
  /**
   * 用户登录
   * @param username 用户名或手机号
   * @param password 密码
   */
  static async login(username: string, password: string): Promise<LoginResponse> {
    const requestData: LoginRequest = {
      username,
      password
    };
    
    try {
      const response = await HttpClient.post('/api/login', requestData);
      return response as LoginResponse;
    } catch (error) {
      throw error;
    }
  }

  /**
   * 获取用户信息
   * @param userId 用户ID
   */
  static async getUserInfo(userId: number): Promise<UserInfoResponse> {
    try {
      const response = await HttpClient.get(`/api/user/${userId}`);
      return response as UserInfoResponse;
    } catch (error) {
      throw error;
    }
  }
}

