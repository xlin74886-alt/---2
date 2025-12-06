/**
 * 本地存储工具类（持久化版本）
 * 使用 Preferences 进行数据持久化
 * 替代原来的 AppStorage（AppStorage 只是内存存储，应用关闭后会丢失）
 * 
 * 使用前必须先在 EntryAbility 中初始化 PreferencesUtil！
 */
import { PreferencesUtil } from './PreferencesUtil';

export class StorageUtil {
  // 存储键名
  private static readonly USER_ID_KEY = 'userId';
  private static readonly USERNAME_KEY = 'username';
  private static readonly PHONE_KEY = 'phone';
  private static readonly IS_LOGGED_IN_KEY = 'isLoggedIn';
  private static readonly REMEMBER_ME_KEY = 'rememberMe';
  private static readonly SAVED_USERNAME_KEY = 'savedUsername';
  private static readonly SAVED_PASSWORD_KEY = 'savedPassword';
  private static readonly LOGIN_TIME_KEY = 'loginTime';
  
  /**
   * 保存用户登录信息
   * @param userId - 用户ID
   * @param username - 用户名
   * @param phone - 手机号
   */
  static async saveUserInfo(userId: number, username: string, phone: string): Promise<boolean> {
    try {
      await PreferencesUtil.putNumber(this.USER_ID_KEY, userId);
      await PreferencesUtil.putString(this.USERNAME_KEY, username);
      await PreferencesUtil.putString(this.PHONE_KEY, phone);
      await PreferencesUtil.putBoolean(this.IS_LOGGED_IN_KEY, true);
      await PreferencesUtil.putNumber(this.LOGIN_TIME_KEY, Date.now());
      
      console.info('✅ [StorageUtil] 用户信息已保存（持久化）');
      return true;
    } catch (e) {
      console.error('❌ [StorageUtil] 保存用户信息失败:', e);
      return false;
    }
  }
  
  /**
   * 获取用户ID
   */
  static async getUserId(): Promise<number> {
    return await PreferencesUtil.getNumber(this.USER_ID_KEY, 0);
  }
  
  /**
   * 获取用户名
   */
  static async getUsername(): Promise<string> {
    return await PreferencesUtil.getString(this.USERNAME_KEY, '');
  }
  
  /**
   * 获取手机号
   */
  static async getPhone(): Promise<string> {
    return await PreferencesUtil.getString(this.PHONE_KEY, '');
  }
  
  /**
   * 获取完整的用户信息
   */
  static async getUserInfo(): Promise<{ userId: number, username: string, phone: string } | null> {
    const userId = await this.getUserId();
    if (userId === 0) return null;
    
    return {
      userId: userId,
      username: await this.getUsername(),
      phone: await this.getPhone()
    };
  }
  
  /**
   * 检查是否已登录
   */
  static async isLoggedIn(): Promise<boolean> {
    return await PreferencesUtil.getBoolean(this.IS_LOGGED_IN_KEY, false);
  }
  
  /**
   * 获取登录时间戳
   */
  static async getLoginTime(): Promise<number> {
    return await PreferencesUtil.getNumber(this.LOGIN_TIME_KEY, 0);
  }
  
  /**
   * 保存"记住我"设置
   * @param remember - 是否记住
   * @param username - 用户名（可选）
   * @param password - 密码（可选，加密存储）
   */
  static async saveRememberMe(remember: boolean, username?: string, password?: string): Promise<boolean> {
    try {
      await PreferencesUtil.putBoolean(this.REMEMBER_ME_KEY, remember);
      
      if (remember && username) {
        await PreferencesUtil.putString(this.SAVED_USERNAME_KEY, username);
        // 注意：实际项目中应该加密存储密码！
        if (password) {
          // TODO: 使用加密算法加密密码
          await PreferencesUtil.putString(this.SAVED_PASSWORD_KEY, password);
        }
      } else {
        // 如果不记住，清除保存的凭据
        await PreferencesUtil.remove(this.SAVED_USERNAME_KEY);
        await PreferencesUtil.remove(this.SAVED_PASSWORD_KEY);
      }
      
      console.info(`✅ [StorageUtil] "记住我"设置已保存: ${remember}`);
      return true;
    } catch (e) {
      console.error('❌ [StorageUtil] 保存"记住我"失败:', e);
      return false;
    }
  }
  
