import { Alert } from "../ui/alert";

export function GoalSaveErrorAlert() {
  return (
    <Alert variant="error">Não deu pra salvar a meta. Confira a conexão e tente de novo.</Alert>
  );
}
