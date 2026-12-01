export function renderSmsTemplate(
  content: string,
  variables: Record<string, string>,
): string {
  return content.replace(
    /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,
    (match, key: string) => {
      return variables[key] ?? match;
    },
  );
}
