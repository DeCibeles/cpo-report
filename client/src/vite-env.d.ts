/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 生产环境后端 API 地址 */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
