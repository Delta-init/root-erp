"use client";

import { useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import { Bell, Shield, Globe, Database } from "lucide-react";
import Button from "@/components/ui/Button";

interface SettingSection {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  settings: Array<{
    label: string;
    description: string;
    type: "toggle" | "input" | "select";
    key: string;
    value?: boolean | string;
    options?: string[];
  }>;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    slackAlerts: false,
    maintenanceMode: false,
    twoFactorRequired: true,
    sessionTimeout: "30",
    timezone: "UTC",
    apiRateLimit: "1000",
    backupFrequency: "daily",
  });
  const [saved, setSaved] = useState(false);

  const sections: SettingSection[] = [
    {
      title: "Notifications",
      description: "Configure how you receive alerts and notifications",
      icon: Bell,
      settings: [
        {
          label: "Email Notifications",
          description: "Receive email alerts for critical events",
          type: "toggle",
          key: "emailNotifications",
          value: settings.emailNotifications,
        },
        {
          label: "Slack Alerts",
          description: "Send alerts to a Slack channel",
          type: "toggle",
          key: "slackAlerts",
          value: settings.slackAlerts,
        },
      ],
    },
    {
      title: "Security",
      description: "Manage security and authentication settings",
      icon: Shield,
      settings: [
        {
          label: "Two-Factor Authentication",
          description: "Require 2FA for all admin accounts",
          type: "toggle",
          key: "twoFactorRequired",
          value: settings.twoFactorRequired,
        },
        {
          label: "Maintenance Mode",
          description: "Put the platform in maintenance mode",
          type: "toggle",
          key: "maintenanceMode",
          value: settings.maintenanceMode,
        },
        {
          label: "Session Timeout (minutes)",
          description: "Auto-logout after inactivity",
          type: "input",
          key: "sessionTimeout",
          value: settings.sessionTimeout,
        },
      ],
    },
    {
      title: "System",
      description: "General system configuration",
      icon: Globe,
      settings: [
        {
          label: "Timezone",
          description: "Default timezone for the platform",
          type: "select",
          key: "timezone",
          value: settings.timezone,
          options: ["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Asia/Dubai"],
        },
        {
          label: "API Rate Limit (req/min)",
          description: "Maximum API requests per minute",
          type: "input",
          key: "apiRateLimit",
          value: settings.apiRateLimit,
        },
      ],
    },
    {
      title: "Data & Backup",
      description: "Configure data retention and backup settings",
      icon: Database,
      settings: [
        {
          label: "Backup Frequency",
          description: "How often to backup database",
          type: "select",
          key: "backupFrequency",
          value: settings.backupFrequency,
          options: ["hourly", "daily", "weekly"],
        },
      ],
    },
  ];

  const handleToggle = (key: string, checked: boolean) => {
    setSettings((prev) => ({ ...prev, [key]: checked }));
  };

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Settings</h2>
        <p className="text-text-muted text-sm mt-1">
          Configure Root ERP platform settings
        </p>
      </div>

      {sections.map((section) => {
        const Icon = section.icon;
        return (
          <div
            key={section.title}
            className="bg-bg-card border border-border rounded-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-6 py-4 border-b border-border">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-accent/10">
                <Icon className="h-4 w-4 text-accent" />
              </div>
              <div>
                <h3 className="text-text-primary font-semibold">
                  {section.title}
                </h3>
                <p className="text-text-muted text-xs">{section.description}</p>
              </div>
            </div>
            <div className="divide-y divide-border/50">
              {section.settings.map((setting) => (
                <div
                  key={setting.key}
                  className="flex items-center justify-between px-6 py-4"
                >
                  <div>
                    <p className="text-text-primary text-sm font-medium">
                      {setting.label}
                    </p>
                    <p className="text-text-muted text-xs mt-0.5">
                      {setting.description}
                    </p>
                  </div>
                  <div className="ml-4 shrink-0">
                    {setting.type === "toggle" && (
                      <Switch.Root
                        checked={setting.value as boolean}
                        onCheckedChange={(checked) =>
                          handleToggle(setting.key, checked)
                        }
                        className="relative inline-flex h-6 w-11 items-center rounded-full bg-border data-[state=checked]:bg-accent transition-colors focus:outline-none focus:ring-2 focus:ring-accent/50"
                      >
                        <Switch.Thumb className="block h-4 w-4 rounded-full bg-white shadow-sm translate-x-1 data-[state=checked]:translate-x-6 transition-transform" />
                      </Switch.Root>
                    )}
                    {setting.type === "input" && (
                      <input
                        type="text"
                        value={setting.value as string}
                        onChange={(e) =>
                          handleChange(setting.key, e.target.value)
                        }
                        className="w-28 bg-bg border border-border rounded-lg px-3 py-1.5 text-text-primary text-sm text-right focus:outline-none focus:ring-2 focus:ring-accent/50"
                      />
                    )}
                    {setting.type === "select" && (
                      <select
                        value={setting.value as string}
                        onChange={(e) =>
                          handleChange(setting.key, e.target.value)
                        }
                        className="bg-bg border border-border rounded-lg px-3 py-1.5 text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                      >
                        {setting.options?.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      <div className="flex items-center gap-4">
        <Button onClick={handleSave} size="lg">
          Save Changes
        </Button>
        {saved && (
          <p className="text-green-400 text-sm">Settings saved successfully!</p>
        )}
      </div>
    </div>
  );
}
