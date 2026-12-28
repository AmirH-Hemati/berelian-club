import { Badge } from "@repo/ui";

const typesMap = {
  renew_contract: {
    label: "تمدید قرارداد",
  },
  increase_capital: {
    label: "افزایش سرمایه",
  },
  decrease_capital: {
    label: "کاهش سرمایه",
  },
  cancel_contract: {
    label: "لغو قرارداد",
  },
};

type Props = {
  type: keyof typeof typesMap;
};

export default function Typebadge({ type }: Props) {
  const { label } = typesMap[type];

  return (
    <Badge
      variant="secondary"
      className="rounded-full px-2.5 py-1 text-[11px] font-medium"
    >
      {label}
    </Badge>
  );
}
