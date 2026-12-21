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
import { useQueryCurrentRoomId, useQueryQuickRooms, useQueryRoom } from "@/lib/query/room-query";
import { getPixiJSAsset } from "@/lib/utils/assets-utility";
import { cn } from "@/lib/utils";
import type TimeSlotsImage from "@/models/TimeSlotsImage";
import { useMemo, type ComponentProps } from "react";

export function Rooms() {
    const { data: rooms = [] } = useQueryQuickRooms();

    return (
        <ScrollArea className="w-full">
            <div className="flex flex-row items-end justify-start gap-0.5">
                {rooms.map((room, index) => (
                    <RoomButton key={`room-${room.id}`} roomId={room.id} index={index} />
                ))}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    );
}

function RoomButton({ roomId, index }: { roomId: string; index: number }) {
    const { data } = useQueryRoom(roomId);
    const { data: currentRoomId } = useQueryCurrentRoomId();
    const { room, icon } = data || {};
    const { disabled, name, characters } = room || {};
    const selected = useMemo(() => currentRoomId === roomId, [currentRoomId, roomId]);

    const { navigateHere } = useRoomHotkey(roomId, index, disabled, selected);

    return (
        <RoomNavButton
            disabled={disabled || selected}
            selected={selected}
            onClick={navigateHere}
            ariaLabel={name || ""}
            image={icon}
        >
            {characters && (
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
