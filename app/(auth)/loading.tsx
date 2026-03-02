import { Skeleton } from "@/components/ui/skeleton";

export default function AuthLoading() {
  return (
    <div className="w-full max-w-md animate-in fade-in duration-200">
      <Skeleton className="h-[340px] w-full rounded-xl" />
    </div>
  );
}