  /**
   * 获取"记住我"状态
   */
  static async getRememberMe(): Promise<boolean> {
    return await PreferencesUtil.getBoolean(this.REMEMBER_ME_KEY, false);
  }
  
  /**
   * 获取保存的用户名
   */
  static async getSavedUsername(): Promise<string> {
    return await PreferencesUtil.getString(this.SAVED_USERNAME_KEY, '');
  }
  
  /**
   * 获取保存的密码（如果有）
   * 注意：实际项目中应该加密存储和读取！
   */
  static async getSavedPassword(): Promise<string> {
    // TODO: 使用解密算法解密密码
    return await PreferencesUtil.getString(this.SAVED_PASSWORD_KEY, '');
  }
  
  /**
   * 清除用户信息（登出）
   */
  static async clearUserInfo(): Promise<boolean> {
    try {
      await PreferencesUtil.remove(this.USER_ID_KEY);
      await PreferencesUtil.remove(this.USERNAME_KEY);
      await PreferencesUtil.remove(this.PHONE_KEY);
      await PreferencesUtil.putBoolean(this.IS_LOGGED_IN_KEY, false);
      await PreferencesUtil.remove(this.LOGIN_TIME_KEY);
      
      // 注意：不清除"记住我"的设置，以便下次登录时自动填充
      
      console.info('✅ [StorageUtil] 用户信息已清除');
      return true;
    } catch (e) {
      console.error('❌ [StorageUtil] 清除用户信息失败:', e);
      return false;
    }
  }
  
  /**
   * 完全清除所有数据（包括"记住我"）
   */
  static async clearAll(): Promise<boolean> {
    try {
      await PreferencesUtil.clear();
      console.info('✅ [StorageUtil] 所有数据已清除');
      return true;
    } catch (e) {
      console.error('❌ [StorageUtil] 清除所有数据失败:', e);
      return false;
    }
  }
  
  /**
   * 检查登录是否过期（7天）
   */
  static async isLoginExpired(days: number = 7): Promise<boolean> {
    const loginTime = await this.getLoginTime();
    if (loginTime === 0) return true;
    
    const now = Date.now();
    const expireTime = days * 24 * 60 * 60 * 1000; // 转换为毫秒
    
    return (now - loginTime) > expireTime;
  }
}

/**
 * 使用示例：
 * 
 * // 1. 在 EntryAbility.ets 中初始化 PreferencesUtil
 * import { PreferencesUtil } from '../utils/PreferencesUtil';
 * 
 * async onCreate() {
 *   await PreferencesUtil.init(this.context);
 * }
 * 
 * // 2. 在登录页面使用
 * import { StorageUtil } from '../utils/StorageUtil';
 * 
 * // 登录成功后保存
 * await StorageUtil.saveUserInfo(1001, 'admin', '13800138000');
 * 
 * // 保存"记住我"
 * if (this.rememberMe) {
 *   await StorageUtil.saveRememberMe(true, this.username, this.password);
 * }
 * 
 * // 3. 在页面初始化时检查
 * async aboutToAppear() {
 *   // 检查是否已登录
 *   const isLoggedIn = await StorageUtil.isLoggedIn();
 *   if (isLoggedIn) {
 *     // 检查是否过期
 *     const expired = await StorageUtil.isLoginExpired(7);
 *     if (!expired) {
 *       // 自动跳转到主页
 *       router.replaceUrl({ url: 'pages/WindMonitor' });
 *       return;
 *     }
 *   }
 *   
 *   // 检查"记住我"
 *   const rememberMe = await StorageUtil.getRememberMe();
 *   if (rememberMe) {
 *     this.username = await StorageUtil.getSavedUsername();
 *     this.rememberMe = true;
 *   }
 * }
 * 
 * // 4. 登出时清除
 * async handleLogout() {
 *   await StorageUtil.clearUserInfo();
 *   router.replaceUrl({ url: 'pages/Login' });
 * }
 */
