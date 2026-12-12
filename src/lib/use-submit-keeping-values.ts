"use client";

import { useTransition, type FormEvent } from "react";

/**
 * Envia un formulario a su accion sin que React lo reinicie.
 *
 * Con `<form action={fn}>`, React 19 vacia los campos no controlados al
 * terminar la accion, aunque esta devuelva `{ ok: false }`: un error borraba
 * el correo, la oferta o la foto elegida. Este `onSubmit` intercepta el envio
 * y llama a la accion dentro de una transicion, asi que los valores quedan.
 * Se deja tambien `action={formAction}` en el `<form>` para que funcione sin JS.
 * Si un formulario debe limpiarse tras un envio correcto, lo hace el propio
 * componente (por ejemplo, `formRef.current?.reset()` cuando `state.ok`).
 */
export function useSubmitKeepingValues(
  action: (data: FormData) => void,
  options: { canSubmit?: () => boolean } = {},
) {
  const [isSubmitting, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (options.canSubmit && !options.canSubmit()) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(event.currentTarget, submitter);
    startTransition(() => action(data));
  }

  return { onSubmit, isSubmitting };
}
