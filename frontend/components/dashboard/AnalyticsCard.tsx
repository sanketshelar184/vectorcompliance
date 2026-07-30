type Props = {
    title: string;
    subtitle?: string;
    children: React.ReactNode;
  };
  
  export default function AnalyticsCard({
    title,
    subtitle,
    children,
  }: Props) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-lg">
  
        <div className="mb-5">
  
          <h2 className="text-xl font-semibold text-slate-900">
            {title}
          </h2>
  
          {subtitle && (
            <p className="mt-1 text-sm text-slate-500">
              {subtitle}
            </p>
          )}
  
        </div>
  
        {children}
  
      </div>
    );
  }