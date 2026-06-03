import { createBrowserRouter } from "react-router";
import { Root } from "./pages/Root";
import { Home } from "./pages/Home";
import { BlogList } from "./pages/BlogList";
import { BlogDetail } from "./pages/BlogDetail";
import { About } from "./pages/About";
import { Contact } from "./pages/Contact";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ForgotPassword } from "./pages/ForgotPassword";
import { Profile } from "./pages/Profile";
import { Admin } from "./pages/Admin";
import { Projects } from "./pages/Projects";
import { NotFound } from "./pages/NotFound";
import { Admin2FASetup } from "./pages/Admin2FASetup";
import { Admin2FAVerify } from "./pages/Admin2FAVerify";
import { TermsOfService } from "./pages/TermsOfService";
import { Privacy } from "./pages/Privacy";
import { AdminRoute, AdminSetupRoute, UserRoute } from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Root />,
    children: [
      { index: true, element: <Home /> },
      { path: "blog", element: <BlogList /> },
      { path: "blog/:id", element: <BlogDetail /> },
      { path: "about", element: <About /> },
      { path: "contact", element: <Contact /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { 
        path: "profile", 
        element: (
          <UserRoute>
            <Profile />
          </UserRoute>
        )
      },
      { 
        path: "admin", 
        element: (
          <AdminRoute>
            <Admin />
          </AdminRoute>
        )
      },
      {
        path: "admin-2fa-setup",
        element: (
          <AdminSetupRoute>
            <Admin2FASetup />
          </AdminSetupRoute>
        )
      },
      {
        path: "admin-2fa-verify",
        element: (
          <AdminSetupRoute>
            <Admin2FAVerify />
          </AdminSetupRoute>
        )
      },
      { path: "projects", element: <Projects /> },
      { path: "terms", element: <TermsOfService /> },
      { path: "privacy", element: <Privacy /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
