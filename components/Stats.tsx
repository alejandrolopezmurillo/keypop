export const Stats = ({ items }: { items: [label: string, value: string | number][] }) => (
  <dl className="stats">
    {items.map(([label, value]) => (
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
    ))}
  </dl>
);
