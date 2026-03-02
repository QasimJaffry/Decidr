import { Skeleton } from "@/components/ui/skeleton";

export default function NewDecisionLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-8 animate-in fade-in duration-200">
      <div className="space-y-2">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="h-9 w-72 rounded sm:w-96" />
        <Skeleton className="h-4 w-64 rounded" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-10 w-24 rounded-lg" />
        <Skeleton className="h-10 w-20 rounded-lg" />
        <Skeleton className="h-10 w-24 rounded-lg" />
        <Skeleton className="h-10 w-28 rounded-lg" />
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}
