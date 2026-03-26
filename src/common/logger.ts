// /**
//  * Logger configuration for chat-service
//  * Basic console logging setup
//  */

// interface LogData {
//   [key: string]: any;
// }

// class Logger {
//   info(message: string, data?: LogData) {
//     console.log(
//       `[INFO] ${new Date().toISOString()} - ${message}`,
//       data ? JSON.stringify(data) : "",
//     );
//   }

//   error(message: string, data?: LogData) {
//     console.error(
//       `[ERROR] ${new Date().toISOString()} - ${message}`,
//       data ? JSON.stringify(data) : "",
//     );
//   }

//   warn(message: string, data?: LogData) {
//     console.warn(
//       `[WARN] ${new Date().toISOString()} - ${message}`,
//       data ? JSON.stringify(data) : "",
//     );
//   }

//   debug(message: string, data?: LogData) {
//     console.debug(
//       `[DEBUG] ${new Date().toISOString()} - ${message}`,
//       data ? JSON.stringify(data) : "",
//     );
//   }
// }

// export default new Logger();
