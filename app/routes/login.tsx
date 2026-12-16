import bcrypt from "bcryptjs";
import { Form, Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/login";
import {
  assertSameOrigin,
  commitEditorSession,
  getEditor,
} from "../auth.server";
import {
  clearLoginAttempts,
  findUserByEmail,
  isLoginRateLimited,
  recordFailedLogin,
} from "../db.server";

const DUMMY_PASSWORD_HASH =
  "$2b$12$ZX3vnhFixALuadQmclddOOuAJ4L6dwyWkczi6p.7UmnlRMOERd6N6";

export async function loader({ request }: Route.LoaderArgs) {
  if (await getEditor(request)) throw redirect("/sprava");
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  assertSameOrigin(request);
  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return { error: "E-mail nebo heslo není správné." };
  }

  if (await isLoginRateLimited(email)) {
    return { error: "Příliš mnoho pokusů. Zkus to znovu za 15 minut." };
  }

  const user = await findUserByEmail(email);
  const passwordMatches = await bcrypt.compare(
    password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  );
  if (!user || !passwordMatches) {
    await recordFailedLogin(email);
    return { error: "E-mail nebo heslo není správné." };
  }

  await clearLoginAttempts(email);
  const cookie = await commitEditorSession(request, {
    slot: user.slot,
    displayName: user.displayName,
  });
  return redirect("/sprava", {
    headers: { "Set-Cookie": cookie },
  });
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "Přihlášení autorů — Mezi řádky" }];
}

export default function Login() {
  const actionData = useActionData<typeof action>();

  return (
    <main className="account-page">
      <header className="account-header">
        <Link className="brand" to="/">
          <span aria-hidden="true" className="brand-mark">m.</span>
          <span>mezi řádky</span>
        </Link>
        <Link className="text-link" to="/">Zpět na blog <span aria-hidden="true">→</span></Link>
      </header>
      <section className="account-panel">
        <p className="section-index">AUTORSKÝ PŘÍSTUP</p>
        <h1>Přihlášení<span>.</span></h1>
        <p className="account-intro">
          Přihlas se účtem jednoho ze dvou autorů a spravuj články.
        </p>
        <Form className="account-form" method="post">
          <label>
            E-mail
            <input autoComplete="username" name="email" required type="email" />
          </label>
          <label>
            Heslo
            <input
              autoComplete="current-password"
              name="password"
              required
              type="password"
            />
          </label>
          {actionData?.error ? (
            <p aria-live="polite" className="form-error" role="alert">
              {actionData.error}
            </p>
          ) : null}
          <button className="button button-primary account-submit" type="submit">
            Přihlásit se <span aria-hidden="true">→</span>
          </button>
        </Form>
        <p className="account-footnote">Registrace není veřejně dostupná.</p>
      </section>
    </main>
  );
}
