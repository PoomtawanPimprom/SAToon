import { ReactNode } from "react";
import Topmenu from "./topmenu";

interface PageShellProps {
  /** Shown in white on the magenta oval, below the menu. */
  hero: ReactNode;
  className?: string;
  children?: ReactNode;
}

/** Frame of every page but the login and registration. */
function PageShell({ hero, className = "", children }: PageShellProps) {
  return (
    <div className={`page ${className}`}>
      <div className="page-top">
        <div className="page-oval" />
        <Topmenu />
        <div className="page-hero">{hero}</div>
      </div>
      <main className="page-main">{children}</main>
    </div>
  );
}

export default PageShell;
