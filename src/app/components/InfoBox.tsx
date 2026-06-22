export function InfoBox({ items }: { items: Array<{ label: string; value: string }> }) {
  return (
    <div className="border border-primary/30 bg-secondary/60 rounded p-4 mb-5">
      <p
        className="text-primary text-xs tracking-widest uppercase mb-3"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        ◆ Sổ sách kế toán
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-0.5">
            <span
              className="text-muted-foreground text-xs leading-snug"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {item.label}
            </span>
            <span
              className="text-primary font-semibold text-base"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
