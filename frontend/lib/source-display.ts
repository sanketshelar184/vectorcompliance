export type SourceLike = {
  document_id?: number;
  filename: string;
  page?: number;
  chunk_index?: number;
  score: number;
  preview: string;
};

export type SourceGroup = {
  documentId: number | string;
  filename: string;
  score: number;
  preview: string;
  pages: number[];
  excerptCount: number;
};

export function groupSources(
  sources: SourceLike[],
  limit = 3
): {
  visible: SourceGroup[];
  hiddenCount: number;
} {
  const grouped = new Map<string, SourceGroup>();

  for (const source of sources) {
    const key =
      source.document_id !== undefined
        ? String(source.document_id)
        : source.filename;

    const existing = grouped.get(key);
    const page = source.page;

    if (!existing) {
      grouped.set(key, {
        documentId:
          source.document_id ?? source.filename,
        filename: source.filename,
        score: source.score,
        preview: source.preview,
        pages:
          page === undefined ? [] : [page],
        excerptCount: 1,
      });
      continue;
    }

    existing.score = Math.max(
      existing.score,
      source.score
    );
    existing.excerptCount += 1;
    if (
      page !== undefined &&
      !existing.pages.includes(page)
    ) {
      existing.pages.push(page);
    }

    if (
      source.score > existing.score ||
      source.preview.length > existing.preview.length
    ) {
      existing.preview = source.preview;
    }
  }

  const sorted = Array.from(grouped.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return {
    visible: sorted,
    hiddenCount: Math.max(
      grouped.size - sorted.length,
      0
    ),
  };
}

export function formatSimilarity(score: number) {
  if (!Number.isFinite(score)) return "N/A";
  const percentage = score <= 1 ? score * 100 : score;
  return `${Math.round(percentage)}%`;
}

export function formatPages(pages: number[]) {
  if (pages.length === 0) return "";

  const uniquePages = [...new Set(pages)].sort(
    (a, b) => a - b
  );

  if (uniquePages.length === 1) {
    return `Page ${uniquePages[0]}`;
  }

  if (uniquePages.length <= 3) {
    return `Pages ${uniquePages.join(", ")}`;
  }

  return `Pages ${uniquePages
    .slice(0, 3)
    .join(", ")} +${uniquePages.length - 3}`;
}
