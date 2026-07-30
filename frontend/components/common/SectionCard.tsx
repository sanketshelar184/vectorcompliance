interface Props {
  title: string;
  children: React.ReactNode;
}

export default function SectionCard({
  title,
  children,
}: Props) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {title && (
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}