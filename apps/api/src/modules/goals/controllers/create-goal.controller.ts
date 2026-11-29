import { createGoalSchema } from "@ritmo/schemas";
import { Elysia } from "elysia";
import type { AuthGuard } from "../../auth/guards/auth.guard";
import { exampleGoal, exampleSummary } from "../../shared/openapi/examples";
import {
  bodyErrors,
  errorResponse,
  jsonResponse,
  sessionErrors,
  validationError,
} from "../../shared/openapi/responses";
import { CreateGoalCommand } from "../commands/create-goal.command";
import type { CreateGoalHandler } from "../handlers/create-goal.handler";

export const createGoalController = (handler: CreateGoalHandler, authGuard: AuthGuard) =>
  new Elysia({ name: "goals.create" }).use(authGuard).post(
    "",
    async ({ user, calendar, body, status }) => {
      const command = new CreateGoalCommand(user.id, calendar, body.title, body.weeklyFrequency);
      return status(201, await handler.execute(command));
    },
    {
      parse: "json",
      body: createGoalSchema.meta({ examples: [{ title: "Meditar", weeklyFrequency: 5 }] }),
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
          "- `400 INVALID_JSON`, `413 PAYLOAD_TOO_LARGE` e `415 UNSUPPORTED_MEDIA_TYPE`: corpo que não é um JSON válido, maior que 100 KB ou sem `Content-Type: application/json`.",
        ].join("\n"),
        tags: ["Metas"],
        responses: {
          201: jsonResponse("Meta criada", {
            goal: { ...exampleGoal, completedCount: 0, doneToday: false },
            summary: exampleSummary,
          }),
          409: errorResponse("Nome já usado em outra meta", {
            code: "GOAL_TITLE_TAKEN",
            message: 'A goal named "Meditar" already exists',
            summary: "Já existe uma meta com esse nome",
            details: { title: "Meditar" },
          }),
          422: validationError("title", "Dê um nome para a meta."),
          ...sessionErrors,
          ...bodyErrors,
        },
      },
    },
  );
