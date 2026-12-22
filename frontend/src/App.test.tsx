import { render, screen } from "@testing-library/react";
import App from "./App";

test("shows the login page on the root path", () => {
  render(<App />);
  expect(screen.getByPlaceholderText("USER NAME")).toBeInTheDocument();
  expect(screen.getByPlaceholderText("PASSWORD")).toBeInTheDocument();
});
