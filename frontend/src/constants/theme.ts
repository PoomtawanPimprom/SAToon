import type { CSSProperties } from "react";
import type { ThemeConfig } from "antd";

/** Theme of the pages shown after logging in. */
export const mainTheme: ThemeConfig = {
  components: {
    Layout: {
      colorBgHeader: "#0C134F",
    },
  },
  token: {
    colorText: "#FFFFFF",
    colorPrimary: "#5C469C",
  },
};

/** Theme of the login and register pages. */
export const authTheme: ThemeConfig = {
  token: {
    colorText: "#000000",
    colorPrimary: "#525252",
  },
};

export const navigationHeaderStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  flexDirection: "row",
  userSelect: "none",
  height: "84px",
  alignItems: "center",
  borderBottom: "1px solid",
  borderBottomColor: "#0C134F",
};
