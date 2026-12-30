import MapScreen from "@/components/screens/map";
import { useMapAssetPreload } from "@/lib/hooks/navigation-assets-hooks";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/game/map")({
    component: MapRoute,
});

function MapRoute() {
    useMapAssetPreload();
    return <MapScreen />;
}
