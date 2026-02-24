export enum LogLevel {
  ERROR = "ERROR",
  WARN = "WARN",
  INFO = "INFO",
  DEBUG = "DEBUG",
}

export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
  error?: Error;
  userId?: string;
  requestId?: string;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === "development";
  private isTest = process.env.NODE_ENV === "test";

  private formatLog(entry: LogEntry): string {
    const { level, message, timestamp, context, error, userId, requestId } =
      entry;

    let logMessage = `[${timestamp}] ${level}`;

    if (userId) logMessage += ` [User: ${userId}]`;
    if (requestId) logMessage += ` [Req: ${requestId}]`;

    logMessage += `: ${message}`;

    if (context && Object.keys(context).length > 0) {
      logMessage += ` | Context: ${JSON.stringify(context)}`;
    }

    if (error) {
      logMessage += ` | Error: ${error.message}`;
      if (error.stack && this.isDevelopment) {
        logMessage += `\nStack: ${error.stack}`;
      }
    }

    return logMessage;
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>,
    error?: Error,
  ): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
    };
  }

  private log(entry: LogEntry): void {
    const formattedLog = this.formatLog(entry);

    switch (entry.level) {
      case LogLevel.ERROR:
        console.error(formattedLog);
        break;
      case LogLevel.WARN:
        console.warn(formattedLog);
        break;
      case LogLevel.INFO:
        console.info(formattedLog);
        break;
      case LogLevel.DEBUG:
        if (this.isDevelopment) {
          console.debug(formattedLog);
        }
        break;
    }
  }

  error(
    message: string,
    context?: Record<string, unknown>,
    error?: Error,
  ): void {
    const entry = this.createLogEntry(LogLevel.ERROR, message, context, error);
    this.log(entry);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    const entry = this.createLogEntry(LogLevel.WARN, message, context);
    this.log(entry);
  }

  info(message: string, context?: Record<string, unknown>): void {
    const entry = this.createLogEntry(LogLevel.INFO, message, context);
    this.log(entry);
  }

  debug(message: string, context?: Record<string, unknown>): void {
    const entry = this.createLogEntry(LogLevel.DEBUG, message, context);
    this.log(entry);
  }

  // Method to create child logger with context
  child(context: Record<string, unknown>): Logger {
    const childLogger = new Logger();
    childLogger.isDevelopment = this.isDevelopment;
    childLogger.isTest = this.isTest;

    // Override log method to include context
    childLogger.log = (entry: LogEntry) => {
      const entryWithContext = {
        ...entry,
        context: { ...context, ...entry.context },
      };
      return Logger.prototype.log.call(childLogger, entryWithContext);
    };

    return childLogger;
  }
}

// Export singleton instance
export const logger = new Logger();

// Export type for dependency injection
export type ILogger = Logger;
