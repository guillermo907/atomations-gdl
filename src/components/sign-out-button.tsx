"use client";

import { signOut } from "next-auth/react";
import styles from "./sign-out-button.module.scss";

export function SignOutButton() {
  return (
    <button className={styles.button} type="button" onClick={() => signOut({ callbackUrl: "/login" })}>
      Cerrar sesión
    </button>
  );
}
