import { INTERFACE_DATA_USE_QUERY_KEY } from "@/constants";
import { useGameProps } from "@/lib/hooks/props-hooks";
import { useQueryTime } from "@/lib/query/time-query";
import { loadNavigationIcons, loadNavigationSprite } from "@/lib/utils/navigation-assets";
import { navigator, RegisteredMaps } from "@drincs/nqtr";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const MAP_USE_QUERY_KEY = "map_use_query_key";
export function useQueryMap(id?: string) {
    const gameProps = useGameProps();
    const { data: { day, hour } = {} } = useQueryTime();

    return useQuery({
        queryKey: [INTERFACE_DATA_USE_QUERY_KEY, MAP_USE_QUERY_KEY, id, day, hour],
        queryFn: async () => {
            if (!id) return {};
            const map = RegisteredMaps.get(id);
            if (!map) return {};

            const [background, locations] = await Promise.all([
                loadNavigationSprite(map.background, gameProps),
                loadNavigationIcons(map.locations, gameProps),
            ]);

            return {
                map: map,
                background: background,
                locations,
            };
        },
        placeholderData: keepPreviousData,
    });
}

export const CURRENT_MAP_USE_QUERY_KEY = "current_map_use_query_key";
export function useQueryCurrentMapId() {
    return useQuery({
        queryKey: [INTERFACE_DATA_USE_QUERY_KEY, CURRENT_MAP_USE_QUERY_KEY],
        queryFn: async () => navigator.currentMap?.id,
        placeholderData: keepPreviousData,
    });
}

export function useQueryCurrentMap() {
    const { data: currentMapId } = useQueryCurrentMapId();
    return useQueryMap(currentMapId);
}
