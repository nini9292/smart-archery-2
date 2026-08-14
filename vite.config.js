import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" 로 설정해두면 저장소 이름이 무엇이든,
// GitHub Pages의 하위 경로(https://아이디.github.io/저장소명/)에서도
// 별도 수정 없이 그대로 잘 동작합니다.
export default defineConfig({
  plugins: [react()],
  base: "./",
});
