/** Bounds each database operation and cancels its transport when its screen goes away. */
export async function registrationRequest<T>(
  run: (signal: AbortSignal) => PromiseLike<T>,
  scope?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancel: (() => void) | undefined;
  try {
    return await Promise.race([
      Promise.resolve().then(() => run(controller.signal)),
      new Promise<never>((_, reject) => {
        cancel = () => {
          reject(new Error("Operación cancelada."));
          controller.abort();
        };
        if (scope?.aborted) {
          cancel();
          return;
        }
        scope?.addEventListener("abort", cancel, { once: true });
        timer = setTimeout(() => {
          reject(
            new Error(
              "La conexión tardó más de 20 segundos. Conservamos tus datos; puedes reintentar sin duplicar la ficha.",
            ),
          );
          controller.abort();
        }, 20000);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
    if (cancel) scope?.removeEventListener("abort", cancel);
  }
}
