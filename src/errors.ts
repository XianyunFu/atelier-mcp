export class AtelierError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AtelierError";
  }
}

export function friendlyMessage(error: unknown): string {
  if (error instanceof AtelierError) return error.message;
  if (error instanceof Error && error.message) {
    return `出了点状况：${error.message}。可以换一张图，或把路径、色值再核对一遍。`;
  }
  return "出了点状况。可以换一张图，或把路径、色值再核对一遍。";
}
