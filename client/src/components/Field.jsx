// A labelled form input that shows its own error message.
export default function Field({ label, name, error, hint, as = 'input', children, ...props }) {
  const Control = as;
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  return (
    <div className={`field ${error ? 'field-invalid' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <Control id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props}>
        {children}
      </Control>
      {error ? (
        <span className="field-error" id={`${name}-error`}>
          {error}
        </span>
      ) : hint ? (
        <span className="field-hint" id={`${name}-hint`}>
          {hint}
        </span>
      ) : null}
    </div>
  );
}
