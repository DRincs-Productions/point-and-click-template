import { INTERFACE_DATA_USE_QUERY_KEY } from "@/constants";
import { useGameProps } from "@/lib/hooks/props-hooks";
import { useQueryTime } from "@/lib/query/time-query";
import {
    loadNavigationIcons,
    loadNavigationSprite,
    preloadNavigationAssets,
    roomAssets,
} from "@/lib/utils/navigation-assets";
import { navigator, RegisteredRooms } from "@drincs/nqtr";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const ROOM_USE_QUERY_KEY = "room_use_query_key";
export function useQueryRoom(id?: string) {
    const gameProps = useGameProps();
    const { data: { day, hour } = {} } = useQueryTime();

    return useQuery({
        queryKey: [INTERFACE_DATA_USE_QUERY_KEY, ROOM_USE_QUERY_KEY, id, day, hour],
        queryFn: async ({ signal }) => {
            if (!id) return {};
            const room = RegisteredRooms.get(id);
            if (!room) return {};

            const routine = room.routine;
            const routineBackground = routine.find((c) => c.background)?.background;

            const [background, activitiesIcons, routineIcons] = await Promise.all([
                loadNavigationSprite(routineBackground || room.background, gameProps),
                loadNavigationIcons(room.activities, gameProps),
                loadNavigationIcons(routine, gameProps),
                preloadNavigationAssets([roomAssets(room)], signal),
            ]);

            return {
                room,
                background,
                activities: activitiesIcons,
                routine: routineIcons,
            };
        },
        placeholderData: keepPreviousData,
    });
}

export const CURRENT_ROOM_ID_USE_QUERY_KEY = "current_room_id_use_query_key";
export function useQueryCurrentRoomId() {
    return useQuery({
        queryKey: [INTERFACE_DATA_USE_QUERY_KEY, CURRENT_ROOM_ID_USE_QUERY_KEY],
        queryFn: async () => navigator.currentRoomId,
        placeholderData: keepPreviousData,
    });
}

export function useQueryCurrentRoom() {
    const { data: currentRoomId } = useQueryCurrentRoomId();
    return useQueryRoom(currentRoomId);
}

const QUICK_ROOMS_USE_QUERY_KEY = "quick_rooms_use_query_key";
export function useQueryQuickRooms() {
    return useQuery({
        queryKey: [INTERFACE_DATA_USE_QUERY_KEY, QUICK_ROOMS_USE_QUERY_KEY],
        queryFn: () => navigator.currentLocation?.rooms ?? [],
        placeholderData: keepPreviousData,
    });
}
