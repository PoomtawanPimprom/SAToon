import { Navigate, Outlet, useLocation } from "react-router";
import { loginPath } from "../../utils/paths";
import { isLoggedIn } from "../../utils/session";

/** Route around the pages that need a login; asks visitors to log in first. */
function MembersOnly() {
  const { pathname, search } = useLocation();

  return isLoggedIn() ? (
    <Outlet />
  ) : (
    <Navigate to={loginPath(pathname + search)} replace />
  );
}

export default MembersOnly;
