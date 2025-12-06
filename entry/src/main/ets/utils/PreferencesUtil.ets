/**
 * 持久化存储工具类
 * 使用 Preferences 进行数据持久化（替代 AppStorage）
 * 数据会保存到磁盘，应用重启后仍然存在
 */
import preferences from '@ohos.data.preferences';

export class PreferencesUtil {
  private static readonly STORE_NAME = 'wind_monitor_data';
  private static dataStore: preferences.Preferences | null = null;
  private static isInitialized: boolean = false;
  
  /**
   * 初始化 Preferences
   * 必须在应用启动时调用（EntryAbility.onCreate）
   */
  static async init(context: any): Promise<boolean> {
    if (this.isInitialized && this.dataStore) {
      console.info('✅ [PreferencesUtil] 已经初始化，跳过');
      return true;
    }
    
    try {
      console.info('🔧 [PreferencesUtil] 开始初始化...');
      this.dataStore = await preferences.getPreferences(context, this.STORE_NAME);
      this.isInitialized = true;
      console.info('✅ [PreferencesUtil] 初始化成功');
      return true;
    } catch (e) {
      console.error('❌ [PreferencesUtil] 初始化失败:', JSON.stringify(e));
      return false;
    }
  }
  
  /**
   * 检查是否已初始化
   */
  private static checkInit(): boolean {
    if (!this.isInitialized || !this.dataStore) {
      console.error('❌ [PreferencesUtil] 未初始化！请先调用 init()');
      return false;
    }
    return true;
  }
  
