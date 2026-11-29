import type { Config } from "tailwindcss";

/**
 * 严格配色：仅 #FFCCCC（sakura）/ #000000（ink）/ #FFFFFF（paper）
 * 及其透明度灰阶。直接替换默认调色板，从根源上杜绝其他色相。
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      sakura: "#FFCCCC",
      ink: "#000000",
      paper: "#FFFFFF"
    },
    extend: {
      fontFamily: {
        display: ['"Songti SC"', '"Noto Serif SC"', "Georgia", "serif"]
      }
    }
  },
  plugins: []
};
export default config;
