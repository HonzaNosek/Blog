import { Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/new-post";
import { PostForm } from "../components/post-form";
import { assertSameOrigin, requireEditor } from "../auth.server";
import { createPost, isUniqueViolation } from "../db.server";
import { parsePostInput } from "../post-validation";

export async function loader({ request }: Route.LoaderArgs) {
  await requireEditor(request);
  return null;
}

export async function action({ request }: Route.ActionArgs) {
  assertSameOrigin(request);
  const editor = await requireEditor(request);
  const formData = await request.formData();
  const result = parsePostInput(formData);
  if (!result.success) return result;

  try {
    const post = await createPost({
      ...result.input,
      authorSlot: editor.slot,
    });
    return redirect(`/clanky/${post.slug}`);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return {
        success: false as const,
        error: "Článek s podobným nadpisem už existuje. Změň nadpis a zkus to znovu.",
        values: {
          title: result.input.title,
          excerpt: result.input.excerpt,
          content: result.input.content,
        },
      };
    }
    throw error;
  }
}

export function meta({}: Route.MetaArgs) {
  return [{ title: "Nový článek — Mezi řádky" }];
}

export default function NewPost() {
  const actionData = useActionData<typeof action>();

  return (
    <main className="editor-page">
      <header className="account-header">
        <Link className="brand" to="/">
          <span aria-hidden="true" className="brand-mark">m.</span>
          <span>mezi řádky</span>
        </Link>
        <Link className="text-link" to="/sprava">← Zpět do správy</Link>
      </header>
      <section className="editor-content">
        <p className="section-index">NOVÝ PŘÍBĚH</p>
        <h1>Napsat článek<span>.</span></h1>
        <p className="admin-intro">Článek se po uložení ihned zobrazí veřejně.</p>
        <PostForm
          error={actionData && !actionData.success ? actionData.error : undefined}
          initialValues={actionData && !actionData.success ? actionData.values : undefined}
          submitLabel="Publikovat článek"
        />
      </section>
    </main>
  );
}
