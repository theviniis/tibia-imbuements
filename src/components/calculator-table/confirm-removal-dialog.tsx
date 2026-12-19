import { useRef } from 'react'
import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Button } from '@/components/ui/button'

export function ConfirmRemovalDialog({
  name,
  onCancel,
  onConfirm,
  finalFocus,
}: {
  name: string | null
  onCancel: () => void
  onConfirm: () => void
  finalFocus: () => HTMLElement | null
}) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <AlertDialog.Root
      open={name !== null}
      onOpenChange={(open) => {
        if (!open) onCancel()
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]" />
        <AlertDialog.Popup
          initialFocus={cancelRef}
          finalFocus={finalFocus}
          className="glass-popup bg-muted/55 text-foreground border-border/60 fixed top-1/2 left-1/2 z-50 grid w-[calc(100%_-_2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border p-5 shadow-xl outline-none"
        >
          <div className="grid gap-2">
            <AlertDialog.Title className="text-lg font-semibold">
              Excluir imbuement?
            </AlertDialog.Title>
            <AlertDialog.Description className="text-muted-foreground text-sm">
              Deseja excluir {name}? Você poderá usar Reverter na notificação
              após a exclusão.
            </AlertDialog.Description>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <AlertDialog.Close
              ref={cancelRef}
              render={<Button type="button" variant="outline" />}
            >
              Cancelar
            </AlertDialog.Close>
            <Button type="button" variant="destructive" onClick={onConfirm}>
              Confirmar exclusão
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
