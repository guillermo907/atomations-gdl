"use client";

import { signIn } from "next-auth/react";
import styles from "./google-sign-in-button.module.scss";

type GoogleSignInButtonProps = {
  callbackUrl: string;
  disabled?: boolean;
};

export function GoogleSignInButton({ callbackUrl, disabled = false }: GoogleSignInButtonProps) {
  return (
    <button
      className={styles.button}
      type="button"
      disabled={disabled}
      onClick={() => signIn("google", { callbackUrl })}
    >
      Continuar con Google
    </button>
  );
}
