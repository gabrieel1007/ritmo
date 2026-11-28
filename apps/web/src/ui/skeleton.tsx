type SkeletonProps = {
  className?: string;
  rounded?: "md" | "full";
};

export function Skeleton({ className = "", rounded = "md" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={["bg-fill-1", rounded === "full" ? "rounded-full" : "rounded-md", className].join(
        " ",
      )}
    />
  );
}
