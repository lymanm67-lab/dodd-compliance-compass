import EVVOfflineSyncEnhanced from "@/components/evv/EVVOfflineSyncEnhanced";

export default function OfflineManagementPage() {
  return (
    <div className="container mx-auto py-6 px-4 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Offline Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage offline data, sync status, and cached resources for field operations
        </p>
      </div>
      <EVVOfflineSyncEnhanced />
    </div>
  );
}
