/**
 * 生成唯一ID
 * 使用 crypto.randomUUID() 生成安全随机ID
 */
export function generateId(): string {
  return crypto.randomUUID();
}

/**
 * 生成时间戳
 */
export function generateTimestamp(): Date {
  return new Date();
}
