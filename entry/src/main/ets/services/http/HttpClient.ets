import http from '@ohos.net.http';

/**
 * HTTP 客户端封装
 * 用于处理所有的网络请求
 */
export class HttpClient {
  // 后端服务器地址 - 请根据实际情况修改
  private static baseUrl: string = 'http://192.168.131.13:5000'; // 修改为您的后端IP地址

  /**
   * 设置基础URL（用于动态配置）
   */
  static setBaseUrl(url: string) {
    this.baseUrl = url;
  }

  /**
   * 发送 POST 请求
   */
  static async post(url: string, data: object): Promise<any> {
    return new Promise((resolve, reject) => {
      let httpRequest = http.createHttp();
      
      const fullUrl = `${this.baseUrl}${url}`;
      const requestData = JSON.stringify(data);
      
      // 打印详细的请求信息
      console.info('=== HTTP POST 请求 ===');
      console.info('URL:', fullUrl);
      console.info('请求数据:', requestData);
      
      httpRequest.request(
        fullUrl,
        {
          method: http.RequestMethod.POST,
          header: {
            'Content-Type': 'application/json',
            'Accept': '*/*'
          },
          extraData: requestData,
          expectDataType: http.HttpDataType.STRING,
          connectTimeout: 60000,
          readTimeout: 60000,
          usingProtocol: http.HttpProtocol.HTTP1_1
        }
      ).then((response) => {
        console.info('响应状态码:', response.responseCode);
        console.info('响应数据:', response.result);
        
        if (response.responseCode === 200 || response.responseCode === 201) {
          try {
            const result = JSON.parse(response.result as string);
            resolve(result);
          } catch (error) {
            console.error('响应解析失败:', error);
            reject(new Error('响应数据解析失败'));
          }
        } else if (response.responseCode === 400 || response.responseCode === 401) {
          // 处理业务错误（400客户端错误，401未授权）
          try {
            const result = JSON.parse(response.result as string);
            resolve(result); // 仍然返回结果，由调用方处理
          } catch (error) {
            reject(new Error(`请求失败: ${response.responseCode}`));
          }
        } else {
          reject(new Error(`请求失败: ${response.responseCode}`));
        }
        httpRequest.destroy();
      }).catch((err) => {
        console.error('=== HTTP请求失败 ===');
        console.error('错误详情:', JSON.stringify(err));
        console.error('错误代码:', err.code);
        console.error('错误消息:', err.message);
        reject(new Error(`网络请求失败: ${err.message || err.code || '未知错误'}`));
        httpRequest.destroy();
      });
    });
  }

  /**
   * 发送 GET 请求
   */
  static async get(url: string, params?: object): Promise<any> {
    return new Promise((resolve, reject) => {
      let httpRequest = http.createHttp();
      
      let fullUrl = `${this.baseUrl}${url}`;
      if (params) {
        const queryString = Object.entries(params)
          .map(([key, value]) => `${key}=${encodeURIComponent(value as string)}`)
          .join('&');
        fullUrl += `?${queryString}`;
      }
      
      httpRequest.request(
        fullUrl,
        {
          method: http.RequestMethod.GET,
          header: {
            'Content-Type': 'application/json',
            'Accept': '*/*'
          },
          expectDataType: http.HttpDataType.STRING,
          connectTimeout: 60000,
          readTimeout: 60000,
          usingProtocol: http.HttpProtocol.HTTP1_1
        }
      ).then((response) => {
        if (response.responseCode === 200) {
          try {
            const result = JSON.parse(response.result as string);
            resolve(result);
          } catch (error) {
            reject(new Error('响应数据解析失败'));
          }
        } else {
          reject(new Error(`请求失败: ${response.responseCode}`));
        }
        httpRequest.destroy();
      }).catch((err) => {
        console.error('HTTP请求异常:', JSON.stringify(err));
        reject(new Error('网络请求失败，请检查网络连接'));
        httpRequest.destroy();
      });
    });
  }
}

