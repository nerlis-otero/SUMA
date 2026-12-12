import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-input bg-transparent px-3.5 py-1 text-base transition-colors outline-none file:mr-3 file:inline-flex file:h-8 file:cursor-pointer file:items-center file:rounded-full file:border-0 file:bg-[#E3F1FC] file:px-4 file:text-sm file:font-semibold file:text-primary file:transition-colors hover:file:bg-[#D3E8F9] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        type === "file" && "cursor-pointer py-1.5 text-sm text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Input }
