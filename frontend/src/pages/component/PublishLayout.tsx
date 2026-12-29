import { ReactNode } from "react";
import { Link } from "react-router";
import "./styles/publishForm.css";
import PageShell from "./PageShell";

interface PublishLayoutProps {
  title: string;
  children: ReactNode;
  /** Shown below the panel. */
  after?: ReactNode;
}

/** Frame shared by the pages that create and edit series and episodes. */
function PublishLayout({ title, children, after }: PublishLayoutProps) {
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
      {after}
    </PageShell>
  );
}

export default PublishLayout;
