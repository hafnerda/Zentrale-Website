/** Steht im Admin unter dem Anmeldeformular – ersetzt Payloads „Passwort vergessen?“ (bräuchte E-Mail). */
export function LoginHint() {
  return (
    <p className="login-hint">
      Passwort vergessen? Ein anderer Benutzer kann es dir im Admin unter Einstellungen → Benutzer →
      „Passwort ändern“ neu setzen.
    </p>
  )
}
