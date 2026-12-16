import { Form, Link, redirect, useLoaderData } from "react-router";
import type { Route } from "./+types/admin";
import {
  assertSameOrigin,
  destroyEditorSession,
  requireEditor,
} from "../auth.server";
import { deletePost, listPosts } from "../db.server";

export async function loader({ request }: Route.LoaderArgs) {
  const editor = await requireEditor(request);
  return { editor, posts: await listPosts() };
}

export async function action({ request }: Route.ActionArgs) {
  assertSameOrigin(request);
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "logout") {
    const cookie = await destroyEditorSession(request);
    return redirect("/", { headers: { "Set-Cookie": cookie } });
  }

  await requireEditor(request);
  if (intent !== "delete") {
    throw new Response("Bad Request", { status: 400 });
  }

  const id = Number(formData.get("id"));
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Response("Bad Request", { status: 400 });
  }

  if (!(await deletePost(id))) {
    throw new Response("Not Found", { status: 404 });
  }
  return redirect("/sprava");
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "Správa článků — Mezi řádky" }];
}

export default function Admin() {
  const { editor, posts } = useLoaderData<typeof loader>();

  return (
    <main className="admin-page">
      <header className="account-header">
        <Link className="brand" to="/">
          <span aria-hidden="true" className="brand-mark">m.</span>
          <span>mezi řádky</span>
        </Link>
        <div className="admin-user">
          <span>{editor.displayName}</span>
          <Form method="post">
            <button className="logout-button" name="intent" value="logout" type="submit">
              Odhlásit se
            </button>
          </Form>
        </div>
      </header>
      <section className="admin-content">
        <div className="admin-heading">
          <div>
            <p className="section-index">AUTORSKÁ SPRÁVA</p>
            <h1>Tvoje články<span>.</span></h1>
            <p className="admin-intro">Přihlášení autoři mohou články přidávat, upravovat i mazat.</p>
          </div>
          <Link className="button button-primary" to="/sprava/clanky/novy">
            Napsat článek <span aria-hidden="true">+</span>
          </Link>
        </div>

        {posts.length ? (
          <div className="admin-list">
            {posts.map((post) => (
              <article className="admin-post" key={post.id}>
                <div className="admin-post-copy">
                  <p className="article-card-meta">{post.authorName} · {post.slug}</p>
                  <h2>{post.title}</h2>
                  <p>{post.excerpt || "Bez úvodního textu."}</p>
                </div>
                <div className="admin-post-actions">
                  <Link className="admin-secondary-link" to={`/clanky/${post.slug}`}>
                    Zobrazit
                  </Link>
                  <Link className="admin-secondary-link" to={`/sprava/clanky/${post.id}/upravit`}>
                    Upravit
                  </Link>
                  <Form
                    method="post"
                    onSubmit={(event) => {
                      if (!window.confirm(`Opravdu smazat „${post.title}“?`)) {
                        event.preventDefault();
                      }
                    }}
                  >
                    <input name="id" type="hidden" value={post.id} />
                    <button className="delete-button" name="intent" value="delete" type="submit">
                      Smazat
                    </button>
                  </Form>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="admin-empty">
            <h2>Zatím tu nejsou žádné články.</h2>
            <p>Začni prvním příběhem — po uložení bude veřejně dostupný.</p>
            <Link className="text-link" to="/sprava/clanky/novy">
              Vytvořit první článek <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
