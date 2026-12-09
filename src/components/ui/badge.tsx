"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-xs border px-1.5 py-0 text-xs font-normal whitespace-nowrap transition-[color,background-color,border-color,box-shadow] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-border bg-secondary text-secondary-foreground [a&]:hover:bg-border/70",
        secondary: "border-transparent bg-muted text-muted-foreground [a&]:hover:bg-border/70",
        success: "border-success/30 bg-success/10 text-success",
        warning: "border-warning/30 bg-warning/10 text-warning",
        destructive: "border-destructive/30 bg-destructive/10 text-destructive",
        /* Severidade, status do Incidente e status do Diagnóstico falam pelos
           tokens da identidade (#132), e não pelos quatro antigos: crítico e
           alto precisam de cores diferentes, e inconclusivo é âmbar porque é
           resposta válida, não falha. */
        "sev-low": "border-sev-low/30 bg-sev-low/10 text-sev-low",
        "sev-medium": "border-sev-medium/30 bg-sev-medium/10 text-sev-medium",
        "sev-high": "border-sev-high/30 bg-sev-high/10 text-sev-high",
        "sev-critical": "border-sev-critical/30 bg-sev-critical/10 text-sev-critical",
        "status-open": "border-status-open/30 bg-status-open/10 text-status-open",
        "status-investigating": "border-status-investigating/30 bg-status-investigating/10 text-status-investigating",
        "status-resolved": "border-status-resolved/30 bg-status-resolved/10 text-status-resolved",
        "status-dismissed": "border-status-dismissed/30 bg-status-dismissed/10 text-status-dismissed",
        "diag-queued": "border-diag-queued/30 bg-diag-queued/10 text-diag-queued",
        "diag-running": "border-diag-running/30 bg-diag-running/10 text-diag-running",
        "diag-published": "border-diag-published/30 bg-diag-published/10 text-diag-published",
        "diag-inconclusive": "border-diag-inconclusive/30 bg-diag-inconclusive/10 text-diag-inconclusive",
        "diag-failed-llm": "border-diag-failed-llm/30 bg-diag-failed-llm/10 text-diag-failed-llm",
        "diag-failed": "border-diag-failed/30 bg-diag-failed/10 text-diag-failed",
        outline: "border-border bg-transparent text-foreground [a&]:hover:bg-secondary",
        accent: "border-accent bg-accent text-accent-foreground",
        ghost: "border-transparent [a&]:hover:bg-secondary",
        link: "border-transparent text-foreground underline-offset-4 [a&]:hover:underline",
      },
      /** Versão, identificador, métrica: monoespaçada e em caixa alta. */
      mono: {
        true: "font-mono text-caption tracking-wider uppercase",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      mono: false,
    },
  }
)

function Badge({
  className,
  variant = "default",
  mono = false,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant, mono }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
