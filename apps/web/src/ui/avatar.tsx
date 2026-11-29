import { Avatar as BaseAvatar } from "@base-ui/react/avatar";

type AvatarProps = {
  initials: string;
  name: string;
};

export function Avatar({ initials, name }: AvatarProps) {
  return (
    <BaseAvatar.Root
      aria-label={name}
      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-fill-2"
    >
      <BaseAvatar.Fallback className="text-caption text-text">{initials}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
