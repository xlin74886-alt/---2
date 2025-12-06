/**
 * 图片选择工具类 - 用于叶片检测页面
 * 支持从 dayu800 文件夹选择图片或使用系统图片选择器
 */

import fs from '@ohos.file.fs';
import picker from '@ohos.file.picker';

export class ImagePickerUtil {
  
  /**
   * 从 dayu800 文件夹获取所有图片文件
   * @param folderPath dayu800 文件夹路径，默认为应用内部存储路径
   * @returns 图片文件列表
   */
  static async getImagesFromDayu800(folderPath?: string): Promise<string[]> {
    try {
      // 默认路径：应用内部存储/dayu800
      const basePath = folderPath || '/data/storage/el2/base/haps/entry/files/dayu800/';
      
      console.info('🔍 检查 dayu800 文件夹:', basePath);
      console.info('📍 实际文件系统路径:', basePath);
      
      // 检查文件夹是否存在
      if (!fs.accessSync(basePath)) {
        console.warn('⚠️ dayu800 文件夹不存在，尝试创建...');
        try {
          fs.mkdirSync(basePath);
          console.info('✅ dayu800 文件夹创建成功');
          console.info('📍 请推送文件到:', basePath);
          console.info('📝 命令示例: hdc file send test.jpg ' + basePath + 'test.jpg');
        } catch (mkdirErr) {
          console.error('❌ 创建 dayu800 文件夹失败:', JSON.stringify(mkdirErr));
        }
        return [];
      }
      
      console.info('✅ dayu800 文件夹存在');
      
      // 列出文件夹中的所有文件
      let files: string[] = [];
      try {
        files = fs.listFileSync(basePath);
        console.info(`📂 文件夹中共有 ${files.length} 个文件:`, JSON.stringify(files));
        
        // 打印每个文件的详细信息
        files.forEach(file => {
          const fullPath = basePath + file;
          try {
            const stat = fs.statSync(fullPath);
            console.info(`  - ${file}: ${(stat.size / 1024).toFixed(2)} KB`);
          } catch (statErr) {
            console.warn(`  - ${file}: 无法获取文件信息`);
          }
        });
      } catch (listErr) {
        console.error('❌ listFileSync 失败:', JSON.stringify(listErr));
        // 如果失败，返回空数组
        return [];
      }
      
      // 过滤出图片文件（支持 jpg, jpeg, png）
      const imageFiles = files.filter((file: string) => {
        const lowerName = file.toLowerCase();
        return lowerName.endsWith('.jpg') || 
               lowerName.endsWith('.jpeg') || 
               lowerName.endsWith('.png');
      });
      
      console.info(`🖼️ 找到 ${imageFiles.length} 张图片:`, imageFiles);
      
      // 返回完整路径
      const fullPaths = imageFiles.map(file => basePath + file);
      console.info('📍 完整路径列表:', fullPaths);
      
      return fullPaths;
      
    } catch (err) {
      console.error('❌ 获取 dayu800 图片列表失败:', JSON.stringify(err));
      return [];
    }
  }
  
  /**
   * 读取图片文件并转换为 Base64 字符串
   * @param filePath 图片文件的完整路径
   * @returns Base64 编码的图片数据（带 data:image 前缀）
   */
  static async readImageAsBase64(filePath: string): Promise<string> {
    try {
      // 打开文件
      const file = fs.openSync(filePath, fs.OpenMode.READ_ONLY);
      
      // 获取文件大小
      const stat = fs.statSync(filePath);
      
      // 读取文件内容到 ArrayBuffer
      const buffer = new ArrayBuffer(stat.size);
      fs.readSync(file.fd, buffer);
      
      // 关闭文件
      fs.closeSync(file);
      
      // 转换为 Uint8Array
      const uint8Array = new Uint8Array(buffer);
      
      // 转换为 base64
      let binary = '';
      const len = uint8Array.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      const base64 = this.base64Encode(binary);
      
      // 判断文件类型
      const ext = filePath.toLowerCase();
      let mimeType = 'image/jpeg';
      if (ext.endsWith('.png')) {
        mimeType = 'image/png';
      }
      
      // 返回带前缀的 base64 字符串
      return `data:${mimeType};base64,${base64}`;
      
    } catch (err) {
      console.error('读取图片文件失败:', JSON.stringify(err));
      throw new Error('读取图片失败: ' + filePath);
    }
  }
  
