// Đọc file .env nếu có (Node >= 20.12 hỗ trợ sẵn, không cần thư viện dotenv)
try {
  process.loadEnvFile?.();
} catch {
  /* không có file .env – dùng biến môi trường hệ thống */
}

const env = (k: string) => (process.env[k] ?? '').trim();

export const config = {
  port: Number(env('PORT') || 8787),
  corsOrigins: (env('CORS_ORIGIN') || '*').split(',').map((s) => s.trim()),
  cacheTtlMs: Number(env('CACHE_TTL_SECONDS') || 21600) * 1000,
  keys: {
    googlePlaces: env('GOOGLE_PLACES_API_KEY'),
    youtube: env('YOUTUBE_API_KEY'),
    brave: env('BRAVE_SEARCH_API_KEY'),
  },
  /** Thời gian chờ tối đa cho mỗi nguồn (ms) – nguồn chậm sẽ bị bỏ qua */
  providerTimeoutMs: 8000,
};
