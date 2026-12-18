export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-10 w-64 rounded bg-gray-200" />

      <div className="grid grid-cols-4 gap-5">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-32 rounded-xl bg-gray-200"
          />
        ))}
      </div>

      <div className="h-80 rounded-xl bg-gray-200" />

      <div className="h-80 rounded-xl bg-gray-200" />
    </div>
  );
}