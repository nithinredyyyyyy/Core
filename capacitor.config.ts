import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "com.coreesports.app",
  appName: "CORE ESPORTS",
  webDir: "dist",
  server: { androidScheme: "https" },
  ios: { contentInset: "automatic" },
};
export default config;
