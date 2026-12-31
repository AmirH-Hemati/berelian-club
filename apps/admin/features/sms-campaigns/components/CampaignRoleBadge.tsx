import { Badge } from "@repo/ui";

const roleLabels: Record<string, string> = {
  investor: "سرمایه‌گذار",
  admin: "ادمین",
  consultant: "مشاور",
  reception: "پذیرش",
};

export function CampaignRoleBadge({ role }: { role?: string | null }) {
  return (
    <Badge variant="outline" className="whitespace-nowrap">
      {role ? (roleLabels[role] ?? role) : "نامشخص"}
    </Badge>
  );
}
