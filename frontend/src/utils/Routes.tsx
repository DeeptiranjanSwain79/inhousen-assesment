import type { JSX } from "react";
import HomePage from "../pages/common/Home.page";
import RegisterPage from "../pages/auth/Register.page";
import LoginPage from "../pages/auth/Login.page";
import ProfilePage from "../pages/common/Profile.page";
import InvoicesPage from "../pages/common/Invoices.page";
import InvoiceDetailsPage from "../pages/common/InvoiceDetails.page";

export interface RouteType {
  path: string;
  element: JSX.Element;
}

// Common Routes
export const commonRoutes = [
  { path: "/", element: <HomePage /> },
  { path: "/profile", element: <ProfilePage /> },
  { path: "/invoices", element: <InvoicesPage /> },
  { path: "/invoices/:invoiceId", element: <InvoiceDetailsPage /> },
];

// Auth Routes
export const authRoutes = [
  { path: "/register", element: <RegisterPage /> },
  { path: "/login", element: <LoginPage /> },
];
