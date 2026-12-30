import { normalizePixiElement } from "@/lib/utils/ui-utility";
import TimeSlotsImage from "@/models/TimeSlotsImage";
import type { PixiUIProp } from "@/models/ui-elements";
import type { OnRunProps, RoomInterface } from "@drincs/nqtr";
import { Assets, ImageSprite } from "@drincs/pixi-vn";

export function navigationImageAlias(image?: PixiUIProp) {
    if (image instanceof TimeSlotsImage) return image.src;
    if (typeof image === "string") return image;
}

export async function loadNavigationSprite(image: PixiUIProp | undefined, props: OnRunProps) {
    if (!image) return;
    const element = await normalizePixiElement(image, props);
    if (typeof element !== "string") return element;
    const sprite = new ImageSprite({}, element);
    await sprite.load();
    return sprite;
}

export async function loadNavigationIcons(items: { sprite?: PixiUIProp }[], props: OnRunProps) {
    const icons = await Promise.all(items.map(({ sprite }) => loadNavigationSprite(sprite, props)));
    return icons.filter((icon) => icon !== undefined);
}

export function roomAssets(room: RoomInterface) {
    return {
        bundles: [room.id, ...room.activitiesIds, ...room.routine.map(({ id }) => id)],
        images: [
            room.background,
            ...room.activities.map(({ sprite }) => sprite),
            ...room.routine.flatMap(({ sprite, background }) => [sprite, background]),
        ],
    };
}

type AssetGroup = { bundles: string[]; images: (PixiUIProp | undefined)[] };

// Foreground queries load the displayed sprites directly. Speculation runs one group
// at a time, so route changes can discard work that has not started yet.
export async function preloadNavigationAssets(groups: AssetGroup[], signal: AbortSignal) {
    const bundles = new Set<string>();
    const aliases = new Set<string>();
    for (const group of groups) {
        if (signal.aborted) return;
        const groupBundles = group.bundles.filter((id) => !bundles.has(id) && Assets.resolver.hasBundle(id));
        groupBundles.forEach((id) => bundles.add(id));
        const groupAliases = group.images.map(navigationImageAlias).filter(
            (alias): alias is string => !!alias && !aliases.has(alias) && Assets.resolver.hasKey(alias),
        );
        groupAliases.forEach((alias) => aliases.add(alias));

        await Promise.allSettled([
            ...(groupBundles.length ? [Assets.loadBundle([...new Set(groupBundles)])] : []),
            ...(groupAliases.length ? [Assets.load([...new Set(groupAliases)])] : []),
        ]);
    }
}
