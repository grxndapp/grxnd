export function getDeviceType(): "mobile" | "desktop" {
   if (typeof window === "undefined") return "desktop";
   const isMobile = /Android|iPhone|iPad|iPod|Windows Phone/i.test(navigator.userAgent);
   return isMobile ? "mobile" : "desktop";
}