export function StorybookDivider() {
  return (
    <div
      className="flex items-center justify-center gap-3 py-2"
      aria-hidden="true"
    >
      <span className="h-px w-16 sm:w-28 bg-[#554638]/12" />
      <span className="w-1.5 h-1.5 bg-[#8DA77B]/70" />
      <span className="w-2 h-2 bg-[#F2B8A6]" />
      <span className="w-1.5 h-1.5 bg-[#8DA77B]/70" />
      <span className="h-px w-16 sm:w-28 bg-[#554638]/12" />
    </div>
  );
}