  /**
   * 使用系统图片选择器选择图片
   * @returns 选中的图片 URI，如果取消则返回 null
   */
  static async pickImageFromGallery(): Promise<string | null> {
    try {
      console.info('📸 打开系统相册选择器...');
      
      const photoSelectOptions = new picker.PhotoSelectOptions();
      photoSelectOptions.MIMEType = picker.PhotoViewMIMETypes.IMAGE_TYPE;
      photoSelectOptions.maxSelectNumber = 1;
      
      const photoViewPicker = new picker.PhotoViewPicker();
      const result = await photoViewPicker.select(photoSelectOptions);
      
      console.info('📋 相册选择结果:', JSON.stringify(result));
      
      if (result.photoUris && result.photoUris.length > 0) {
        const uri = result.photoUris[0];
        console.info('✅ 选中图片 URI:', uri);
        return uri;
      }
      
      console.info('⚠️ 未选择图片');
      return null;
    } catch (err) {
      // 检查是否是用户取消操作（错误代码 13900042）
      const error = err as { code?: number; message?: string };
      if (error.code === 13900042) {
        // 用户取消选择
        console.info('ℹ️ 用户取消了图片选择');
        return null;
      }
      console.error('❌ 选择图片失败:', JSON.stringify(err));
      throw err;
    }
  }
  
  /**
   * 从 URI 读取图片并转换为 Base64
   * @param uri 图片 URI（从系统选择器获得）
   * @returns Base64 编码的图片数据
   */
  static async readImageFromUri(uri: string): Promise<string> {
    try {
      console.info('📖 准备读取图片 URI:', uri);
      
      // 直接使用 URI 打开文件（不移除 file:// 前缀）
      console.info('📂 直接使用 URI 打开文件:', uri);
      
      let file;
      let usedPath = uri;
      try {
        // 尝试1: 直接用 URI 打开
        file = fs.openSync(uri, fs.OpenMode.READ_ONLY);
        console.info('✅ 方法1成功: 直接用URI打开, fd:', file.fd);
      } catch (err1) {
        console.warn('⚠️ 方法1失败，尝试方法2...', JSON.stringify(err1));
        
        // 尝试2: 移除 file:// 后添加 /
        let filePath = uri;
        if (uri.startsWith('file://')) {
          filePath = uri.substring(7);
          if (!filePath.startsWith('/')) {
            filePath = '/' + filePath;
          }
        }
        console.info('📂 方法2: 尝试路径:', filePath);
        file = fs.openSync(filePath, fs.OpenMode.READ_ONLY);
        usedPath = filePath;
        console.info('✅ 方法2成功, fd:', file.fd);
      }
      
      // 读取文件内容 - 分配足够大的buffer
      console.info('📊 开始读取文件内容...');
      
      // 分配10MB的buffer（足够大）
      const maxSize = 10 * 1024 * 1024;
      const buffer = new ArrayBuffer(maxSize);
      const bytesRead = fs.readSync(file.fd, buffer);
      fs.closeSync(file);
      
      console.info('✅ 实际读取字节数:', bytesRead, '(', (bytesRead / 1024).toFixed(2), 'KB)');
      
      // 只使用实际读取的字节
      const actualBuffer = buffer.slice(0, bytesRead);
      const uint8Array = new Uint8Array(actualBuffer);
      
      console.info('✅ 文件读取成功，开始Base64编码...');
      
      let binary = '';
      for (let i = 0; i < uint8Array.byteLength; i++) {
        binary += String.fromCharCode(uint8Array[i]);
      }
      
      const base64 = this.base64Encode(binary);
      console.info('✅ Base64编码完成，长度:', base64.length);
      
      return `data:image/jpeg;base64,${base64}`;
      
    } catch (err) {
      console.error('❌ 所有方法都失败了:', JSON.stringify(err));
      console.error('❌ URI:', uri);
      throw new Error('读取图片失败: ' + JSON.stringify(err));
    }
  }
  
