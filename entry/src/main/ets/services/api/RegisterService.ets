import { HttpClient } from '../http/HttpClient';

/**
 * 注册请求参数
 */
export interface RegisterRequest {
  username: string;  // 用户名（3-50个字符）
  password: string;  // 密码（6-50个字符）
  phone: string;     // 手机号（11位）
}

/**
 * 注册响应数据
 */
export interface RegisterResponse {
  code: number;
  message: string;
  data?: {
    user_id: number;
    username: string;
  };
}

/**
 * 注册服务
 */
export class RegisterService {
  /**
   * 用户注册
   * @param username 用户名
   * @param password 密码
   * @param phone 手机号
   */
  static async register(username: string, password: string, phone: string): Promise<RegisterResponse> {
    const requestData: RegisterRequest = {
      username,
      password,
      phone
    };
    
    try {
      const response = await HttpClient.post('/api/register', requestData);
      return response as RegisterResponse;
    } catch (error) {
      throw error;
    }
  }
}

