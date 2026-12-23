// Turns the API's [{ field, message }] list into { field: message } for forms.
export function toFieldErrors(err) {
  const map = {};
  (err?.errors || []).forEach(({ field, message }) => {
    if (!map[field]) map[field] = message;
  });
  return map;
}