  /**
   * 获取文件名（从完整路径中提取）
   * @param filePath 文件完整路径或 URI
   * @returns 文件名
   */
  static getFileName(filePath: string): string {
    const parts = filePath.split('/');
    return parts[parts.length - 1] || 'unknown.jpg';
  }
  
  /**
   * Base64 编码函数（自实现，因为鸿蒙可能没有内置 btoa）
   */
  private static base64Encode(input: string): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let output = '';
    let i = 0;
    
    while (i < input.length) {
      const a = input.charCodeAt(i++);
      const b = i < input.length ? input.charCodeAt(i++) : 0;
      const c = i < input.length ? input.charCodeAt(i++) : 0;
      
      const bitmap = (a << 16) | (b << 8) | c;
      
      output += chars.charAt((bitmap >> 18) & 63);
      output += chars.charAt((bitmap >> 12) & 63);
      output += i - 1 < input.length ? chars.charAt((bitmap >> 6) & 63) : '=';
      output += i < input.length ? chars.charAt(bitmap & 63) : '=';
    }
    
    return output;
  }
  
  /**
   * 复制图片到 dayu800 文件夹
   * @param sourceUri 源文件 URI
   * @param fileName 目标文件名
   */
  static async copyImageToDayu800(sourceUri: string, fileName: string): Promise<void> {
    try {
      const targetPath = '/data/storage/el2/base/haps/entry/files/dayu800/';
      
      console.info('📥 开始复制图片...');
      console.info('  源文件:', sourceUri);
      console.info('  目标路径:', targetPath);
      console.info('  文件名:', fileName);
      
      // 确保 dayu800 文件夹存在
      if (!fs.accessSync(targetPath)) {
        console.info('  文件夹不存在，创建中...');
        fs.mkdirSync(targetPath);
        console.info('  ✅ 文件夹创建成功');
      } else {
        console.info('  ✅ 文件夹已存在');
      }
      
      // 完整的目标文件路径
      const targetFile = targetPath + fileName;
      console.info('  完整目标路径:', targetFile);
      
      // 复制文件 - 通过读取和写入实现
      console.info('  开始复制文件...');
      
      // 打开源文件
      const sourceFile = fs.openSync(sourceUri, fs.OpenMode.READ_ONLY);
      const buffer = new ArrayBuffer(10 * 1024 * 1024);
      const bytesRead = fs.readSync(sourceFile.fd, buffer);
      fs.closeSync(sourceFile);
      console.info('  ✅ 源文件读取成功:', bytesRead, '字节');
      
      // 写入目标文件
      const targetFileHandle = fs.openSync(targetFile, fs.OpenMode.CREATE | fs.OpenMode.TRUNC | fs.OpenMode.WRITE_ONLY);
      const actualBuffer = buffer.slice(0, bytesRead);
      fs.writeSync(targetFileHandle.fd, actualBuffer);
      fs.closeSync(targetFileHandle);
      console.info('  ✅ 文件复制成功');
      
      // 验证文件是否存在
      if (fs.accessSync(targetFile)) {
        const stat = fs.statSync(targetFile);
        console.info(`  ✅ 验证成功 - 文件大小: ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
      } else {
        console.error('  ❌ 验证失败 - 文件不存在');
      }
      
      console.info(`✅ 图片已复制: ${sourceUri} -> ${targetFile}`);
    } catch (err) {
      console.error('❌ 复制图片到 dayu800 失败:', JSON.stringify(err));
      throw err;
    }
  }
  
  /**
   * 检查文件是否为有效的图片文件
   * @param filePath 文件路径
   * @returns 是否为有效图片
   */
  static isValidImageFile(filePath: string): boolean {
    const validExtensions = ['.jpg', '.jpeg', '.png'];
    const lowerPath = filePath.toLowerCase();
    return validExtensions.some(ext => lowerPath.endsWith(ext));
  }
  
  /**
   * 获取文件大小（MB）
   * @param filePath 文件路径
   * @returns 文件大小（MB）
   */
  static getFileSizeMB(filePath: string): number {
    try {
      const stat = fs.statSync(filePath);
      return stat.size / (1024 * 1024);
    } catch (err) {
      console.error('获取文件大小失败:', JSON.stringify(err));
      return 0;
    }
  }
}
