interface ErrorAlertProps {
  readonly message: string | null
}

export function ErrorAlert({ message }: ErrorAlertProps) {
  if (message === null) {
    return null
  }
  return (
    <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
      {message}
    </p>
  )
}
