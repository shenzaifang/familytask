/**
 * 错误提示组件
 */

interface ErrorMessageProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorMessage({ message, onDismiss }: ErrorMessageProps): React.ReactElement {
  return (
    <div className="error-message">
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          className="error-dismiss"
          onClick={onDismiss}
          aria-label="关闭"
        >
          ×
        </button>
      )}
    </div>
  );
}
