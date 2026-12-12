"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";

import { Spinner } from "@/components/feedback/Spinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ButtonProps = ComponentProps<typeof Button>;

/**
 * Boton de envio que pide confirmacion antes de una accion que no se puede
 * deshacer (rechazar, cancelar, enviar un lote, confirmar recepcion).
 * Va dentro del <form> (o lo nombra con `form`); al confirmar envia ese
 * formulario con requestSubmit, asi que su onSubmit y su action siguen igual.
 */
export function ConfirmSubmit({
  children,
  title,
  description,
  confirmLabel,
  cancelLabel = "Volver",
  pending = false,
  pendingLabel,
  disabled,
  form,
  variant = "brand",
  size,
  className,
}: {
  children: ReactNode;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  pending?: boolean;
  pendingLabel?: string;
  disabled?: boolean;
  form?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button
        ref={triggerRef}
        type="button"
        form={form}
        variant={variant}
        size={size}
        className={className}
        disabled={disabled || pending}
        onClick={() => setOpen(true)}
      >
        {pending ? (
          <>
            <Spinner /> {pendingLabel ?? children}
          </>
        ) : (
          children
        )}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-5 p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-foreground">{title}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="-mx-5 -mb-5 p-5">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setOpen(false)}
            >
              {cancelLabel}
            </Button>
            <Button
              type="button"
              variant={variant}
              className="rounded-full"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.form?.requestSubmit();
              }}
            >
              {confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
