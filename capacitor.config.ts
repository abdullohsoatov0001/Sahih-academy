import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "uz.sahih.academy",
  appName: "SAHIH Academy",
  webDir: "out",
  server: {
    // Next.js serverga ulanish (Wi-Fi orqali bir tarmoqda bo'lishi kerak)
    url: "http://10.10.17.157:3001",
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
  },
};

export default config;
