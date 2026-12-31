import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui";

interface PersonInfoProps {
  firstName?: string;
  lastName?: string;
  photo?: string;
  subtitle?: string;
  fallbackName?: string;
}

export default function PersonInfo({
  firstName,
  lastName,
  photo,
  subtitle,
  fallbackName = "نامشخص",
}: PersonInfoProps) {
  const fullName =
    [firstName, lastName].filter(Boolean).join(" ") || fallbackName;

  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}` || "?";

  const imageUrl = photo
    ? `${process.env.NEXT_PUBLIC_API_URL}/images/users/${photo}`
    : undefined;

  return (
    <div className="flex min-w-0 items-center gap-3 md:min-w-36">
      {/* Avatar - Desktop Only */}
      <Avatar className="relative hidden size-10 shrink-0 rounded-xl border border-border/70 bg-background md:flex">
        <AvatarImage src={imageUrl} alt={fullName} />

        <AvatarFallback className="rounded-xl bg-primary/10 text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>

      {/* Person Information */}
      <div className="min-w-0">
        <p className="truncate text-200 font-semibold text-foreground">
          {fullName}
        </p>

        {subtitle && (
          <p className="mt-1 hidden text-100 text-muted-foreground md:block">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
