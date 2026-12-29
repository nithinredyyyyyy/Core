import React from "react";
import { Capacitor, SystemBars, SystemBarsStyle } from "@capacitor/core";
import ReactDOM from "react-dom/client";
import App from "./App";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/playfair-display/900.css";
import "./styles.css";
import "./styles/contrast.css";
import "./styles/ios-accessibility.css";

if (Capacitor.isNativePlatform()) {
  const platform = Capacitor.getPlatform();
  document.documentElement.dataset.nativePlatform = platform;
  if (platform === "ios") {
    const appearance = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemBars = () => {
      void SystemBars.setStyle({
        style: appearance.matches
          ? SystemBarsStyle.Dark
          : SystemBarsStyle.Light,
      }).catch(() => undefined);
    };
    updateSystemBars();
    appearance.addEventListener("change", updateSystemBars);
  }
}
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
