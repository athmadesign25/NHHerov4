import type { ReactNode } from "react";
import ArticleByline, { type ArticleAuthor } from "@/components/ui/ArticleByline";

interface Props {
  author?: ArticleAuthor;
  preview?: boolean;
  topic: ReactNode;
  published: string;
  text: string[];
}

export function articleDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "short", day: value.length === 10 ? "numeric" : undefined, year: "numeric", timeZone: "UTC",
  }).format(new Date(value));
}

export default function InsightByline({ author, preview, topic, published, text }: Props) {
  const minutes = Math.ceil(text.join(" ").trim().split(/\s+/).length / 200);
  return (
    <ArticleByline author={author} timing={{ published, label: articleDate(published), minutes }}>
      {preview && !author && <span>Editorial preview</span>}
      <span>{topic}</span>
    </ArticleByline>
  );
}
