import pino from 'pino';

const nodeEnv = process.env.NODE_ENV || 'development';

/**
 * Development: human-readable, coloured output via pino-pretty.
 * Production / test: plain JSON lines. pino-pretty runs in a worker thread, which keeps
 * Jest from exiting and is unnecessary overhead on serverless platforms like Vercel.
 */
const logger = pino({
  level: process.env.LOG_LEVEL || (nodeEnv === 'test' ? 'silent' : 'info'),
  ...(nodeEnv === 'development'
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
            singleLine: false,
          },
        },
      }
    : {}),
});

export default logger;
