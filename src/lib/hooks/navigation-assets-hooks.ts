import { useQueryCurrentMap } from "@/lib/query/map-query";
import { useQueryCurrentRoom } from "@/lib/query/room-query";
import { preloadNavigationAssets, roomAssets } from "@/lib/utils/navigation-assets";
import { navigator } from "@drincs/nqtr";
import { useEffect } from "react";

export function useRoomAssetPreload() {
    const { data, isPlaceholderData } = useQueryCurrentRoom();

    useEffect(() => {
        const room = data?.room;
        if (!room || isPlaceholderData || room.id !== navigator.currentRoomId) return;
        const map = navigator.currentMap;
        const nearbyRooms = navigator.currentLocation?.rooms.filter(({ id }) => id !== room.id) ?? [];
        const controller = new AbortController();
        void preloadNavigationAssets(
            [
                ...nearbyRooms.map(roomAssets),
                ...(map ? [{ bundles: [], images: [map.background] }] : []),
            ],
            controller.signal,
        );
        return () => controller.abort();
    }, [data, isPlaceholderData]);
}

export function useMapAssetPreload() {
    const { data, isPlaceholderData } = useQueryCurrentMap();

    useEffect(() => {
        const map = data?.map;
        if (!map || isPlaceholderData) return;
        const entrances = map.locations.flatMap((location) => location.entrance ? [location.entrance] : []);
        const otherMaps = navigator.maps.filter(({ id }) => id !== map.id);
        const controller = new AbortController();
        void preloadNavigationAssets(
            [
                ...entrances.map(roomAssets),
                ...otherMaps.map((other) => ({ bundles: [other.id], images: [other.background] })),
            ],
            controller.signal,
        );
        return () => controller.abort();
    }, [data, isPlaceholderData]);
}
