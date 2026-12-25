"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui";

import { SmsMessageEditor } from "./sms-message-editor";

import type {
  SmsDefaultSettings as SmsDefaultSettingsType,
  SmsTemplate,
} from "../types/contract.types";

interface Props {
  value: SmsDefaultSettingsType;

  onChange: (value: SmsDefaultSettingsType) => void;

  templates: SmsTemplate[];

  templatesLoading?: boolean;
}

export function SmsDefaultSettings({
  value,
  onChange,
  templates,
  templatesLoading,
}: Props) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">پیامک پیش‌فرض سرمایه گذاران</CardTitle>
        </CardHeader>

        <CardContent>
          <SmsMessageEditor
            value={value.member}
            templates={templates}
            templatesLoading={templatesLoading}
            onChange={(member) =>
              onChange({
                ...value,
                member,
              })
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            پیامک پیش‌فرض گیرندگان اضافه
          </CardTitle>
        </CardHeader>

        <CardContent>
          <SmsMessageEditor
            value={value.extra}
            templates={templates}
            templatesLoading={templatesLoading}
            onChange={(extra) =>
              onChange({
                ...value,
                extra,
              })
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
