export default function SectionHeader({ kicker, title, subtitle, action }) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-medium text-[#A18C74]">{kicker}</p>
        <h1 className="mt-2 text-3xl font-bold text-[#35332E]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-sm text-[#958675]">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
