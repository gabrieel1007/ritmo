import { ButtonSkeleton } from "../../../../components/skeleton/button-skeleton";
import { InputSkeleton } from "../../../../components/skeleton/input-skeleton";
import { TextSkeleton } from "../../../../components/skeleton/text-skeleton";

export function ResetPasswordSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <header className="mb-2 flex flex-col gap-2">
        <h1 className="text-display text-text">Crie uma nova senha</h1>
        <TextSkeleton width="w-56" height="h-6" />
      </header>
      <div className="flex flex-col gap-4">
        <InputSkeleton label="Nova senha" />
        <InputSkeleton label="Repita a nova senha" />
        <ButtonSkeleton fullWidth />
      </div>
    </div>
  );
}
