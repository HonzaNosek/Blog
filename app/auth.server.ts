import {
  createCookieSessionStorage,
  redirect,
} from "react-router";

export type EditorSession = {
  slot: number;
  displayName: string;
};

function getSessionStorage() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(
      "SESSION_SECRET must be set to a random value of at least 32 bytes.",
    );
  }

  return createCookieSessionStorage({
    cookie: {
      name: "blog_session",
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
      sameSite: "lax",
      secrets: [secret],
      secure: process.env.NODE_ENV === "production",
    },
  });
}

function isEditorSession(value: unknown): value is EditorSession {
  return (
    typeof value === "object" &&
    value !== null &&
    "slot" in value &&
    (value.slot === 1 || value.slot === 2) &&
    "displayName" in value &&
    typeof value.displayName === "string"
  );
}

export async function getEditor(request: Request) {
  const storage = getSessionStorage();
  const session = await storage.getSession(request.headers.get("Cookie"));
  const value: unknown = session.get("editor");
  return isEditorSession(value) ? value : null;
}

export async function requireEditor(request: Request) {
  const editor = await getEditor(request);
  if (!editor) throw redirect("/prihlaseni");
  return editor;
}

export async function commitEditorSession(
  request: Request,
  editor: EditorSession,
) {
  const storage = getSessionStorage();
  const session = await storage.getSession(request.headers.get("Cookie"));
  session.set("editor", editor);
  return storage.commitSession(session);
}

export async function destroyEditorSession(request: Request) {
  const storage = getSessionStorage();
  const session = await storage.getSession(request.headers.get("Cookie"));
  return storage.destroySession(session);
}

export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("Origin");
  if (!origin || origin !== new URL(request.url).origin) {
    throw new Response("Forbidden", { status: 403 });
  }
}