  /**
   * 保存字符串
   */
  static async putString(key: string, value: string): Promise<boolean> {
    if (!this.checkInit()) return false;
    try {
      await this.dataStore!.put(key, value);
      await this.dataStore!.flush();
      console.info(`✅ [PreferencesUtil] 保存成功: ${key} = ${value}`);
      return true;
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 保存失败: ${key}`, e);
      return false;
    }
  }
  
  /**
   * 获取字符串
   */
  static async getString(key: string, defaultValue: string = ''): Promise<string> {
    if (!this.checkInit()) return defaultValue;
    try {
      const value = await this.dataStore!.get(key, defaultValue) as string;
      console.info(`📖 [PreferencesUtil] 读取: ${key} = ${value}`);
      return value;
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 读取失败: ${key}`, e);
      return defaultValue;
    }
  }
  
  /**
   * 保存数字
   */
  static async putNumber(key: string, value: number): Promise<boolean> {
    if (!this.checkInit()) return false;
    try {
      await this.dataStore!.put(key, value);
      await this.dataStore!.flush();
      console.info(`✅ [PreferencesUtil] 保存成功: ${key} = ${value}`);
      return true;
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 保存失败: ${key}`, e);
      return false;
    }
  }
  
  /**
   * 获取数字
   */
  static async getNumber(key: string, defaultValue: number = 0): Promise<number> {
    if (!this.checkInit()) return defaultValue;
    try {
      const value = await this.dataStore!.get(key, defaultValue) as number;
      console.info(`📖 [PreferencesUtil] 读取: ${key} = ${value}`);
      return value;
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 读取失败: ${key}`, e);
      return defaultValue;
    }
  }
  
  /**
   * 保存布尔值
   */
  static async putBoolean(key: string, value: boolean): Promise<boolean> {
    if (!this.checkInit()) return false;
    try {
      await this.dataStore!.put(key, value);
      await this.dataStore!.flush();
      console.info(`✅ [PreferencesUtil] 保存成功: ${key} = ${value}`);
      return true;
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 保存失败: ${key}`, e);
      return false;
    }
  }
  
  /**
   * 获取布尔值
   */
  static async getBoolean(key: string, defaultValue: boolean = false): Promise<boolean> {
    if (!this.checkInit()) return defaultValue;
    try {
      const value = await this.dataStore!.get(key, defaultValue) as boolean;
      console.info(`📖 [PreferencesUtil] 读取: ${key} = ${value}`);
      return value;
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 读取失败: ${key}`, e);
      return defaultValue;
    }
  }
  
  /**
   * 保存对象（自动序列化为 JSON）
   */
  static async putObject(key: string, value: object): Promise<boolean> {
    try {
      const jsonStr = JSON.stringify(value);
      return await this.putString(key, jsonStr);
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 对象序列化失败: ${key}`, e);
      return false;
    }
  }
  
  /**
   * 获取对象（自动反序列化 JSON）
   */
  static async getObject<T>(key: string, defaultValue: T): Promise<T> {
    const str = await this.getString(key, '');
    if (!str) return defaultValue;
    try {
      return JSON.parse(str) as T;
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 对象反序列化失败: ${key}`, e);
      return defaultValue;
    }
  }
  
  /**
   * 删除指定 key 的数据
   */
  static async remove(key: string): Promise<boolean> {
    if (!this.checkInit()) return false;
    try {
      await this.dataStore!.delete(key);
      await this.dataStore!.flush();
      console.info(`✅ [PreferencesUtil] 删除成功: ${key}`);
      return true;
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 删除失败: ${key}`, e);
      return false;
    }
  }
  
  /**
   * 检查 key 是否存在
   */
  static async has(key: string): Promise<boolean> {
    if (!this.checkInit()) return false;
    try {
      return await this.dataStore!.has(key);
    } catch (e) {
      console.error(`❌ [PreferencesUtil] 检查失败: ${key}`, e);
      return false;
    }
  }
  
  /**
   * 清空所有数据
   */
  static async clear(): Promise<boolean> {
    if (!this.checkInit()) return false;
    try {
      await this.dataStore!.clear();
      await this.dataStore!.flush();
      console.info('✅ [PreferencesUtil] 清空所有数据成功');
      return true;
    } catch (e) {
      console.error('❌ [PreferencesUtil] 清空失败', e);
      return false;
    }
  }
  
  /**
   * 获取所有 key
   */
  static async getAllKeys(): Promise<string[]> {
    if (!this.checkInit()) return [];
    try {
      return await this.dataStore!.keys();
    } catch (e) {
      console.error('❌ [PreferencesUtil] 获取所有key失败', e);
      return [];
    }
  }
  
  /**
   * 刷新数据到磁盘（通常不需要手动调用，put/delete 会自动刷新）
   */
  static async flush(): Promise<boolean> {
    if (!this.checkInit()) return false;
    try {
      await this.dataStore!.flush();
      console.info('✅ [PreferencesUtil] 数据已刷新到磁盘');
      return true;
    } catch (e) {
      console.error('❌ [PreferencesUtil] 刷新失败', e);
      return false;
    }
  }
}

/**
 * 使用示例：
 * 
 * // 1. 在 EntryAbility.ets 的 onCreate 中初始化
 * import { PreferencesUtil } from '../utils/PreferencesUtil';
 * 
 * async onCreate() {
 *   await PreferencesUtil.init(this.context);
 * }
 * 
 * // 2. 在页面中使用
 * // 保存数据
 * await PreferencesUtil.putString('username', 'admin');
 * await PreferencesUtil.putNumber('userId', 1001);
 * await PreferencesUtil.putBoolean('rememberMe', true);
 * 
 * // 读取数据
 * const username = await PreferencesUtil.getString('username', '');
 * const userId = await PreferencesUtil.getNumber('userId', 0);
 * const rememberMe = await PreferencesUtil.getBoolean('rememberMe', false);
 * 
 * // 保存对象
 * await PreferencesUtil.putObject('userInfo', {
 *   id: 1001,
 *   name: 'admin',
 *   phone: '13800138000'
 * });
 * 
 * // 读取对象
 * const userInfo = await PreferencesUtil.getObject('userInfo', {});
 * 
 * // 删除数据
 * await PreferencesUtil.remove('username');
 * 
 * // 清空所有
 * await PreferencesUtil.clear();
 */
