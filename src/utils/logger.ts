/**
 * Logger Utility
 * Conditional logging based on environment
 */

const IS_DEV = __DEV__;

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

class Logger {
  private enabled: boolean = IS_DEV;

  /**
   * Enable or disable logging
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Debug log (only in development)
   */
  debug(message: string, ...args: any[]): void {
    if (this.enabled) {
      console.log(`[${LogLevel.DEBUG}]`, message, ...args);
    }
  }

  /**
   * Info log
   */
  info(message: string, ...args: any[]): void {
    if (this.enabled) {
      console.log(`[${LogLevel.INFO}]`, message, ...args);
    }
  }

  /**
   * Warning log
   */
  warn(message: string, ...args: any[]): void {
    if (this.enabled) {
      console.warn(`[${LogLevel.WARN}]`, message, ...args);
    }
  }

  /**
   * Error log (always logged, even in production)
   */
  error(message: string, error?: Error | any, ...args: any[]): void {
    console.error(`[${LogLevel.ERROR}]`, message, error, ...args);
  }

  /**
   * Log WebRTC events
   */
  webrtc(event: string, data?: any): void {
    if (this.enabled) {
      console.log(`[WEBRTC] ${event}`, data || '');
    }
  }

  /**
   * Log Redux actions
   */
  redux(action: string, payload?: any): void {
    if (this.enabled) {
      console.log(`[REDUX] ${action}`, payload || '');
    }
  }

  /**
   * Log navigation events
   */
  navigation(screen: string, params?: any): void {
    if (this.enabled) {
      console.log(`[NAV] → ${screen}`, params || '');
    }
  }

  /**
   * Log Firebase events
   */
  firebase(event: string, data?: any): void {
    if (this.enabled) {
      console.log(`[FIREBASE] ${event}`, data || '');
    }
  }

  /**
   * Log performance metrics
   */
  performance(metric: string, value: number, unit: string = 'ms'): void {
    if (this.enabled) {
      console.log(`[PERF] ${metric}: ${value}${unit}`);
    }
  }

  /**
   * Group logs
   */
  group(label: string): void {
    if (this.enabled) {
      console.group(label);
    }
  }

  /**
   * End group
   */
  groupEnd(): void {
    if (this.enabled) {
      console.groupEnd();
    }
  }

  /**
   * Log table (useful for arrays/objects)
   */
  table(data: any): void {
    if (this.enabled) {
      console.table(data);
    }
  }
}

// Singleton instance
export const logger = new Logger();

// Export default
export default logger;
