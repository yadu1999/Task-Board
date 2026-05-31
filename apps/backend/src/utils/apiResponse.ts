import { Response } from 'express';

interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  message: string;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200
): Response {
  const response: ApiResponse<T> = { success: true, data, message };
  return res.status(statusCode).json(response);
}

export function sendError(res: Response, message: string, statusCode = 500): Response {
  const response: ApiResponse<null> = { success: false, data: null, message };
  return res.status(statusCode).json(response);
}
