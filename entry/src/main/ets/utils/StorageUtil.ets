/**
 * 本地存储工具类
 * 使用 AppStorage 进行数据持久化
 */
export class StorageUtil {
  // 存储键名
  private static readonly USER_ID_KEY = 'userId';
  private static readonly USERNAME_KEY = 'username';
  private static readonly PHONE_KEY = 'phone';
  private static readonly IS_LOGGED_IN_KEY = 'isLoggedIn';

  /**
   * 保存用户登录信息
   */
  static saveUserInfo(userId: number, username: string, phone: string) {
    AppStorage.SetOrCreate(this.USER_ID_KEY, userId);
    AppStorage.SetOrCreate(this.USERNAME_KEY, username);
    AppStorage.SetOrCreate(this.PHONE_KEY, phone);
    AppStorage.SetOrCreate(this.IS_LOGGED_IN_KEY, true);
  }

  /**
   * 获取用户ID
   */
  static getUserId(): number | undefined {
    return AppStorage.Get<number>(this.USER_ID_KEY);
  }

  /**
   * 获取用户名
   */
  static getUsername(): string | undefined {
    return AppStorage.Get<string>(this.USERNAME_KEY);
  }

  /**
   * 获取手机号
   */
  static getPhone(): string | undefined {
    return AppStorage.Get<string>(this.PHONE_KEY);
  }

  /**
   * 检查是否已登录
   */
  static isLoggedIn(): boolean {
    return AppStorage.Get<boolean>(this.IS_LOGGED_IN_KEY) || false;
  }

  /**
   * 清除用户信息（登出）
   */
  static clearUserInfo() {
    AppStorage.SetOrCreate(this.USER_ID_KEY, undefined);
    AppStorage.SetOrCreate(this.USERNAME_KEY, undefined);
    AppStorage.SetOrCreate(this.PHONE_KEY, undefined);
    AppStorage.SetOrCreate(this.IS_LOGGED_IN_KEY, false);
  }
}

