import { Skeleton } from "@biblioteca-uam/ui";

export default function Loading() {
  return (
    <div className="site-container page-content">
      <div className="loading-shell">
        <Skeleton lines={6} />
      </div>
    </div>
  );
}
