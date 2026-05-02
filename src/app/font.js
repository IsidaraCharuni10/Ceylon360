import localFont from "next/font/local";

export const ceylonSans = localFont({
  src: [
    { path: "../../public/fonts/SourceSans3-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/SourceSans3-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/SourceSans3-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--ceylon-font-sans",
  display: "swap",
});

export const ceylonDisplay = localFont({
  src: [
    { path: "../../public/fonts/PlayfairDisplay-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/PlayfairDisplay-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--ceylon-font-display",
  display: "swap",
});
