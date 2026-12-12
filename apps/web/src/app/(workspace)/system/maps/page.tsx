import { MapList } from "@/modules/map";
import { PageLayout } from "@/modules/system";

export default function MapsPage() {
  return (
    <PageLayout title="Maps" description="Maps with pinned images and locations" search>
      <MapList />
    </PageLayout>
  );
}
