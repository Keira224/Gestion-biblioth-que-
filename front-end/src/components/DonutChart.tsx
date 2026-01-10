type DonutItem = {
  label: string;
  value: number;
  color: string;
};

const formatValue = (value: number) => {
  if (Number.isNaN(value)) return "0";
  return value.toLocaleString("fr-FR");
};

export const DonutChart = ({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: DonutItem[];
}) => {
  const total = items.reduce((acc, item) => acc + item.value, 0);
  const slices = total > 0
    ? items.reduce<{ stops: string[]; offset: number }>(
        (acc, item) => {
          const percent = (item.value / total) * 100;
          const start = acc.offset;
          const end = start + percent;
          acc.stops.push(`${item.color} ${start}% ${end}%`);
          acc.offset = end;
          return acc;
        },
        { stops: [], offset: 0 },
      ).stops
    : ["#E2E8F0 0% 100%"];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 space-y-1">
        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <div className="relative h-36 w-36">
          <div
            className="h-full w-full rounded-full"
            style={{
              background: `conic-gradient(${slices.join(", ")})`,
            }}
          />
          <div className="absolute inset-4 flex items-center justify-center rounded-full bg-white text-center">
            <div>
              <p className="text-xs uppercase text-slate-400">Total</p>
              <p className="text-lg font-semibold text-slate-800">{formatValue(total)}</p>
            </div>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          {items.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
              <div>
                <p className="font-medium text-slate-700">{item.label}</p>
                <p className="text-xs text-slate-400">{formatValue(item.value)}</p>
              </div>
            </div>
          ))}
          {total === 0 && (
            <p className="text-xs text-slate-400">Aucune donnée disponible.</p>
          )}
        </div>
      </div>
    </div>
  );
};
