import { Params } from "nestjs-pino";

const isProduction = process.env.NODE_ENV === "production";

export function getLoggerParams(): Params {
  return {
    pinoHttp: {
      level: process.env.LOG_LEVEL ?? (isProduction ? "info" : "debug"),
      transport: isProduction
        ? undefined
        : {
            target: "pino-pretty",
            options: {
              singleLine: true,
              colorize: true,
              translateTime: "SYS:standard",
            },
          },
      redact: {
        paths: [
          "req.headers.authorization",
          "req.headers.cookie",
          "req.body.password",
          "req.body.refreshToken",
          "req.body.accessToken",
        ],
        censor: "[Redacted]",
      },
      customSuccessMessage: (req, res) =>
        `${req.method} ${req.url} ${res.statusCode}`,
      customErrorMessage: (req, res, err) =>
        `${req.method} ${req.url} ${res.statusCode} ${err.message}`,
    },
  };
}
