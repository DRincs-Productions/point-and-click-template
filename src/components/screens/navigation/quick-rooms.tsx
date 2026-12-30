import {
    Avatar,
    AvatarFallback,
    AvatarGroup,
    AvatarGroupCount,
    AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useRoomHotkey } from "@/lib/hooks/hotkeys-hooks";
import {
    useQueryCurrentRoom,
    useQueryCurrentRoomId,
    useQueryQuickRooms,
} from "@/lib/query/room-query";
import { cn } from "@/lib/utils";
import { getPixiJSAsset } from "@/lib/utils/assets-utility";
import { navigationImageAlias } from "@/lib/utils/navigation-assets";
import type TimeSlotsImage from "@/models/TimeSlotsImage";
import type { RoomInterface } from "@drincs/nqtr";
import type { ComponentProps } from "react";

export function Rooms() {
    const { data: rooms = [] } = useQueryQuickRooms();
    const { data: currentRoomId } = useQueryCurrentRoomId();
    const { data, isPlaceholderData } = useQueryCurrentRoom();
    const imagesReady = !isPlaceholderData && !!currentRoomId && data?.room?.id === currentRoomId;

    return (
        <ScrollArea className="w-full">
            <div className="flex flex-row items-end justify-start gap-0.5">
                {rooms.map((room, index) => (
                    <RoomButton
                        key={room.id}
                        room={room}
                        index={index}
                        selected={currentRoomId === room.id}
                        imagesReady={imagesReady}
                    />
                ))}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    );
}

function RoomButton({
    room,
    index,
    selected,
    imagesReady,
}: {
    room: RoomInterface;
    index: number;
    selected: boolean;
    imagesReady: boolean;
}) {
    const { id: roomId, disabled, name, characters } = room;
    const { navigateHere } = useRoomHotkey(roomId, index, disabled, selected);

    return (
        <RoomNavButton
            disabled={disabled || selected}
            selected={selected}
            onClick={navigateHere}
            ariaLabel={name || ""}
            image={imagesReady ? navigationImageAlias(room.background) : undefined}
        >
            {imagesReady && characters && (
                <AvatarGroup className="absolute right-0 bottom-0">
                    {characters.length <= 3 &&
                        characters.map((character) => (
                            <Avatar key={character.id} size="sm">
                                <AvatarImage
                                    src={character.icon && getPixiJSAsset(character.icon)}
                                    alt={character.name}
                                />
                                <AvatarFallback>{character.name.slice(0, 1)}</AvatarFallback>
                            </Avatar>
                        ))}
                    {characters.length > 3 && (
                        <>
                            {characters.slice(0, 2).map((character) => (
                                <Avatar key={character.id} size="sm">
                                    <AvatarImage
                                        src={character.icon && getPixiJSAsset(character.icon)}
                                        alt={character.name}
                                    />
                                    <AvatarFallback>{character.name.slice(0, 1)}</AvatarFallback>
                                </Avatar>
                            ))}
                            <AvatarGroupCount className="size-6 bg-black/50 text-white">
                                +{characters.length - 2}
                            </AvatarGroupCount>
                        </>
                    )}
                </AvatarGroup>
            )}
        </RoomNavButton>
    );
}

export function RoomNavButton({
    ariaLabel,
    selected,
    image,
    className,
    disabled,
    children,
    ...rest
}: ComponentProps<typeof Button> & {
    ariaLabel: string;
    selected?: boolean;
    image?: string | TimeSlotsImage;
}) {
    const trigger = (
        <Button
            {...rest}
            disabled={disabled}
            size="icon-lg"
            className={cn(
                "relative h-8 w-14 overflow-hidden rounded-lg border-3 shadow-lg sm:h-11 sm:w-20 md:h-16 md:w-28",
                selected ? "border-primary" : "border-background",
                className,
            )}
        >
            {image && (
                <Image
                    src={image}
                    alt={ariaLabel}
                    layout="constrained"
                    width={128}
                    height={128}
                    className="absolute inset-0 size-full object-cover"
                />
            )}
            {children}
        </Button>
    );

    return (
        <Tooltip>
            <TooltipTrigger render={<span />}>{trigger}</TooltipTrigger>
            <TooltipContent>{ariaLabel}</TooltipContent>
        </Tooltip>
    );
}
