import { Menu } from "@base-ui/react/menu";
import type { UserResponse } from "@ritmo/schemas";
import { LogOut } from "lucide-react";
import { Avatar } from "../ui/avatar";

type AccountMenuProps = {
  user: UserResponse;
  isSigningOut: boolean;
  onSignOut: () => void;
};

export function AccountMenu({ user, isSigningOut, onSignOut }: AccountMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={`Conta de ${user.name}`}
        className="cursor-pointer rounded-full outline-none transition-colors duration-quick ease-standard focus-visible:ring-2 focus-visible:ring-focus"
      >
        <Avatar initials={user.initials} name={user.name} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-50">
          <Menu.Popup className="min-w-36 rounded-md border border-border bg-surface p-1 shadow-strong">
            <Menu.Item
              disabled={isSigningOut}
              onClick={onSignOut}
              className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-small text-text outline-none data-highlighted:bg-tint-hover-soft data-disabled:cursor-not-allowed data-disabled:text-text-disabled"
            >
              <LogOut aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Sair
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
