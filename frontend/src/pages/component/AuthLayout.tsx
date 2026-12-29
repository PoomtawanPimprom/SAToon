import { ReactNode, useState } from "react";
import "./styles/auth.css";
import Eyes from "./Eyes";

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
}

const isPassword = (element: EventTarget) =>
  element instanceof HTMLInputElement && element.name === "password";

/** Frame of the login and register pages. The eyes shut for passwords. */
function AuthLayout({ title, children }: AuthLayoutProps) {
  const [isTypingPassword, setIsTypingPassword] = useState(false);

  return (
    <main className="auth">
      <Eyes className="auth-eyes" closed={isTypingPassword} />
      <section
        className="auth-panel"
        onFocus={(event) => setIsTypingPassword(isPassword(event.target))}
        onBlur={() => setIsTypingPassword(false)}
      >
        <img
          className="auth-logo"
          src={require("./pictures/logo.png")}
          alt="SAToon"
        />
        <h1>{title}</h1>
        {children}
      </section>
    </main>
  );
}

export default AuthLayout;
