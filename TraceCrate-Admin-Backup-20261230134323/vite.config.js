import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig(({mode})=>({base:loadEnv(mode,process.cwd(),"VITE_").VITE_BASE_PATH||"/", plugins: [react(), tailwind()], server: { port: 5173, strictPort: true } }));
