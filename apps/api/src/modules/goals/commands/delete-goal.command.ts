export class DeleteGoalCommand {
  constructor(
    readonly userId: string,
    readonly goalId: string,
  ) {}
}
