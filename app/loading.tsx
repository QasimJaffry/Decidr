import { Skeleton } from "@/components/ui/skeleton";

export default function RootLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="h-16 border-b border-border/60 flex items-center px-4 md:px-6">
        <Skeleton className="h-6 w-32 rounded" />
      </div>
      <main className="flex-1 container px-4 py-6 sm:py-8 md:px-6">
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-8 w-56 rounded" />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
