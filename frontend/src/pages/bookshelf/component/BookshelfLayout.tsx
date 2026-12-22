import { ReactNode } from "react";
import { Layout } from "antd";
import "../style/bookshelf.css";
import PageHeader from "../../component/PageHeader";
import Menubookshelf from "./menubookshelf";

const { Header, Content } = Layout;

interface BookshelfLayoutProps {
  title: string;
  children: ReactNode;
}

/** Frame shared by the followed, history and bought pages. */
function BookshelfLayout({ title, children }: BookshelfLayoutProps) {
  return (
    <Layout>
      <PageHeader />
      <Content
        style={{ padding: "10px 10px 10px 10px", height: "100vh" }}
        className="MainBackgroundColor"
      >
        <Layout className="MainBackgroundColor">
          <Header
            style={{
              display: "flex",
              justifyContent: "center",
              borderRadius: "18px 18px 0px 0px",
              padding: "0px 50px 0px 50px",
              backgroundColor: "#0C134F",
              color: "white",
              zIndex: "999",
            }}
          >
            <Menubookshelf />
          </Header>
          <Content
            style={{
              display: "flex",
              flexDirection: "column",
              height: "100%",
              padding: "10px 20px 10px 10px",
              background: "#181818",
              borderRadius: "0px 0px 18px 18px",
            }}
            className="Content-Content.Part"
          >
            <div className="header">{title}</div>
            {children}
          </Content>
        </Layout>
      </Content>
    </Layout>
  );
}

export default BookshelfLayout;
