"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Props {
  content: string;
}

export default function MarkdownMessage({
  content,
}: Props) {
  return (
    <div className="prose prose-slate max-w-none prose-headings:font-semibold prose-p:leading-7 prose-li:leading-7">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}