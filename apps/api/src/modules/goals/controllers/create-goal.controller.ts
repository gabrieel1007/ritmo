import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { CreateGoalCommand } from "../commands/create-goal.command";
import type { CreateGoalHandler } from "../handlers/create-goal.handler";
import { createGoalSchema } from "../schemas/goals.schemas";

export const createGoalController = (
  handler: CreateGoalHandler,
  authGuard: AuthGuard,
) =>
  new Elysia({ name: "goals.create" }).use(authGuard).post(
    "",
    async ({ user, calendar, body, status }) => {
      const command = new CreateGoalCommand(
        user.id,
        calendar,
        body.title,
        body.weeklyFrequency,
      );
      return status(201, await handler.execute(command));
    },
    {
      body: createGoalSchema,
      detail: {
        summary: "Cadastrar meta",
        description: [
          "Cadastra uma nova meta.",
          "",
          "**Requer login** (cookie `ritmo_session`).",
          "",
          "**Regras**",
          "- Nome: obrigatório, até 100 caracteres, único por pessoa (sem diferenciar maiúsculas).",
          "- Vezes por semana: de 1 a 7.",
          "",
          "**Respostas**",
          "- `201`: meta criada. Devolve `goal` e o resumo da semana em `summary`.",
          "- `409 GOAL_TITLE_TAKEN`: já existe uma meta com esse nome.",
          "- `422 VALIDATION_ERROR`: campos inválidos.",
          "- `401 UNAUTHORIZED`: não há sessão.",
          "- `401 SESSION_EXPIRED`: a sessão expirou.",
        ].join("\n"),
        tags: ["Metas"],
      },
    },
  );
