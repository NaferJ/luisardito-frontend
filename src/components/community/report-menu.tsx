"use client"

import { useState } from "react"
import { Menu } from "@base-ui/react/menu"
import { Flag, MoreHorizontal } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useUser } from "@/components/user-provider"
import { ReportDialog } from "@/components/community/report-dialog"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { cn } from "@/lib/utils"
import type { CommunityReportTargetType } from "@/types/community"

const TRIGGER_SIZE_CLASSES = {
  xs: "size-5",
  sm: "size-6",
  lg: "size-7",
} as const

const ICON_SIZE_CLASSES = {
  xs: "size-3.5",
  sm: "size-4",
  lg: "size-5",
} as const

/** Overflow menu for community content. It currently exposes the single
 * Report action and owns the controlled dialog that opens from it; guests
 * follow the same Kick OAuth redirect as every other write action. */
export function ReportMenu({
  targetType,
  targetId,
  size = "sm",
  className,
}: Readonly<{
  targetType: CommunityReportTargetType
  targetId: number
  size?: "xs" | "sm" | "lg"
  className?: string
}>) {
  const { dictionary } = useI18n()
  const user = useUser()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogInstance, setDialogInstance] = useState(0)

  const openReport = () => {
    if (!user) {
      window.location.replace(getKickOAuthUrl())
      return
    }
    // Remounting the dialog is what resets the previous draft/result state;
    // inside one opening the state stays intact so errors can be retried.
    setDialogInstance((current) => current + 1)
    setDialogOpen(true)
  }

  return (
    <>
      <Menu.Root>
        <Menu.Trigger
          aria-label={dictionary.community.moreActions}
          className={cn(
            "flex items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground data-[popup-open]:bg-secondary data-[popup-open]:text-foreground",
            TRIGGER_SIZE_CLASSES[size],
            className,
          )}
        >
          <MoreHorizontal className={ICON_SIZE_CLASSES[size]} aria-hidden="true" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner className="z-[70] outline-none" sideOffset={6} align="end">
            <Menu.Popup className="min-w-36 origin-[var(--transform-origin)] rounded-md border border-border bg-popover py-1 text-popover-foreground shadow-lg outline-none transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
              <Menu.Item
                onClick={openReport}
                className="flex cursor-pointer items-center gap-2 px-3 py-2 text-[13px] outline-none select-none data-highlighted:bg-secondary data-highlighted:text-foreground"
              >
                <Flag className="size-3.5" aria-hidden="true" />
                {dictionary.community.report}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      {dialogInstance > 0 && (
        <ReportDialog
          key={dialogInstance}
          targetType={targetType}
          targetId={targetId}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        />
      )}
    </>
  )
}
