import { Layout } from "antd";
import Topmenu from "./topmenu";

/** Page-level header that holds the top menu. */
function PageHeader() {
  return (
    <Layout.Header
      style={{
        display: "flex",
        justifyContent: "center",
        padding: "0px 0px",
        color: "white",
        height: "84px",
        backgroundColor: "white",
      }}
    >
      <Topmenu />
    </Layout.Header>
  );
}

export default PageHeader;
