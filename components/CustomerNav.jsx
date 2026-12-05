"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCustomer } from "./customerSession";

export default function CustomerNav() {
  const customer = useCustomer();
  const path = usePathname();
  return customer ? (
    <Link
      className="login-btn account-btn"
      href="/bookings"
      aria-label="My bookings"
    >
      <i className="ri-calendar-check-line" aria-hidden="true" />
      <span>My bookings</span>
    </Link>
  ) : (
    <Link
      className="login-btn"
      href={`/login?next=${encodeURIComponent(path)}`}
    >
      <i className="ri-user-3-line" aria-hidden="true" />
      Login
    </Link>
  );
}
