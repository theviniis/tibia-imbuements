import { HugeiconsIcon } from '@hugeicons/react'
import { Button, type ButtonProps } from './button'
import { ClipboardCopyIcon } from '@hugeicons/core-free-icons'
import { toast } from 'sonner'

type ClipboardButtonProps = ButtonProps & {
  onCopy?: (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => string | void | Promise<string | void>
}

export const ClipboardButton = ({
  size = 'icon-sm',
  variant = 'outline',
  children,
  onClick,
  onCopy,
  ...props
}: ClipboardButtonProps) => {
  const handleCopy = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  ) => {
    const text = await onCopy?.(e)

    if (typeof text !== 'string') return

    try {
      await navigator.clipboard.writeText(text)
      toast.success('Copiado para a área de transferência')
    } catch {
      toast.error('Não foi possível copiar o valor')
    }
  }

  return (
    <Button
      variant={variant}
      size={size}
      onClick={(e) => {
        onClick?.(e)
        handleCopy?.(e)
      }}
      {...props}
    >
      {children}
      <HugeiconsIcon
        icon={ClipboardCopyIcon}
        data-icon={children ? 'inline-end' : undefined}
        aria-hidden="true"
        className="text-primary"
      />
    </Button>
  )
}
