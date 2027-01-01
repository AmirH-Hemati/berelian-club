import { Badge } from "@repo/ui";

type Props<T extends Record<string, { label: string }>> = {
  types: T;
  type: keyof T;
};
export default function Typebadge<T extends Record<string, { label: string }>>({
  types,
  type,
}: Props<T>) {
  const { label } = types[type];
  return (
    <Badge
      variant="secondary"
      className="rounded-full px-2.5 py-1 text-[11px] font-medium"
    >
      {label}
    </Badge>
  );
}
