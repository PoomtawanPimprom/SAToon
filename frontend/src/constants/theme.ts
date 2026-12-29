import type { ThemeConfig } from "antd";

/** antd in the colours of the logo; the same values are in `index.css`. */
export const siteTheme: ThemeConfig = {
  token: {
    colorPrimary: "#C2268A",
    colorLink: "#A81D76",
    colorError: "#C4201D",
    colorText: "#000000",
    colorTextPlaceholder: "#6B6B6B",
    fontFamily: "Mitr, sans-serif",
    fontSize: 16,
    borderRadius: 16,
    controlHeight: 48,
  },
  components: {
    Form: { labelFontSize: 17, itemMarginBottom: 32 },
    Table: { headerBg: "#E4F9EE" },
  },
};
