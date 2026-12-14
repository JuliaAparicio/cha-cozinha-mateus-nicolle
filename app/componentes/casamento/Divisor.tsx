export default function Divisor({ className = "" }: { className?: string }) {
  return (
    <div className={`mx-auto flex max-w-[220px] items-center gap-3 text-dourado ${className}`}>
      <span className="h-px flex-1 bg-dourado/60" />
      <span aria-hidden>♡</span>
      <span className="h-px flex-1 bg-dourado/60" />
    </div>
  );
}