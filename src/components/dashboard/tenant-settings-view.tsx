"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Save,
  Building,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Percent,
  Clock,
  ShieldCheck,
  Hospital,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTenantSettingsQuery } from "@/hooks/query/operations";
import { useUpdateTenantSettingsMutation } from "@/hooks/mutation/operations";

export function TenantSettingsView() {
  const { data: settings, isLoading } = useTenantSettingsQuery();
  const updateMutation = useUpdateTenantSettingsMutation();

  const [form, setForm] = useState({
    facilityName: "",
    tagline: "",
    email: "",
    phone: "",
    address: "",
    currency: "NGN (₦)",
    taxRatePercent: 7.5,
    timezone: "Africa/Lagos (GMT+1)",
    emergencyHotline: "+234 800 911 0000",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        facilityName: settings.facilityName || "",
        tagline: settings.tagline || "",
        email: settings.email || "",
        phone: settings.phone || "",
        address: settings.address || "",
        currency: settings.currency || "NGN (₦)",
        taxRatePercent: settings.taxRatePercent || 7.5,
        timezone: settings.timezone || "Africa/Lagos (GMT+1)",
        emergencyHotline: settings.emergencyHotline || "+234 800 911 0000",
      });
    }
  }, [settings]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updateMutation.mutate({
      ...form,
      taxRatePercent: Number(form.taxRatePercent) || 0,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Settings className="h-6 w-6 text-primary" />
            Hospital & Facility Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure hospital branding, emergency contact endpoints, financial currencies, and localization.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hospital Identity */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Hospital className="h-5 w-5 text-primary" />
              Hospital Identity & Branding
            </CardTitle>
            <CardDescription>
              Legal name, motto, and emergency dispatch hotline displayed across medical invoices and patient discharge summaries.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="facilityName">Hospital / Health System Name</Label>
                <Input
                  id="facilityName"
                  value={form.facilityName}
                  onChange={(e) => setForm({ ...form, facilityName: e.target.value })}
                  placeholder="e.g. VitalCore Specialist Hospital"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emergencyHotline">24/7 Emergency Dispatch Hotline</Label>
                <Input
                  id="emergencyHotline"
                  value={form.emergencyHotline}
                  onChange={(e) => setForm({ ...form, emergencyHotline: e.target.value })}
                  placeholder="e.g. +234 800 911 0000"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tagline">Facility Tagline / Mission Statement</Label>
              <Input
                id="tagline"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                placeholder="e.g. Excellence in Tertiary Clinical Healthcare & Patient Recovery"
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact & Location */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Building className="h-5 w-5 text-primary" />
              Official Communications & Physical Address
            </CardTitle>
            <CardDescription>
              Registered contact details used in automated SMS alerts, referral transfer summaries, and HMO correspondence.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Official Hospital Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="info@vitalcore.health"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Reception Phone Number</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+234 1 800 84825"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Full Physical Address</Label>
              <Textarea
                id="address"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="e.g. Plot 12, Healthcare Boulevard, Victoria Island, Lagos, Nigeria"
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Financial & Localization */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Currency & Regional Preferences
            </CardTitle>
            <CardDescription>
              Base billing currency, statutory VAT/tax percentage on private consumables, and timezone.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="currency">Base Currency</Label>
                <Select
                  value={form.currency}
                  onValueChange={(val) => setForm({ ...form, currency: val })}
                >
                  <SelectTrigger id="currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NGN (₦)">Nigerian Naira (NGN - ₦)</SelectItem>
                    <SelectItem value="USD ($)">US Dollar (USD - $)</SelectItem>
                    <SelectItem value="GBP (£)">British Pound (GBP - £)</SelectItem>
                    <SelectItem value="EUR (€)">Euro (EUR - €)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="taxRate">VAT / Service Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  step="0.1"
                  value={form.taxRatePercent}
                  onChange={(e) => setForm({ ...form, taxRatePercent: Number(e.target.value) })}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="timezone">Hospital Timezone</Label>
                <Select
                  value={form.timezone}
                  onValueChange={(val) => setForm({ ...form, timezone: val })}
                >
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Africa/Lagos (GMT+1)">Africa/Lagos (GMT+1)</SelectItem>
                    <SelectItem value="UTC (GMT+0)">UTC (GMT+0)</SelectItem>
                    <SelectItem value="America/New_York (EST)">America/New York (EST)</SelectItem>
                    <SelectItem value="Europe/London (BST)">Europe/London (BST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={updateMutation.isPending} className="gap-2 px-6">
            <Save className="h-4 w-4" />
            {updateMutation.isPending ? "Saving..." : "Save Hospital Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
