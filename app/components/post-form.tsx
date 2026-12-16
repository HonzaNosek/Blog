import { Form } from "react-router";
import type { PostInput } from "../post-validation";

type PostFormProps = {
  error?: string;
  initialValues?: Partial<PostInput>;
  submitLabel: string;
};

export function PostForm({
  error,
  initialValues,
  submitLabel,
}: PostFormProps) {
  return (
    <Form className="post-form" method="post">
      <label>
        Nadpis
        <input
          defaultValue={initialValues?.title}
          maxLength={180}
          name="title"
          required
        />
      </label>
      <label>
        Krátký úvod
        <textarea
          defaultValue={initialValues?.excerpt}
          maxLength={300}
          name="excerpt"
          rows={3}
        />
        <small>Nejvýše 300 znaků.</small>
      </label>
      <label>
        Text článku
        <textarea
          defaultValue={initialValues?.content}
          maxLength={100000}
          name="content"
          required
          rows={14}
        />
        <small>Text se na stránce zobrazí se zachovanými odstavci.</small>
      </label>
      {error ? (
        <p aria-live="polite" className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <button className="button button-primary" type="submit">
        {submitLabel} <span aria-hidden="true">→</span>
      </button>
    </Form>
  );
}
