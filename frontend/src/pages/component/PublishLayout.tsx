import { ReactNode } from "react";
import { Link } from "react-router";
import "./styles/publishForm.css";
import PageShell from "./PageShell";

interface PublishLayoutProps {
  title: string;
  children: ReactNode;
}

/** Frame shared by the "create series" and "create episode" pages. */
function PublishLayout({ title, children }: PublishLayoutProps) {
  return (
    <PageShell
      hero={
        <>
          <Link to="/Publish" className="publish-back">
            กลับไปผลงานของฉัน
          </Link>
          <h1 className="page-title">{title}</h1>
        </>
      }
    >
      <section className="panel">{children}</section>
    </PageShell>
  );
}

export default PublishLayout;
