/**
 * 全屏工具类
 * 用于鸿蒙应用的全屏显示管理
 * 解决上下黑色长条框问题
 */

import window from '@ohos.window';

export class FullScreenUtil {
  /**
   * 设置全屏模式
   * @param context - 页面上下文
   * @returns Promise<boolean> - 是否设置成功
   */
  static async setFullScreen(context: any): Promise<boolean> {
    try {
      console.info('🖥️ [FullScreenUtil] 开始设置全屏模式...');
      
      // 获取当前窗口
      const windowStage = window.getLastWindow(context);
      const mainWindow = await windowStage;
      
      // 设置全屏模式，隐藏状态栏和导航栏
      await mainWindow.setWindowLayoutFullScreen(true);
      
      // 设置系统栏属性（隐藏状态栏和导航栏）
      await mainWindow.setWindowSystemBarEnable([]);
      
      console.info('✅ [FullScreenUtil] 全屏模式设置成功');
      return true;
    } catch (e) {
      console.error('❌ [FullScreenUtil] 设置全屏失败:', JSON.stringify(e));
      return false;
    }
  }

  /**
   * 设置沉浸式全屏（带透明系统栏）
   * @param context - 页面上下文
   * @returns Promise<boolean> - 是否设置成功
   */
  static async setImmersiveFullScreen(context: any): Promise<boolean> {
    try {
      console.info('🖥️ [FullScreenUtil] 开始设置沉浸式全屏...');
      
      const windowStage = window.getLastWindow(context);
      const mainWindow = await windowStage;
      
      // 设置全屏布局
      await mainWindow.setWindowLayoutFullScreen(true);
      
      // 设置系统栏为透明
      await mainWindow.setWindowSystemBarProperties({
        statusBarColor: '#00000000',
        navigationBarColor: '#00000000',
        isStatusBarLightIcon: false,
        isNavigationBarLightIcon: false,
        statusBarContentColor: '#FF000000',
        navigationBarContentColor: '#FF000000'
      });
      
      console.info('✅ [FullScreenUtil] 沉浸式全屏设置成功');
      return true;
    } catch (e) {
      console.error('❌ [FullScreenUtil] 设置沉浸式全屏失败:', JSON.stringify(e));
      return false;
    }
  }

  /**
   * 退出全屏模式
   * @param context - 页面上下文
   * @returns Promise<boolean> - 是否退出成功
   */
  static async exitFullScreen(context: any): Promise<boolean> {
    try {
      console.info('🖥️ [FullScreenUtil] 退出全屏模式...');
      
      const windowStage = window.getLastWindow(context);
      const mainWindow = await windowStage;
      
      // 恢复系统栏显示
      await mainWindow.setWindowSystemBarEnable(['status', 'navigation']);
      
      // 取消全屏布局
      await mainWindow.setWindowLayoutFullScreen(false);
      
      console.info('✅ [FullScreenUtil] 已退出全屏模式');
      return true;
    } catch (e) {
      console.error('❌ [FullScreenUtil] 退出全屏失败:', JSON.stringify(e));
      return false;
    }
  }

  /**
   * 设置横屏模式
   * @param context - 页面上下文
   * @returns Promise<boolean> - 是否设置成功
   */
  static async setLandscape(context: any): Promise<boolean> {
    try {
      console.info('🖥️ [FullScreenUtil] 设置横屏模式...');
      
      const windowStage = window.getLastWindow(context);
      const mainWindow = await windowStage;
      
      // 设置横屏
      await mainWindow.setPreferredOrientation(window.Orientation.LANDSCAPE);
      
      console.info('✅ [FullScreenUtil] 横屏模式设置成功');
      return true;
    } catch (e) {
      console.error('❌ [FullScreenUtil] 设置横屏失败:', JSON.stringify(e));
      return false;
    }
  }

  /**
   * 设置竖屏模式
   * @param context - 页面上下文
   * @returns Promise<boolean> - 是否设置成功
   */
  static async setPortrait(context: any): Promise<boolean> {
    try {
      console.info('🖥️ [FullScreenUtil] 设置竖屏模式...');
      
      const windowStage = window.getLastWindow(context);
      const mainWindow = await windowStage;
      
      // 设置竖屏
      await mainWindow.setPreferredOrientation(window.Orientation.PORTRAIT);
      
      console.info('✅ [FullScreenUtil] 竖屏模式设置成功');
      return true;
    } catch (e) {
      console.error('❌ [FullScreenUtil] 设置竖屏失败:', JSON.stringify(e));
      return false;
    }
  }

  /**
   * 获取屏幕尺寸
   * @param context - 页面上下文
   * @returns Promise<{width: number, height: number} | null>
   */
  static async getScreenSize(context: any): Promise<{ width: number, height: number } | null> {
    try {
      const windowStage = window.getLastWindow(context);
      const mainWindow = await windowStage;
      
      const properties = await mainWindow.getWindowProperties();
      const width = properties.windowRect.width;
      const height = properties.windowRect.height;
      
      console.info(`📐 [FullScreenUtil] 屏幕尺寸: ${width}x${height}`);
      return { width, height };
    } catch (e) {
      console.error('❌ [FullScreenUtil] 获取屏幕尺寸失败:', JSON.stringify(e));
      return null;
    }
  }

  /**
   * 保持屏幕常亮
   * @param context - 页面上下文
   * @param keepScreenOn - 是否保持常亮
   * @returns Promise<boolean> - 是否设置成功
   */
  static async setKeepScreenOn(context: any, keepScreenOn: boolean): Promise<boolean> {
    try {
      console.info(`🖥️ [FullScreenUtil] ${keepScreenOn ? '开启' : '关闭'}屏幕常亮...`);
      
      const windowStage = window.getLastWindow(context);
      const mainWindow = await windowStage;
      
      await mainWindow.setWindowKeepScreenOn(keepScreenOn);
      
      console.info(`✅ [FullScreenUtil] 屏幕常亮${keepScreenOn ? '已开启' : '已关闭'}`);
      return true;
    } catch (e) {
      console.error('❌ [FullScreenUtil] 设置屏幕常亮失败:', JSON.stringify(e));
      return false;
    }
  }
}

/**
 * 使用示例：
 * 
 * // 在页面组件中使用
 * import { FullScreenUtil } from '../utils/FullScreenUtil';
 * 
 * @Entry
 * @Component
 * struct YourPage {
 *   onPageShow() {
 *     // 设置全屏
 *     FullScreenUtil.setFullScreen(getContext(this));
 *   }
 * }
 */
