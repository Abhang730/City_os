import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: "#06b6d4",
          purple: "#a855f7",
          green: "#10b981",
        },
        space: {
          dark: "#020617",
          light: "#0f172a"
        }
      }
    }
  },
  plugins: [],
}
export default config
