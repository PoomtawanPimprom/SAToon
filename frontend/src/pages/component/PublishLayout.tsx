import { ReactNode } from "react";
import { ConfigProvider, Layout, Steps } from "antd";
import Topmenu from "./topmenu";
import { navigationHeaderStyle } from "../../constants/theme";

const { Header, Content } = Layout;

const fullHeightStyle = { padding: "0px 0px 0px 0px", height: "100%" };

interface PublishLayoutProps {
  /** Index of the active step: 0 is "Series", 1 is "Episode". */
  step: 0 | 1;
  uploadTheme: { actionsColor: string; controlHeightLG: number };
  children: ReactNode;
}

/** Frame shared by the "create series" and "create episode" pages. */
function PublishLayout({ step, uploadTheme, children }: PublishLayoutProps) {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "5C469C",
        },
        components: {
          Upload: {
            colorBorder: "white",
            colorPrimary: "black",
            ...uploadTheme,
          },
          Form: {
            labelColor: "white",
            labelFontSize: 24,
          },
        },
      }}
    >
      <Layout>
        <Header style={{ ...navigationHeaderStyle, padding: "0px" }}>
          <Topmenu />
        </Header>
        <Content style={fullHeightStyle}>
          <Layout style={fullHeightStyle}>
            <Header style={{ backgroundColor: "transparent" }}>
              <Steps
                type="navigation"
                current={step}
                className="site-navigation-steps"
                items={[{ title: "Series" }, { title: "Episode" }]}
              />
            </Header>
            <Layout className="background">{children}</Layout>
          </Layout>
        </Content>
      </Layout>
    </ConfigProvider>
  );
}

export default PublishLayout;
