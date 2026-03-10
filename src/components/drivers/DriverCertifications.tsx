import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Award, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import type { Driver } from "@/types";

const mockCerts = (d: Driver) => {
  const seed = d.id.charCodeAt(0);
  const now = Date.now();
  const day = 86400000;

  return [
    {
      name: "CDL Class A",
      expiresAt: new Date(now + (60 + (seed % 300)) * day).toISOString(),
    },
    {
      name: "Medical Card",
      expiresAt: new Date(now + (-10 + (seed % 120)) * day).toISOString(),
    },
    {
      name: seed % 3 === 0 ? "HazMat" : seed % 3 === 1 ? "Tanker" : "Doubles/Triples",
      expiresAt: new Date(now + (20 + (seed % 200)) * day).toISOString(),
    },
  ];
};

const getExpiryStatus = (dateStr: string) => {
  const days = Math.floor((new Date(dateStr).getTime() - Date.now()) / 86400000);
  if (days < 0) return { label: `Expired ${Math.abs(days)}d ago`, color: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertTriangle };
  if (days < 30) return { label: `${days}d left`, color: "bg-warning/10 text-warning border-warning/20", icon: Clock };
  return { label: "Valid", color: "bg-success/10 text-success border-success/20", icon: CheckCircle2 };
};

interface Props { drivers: Driver[] }

const DriverCertifications = ({ drivers }: Props) => {
  const items = useMemo(() => drivers.slice(0, 6).map((d) => ({ driver: d, certs: mockCerts(d) })), [drivers]);

  if (items.length === 0) return null;

  return (
    <div>
      <h3 className="font-display font-bold text-section-title mb-3 flex items-center gap-2">
        <Award className="h-4 w-4 text-primary" /> Certifications & Endorsements
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map(({ driver: d, certs }) => (
          <motion.div key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="p-4 space-y-2.5">
                <p className="font-medium text-sm truncate">{d.full_name}</p>
                {certs.map((cert) => {
                  const status = getExpiryStatus(cert.expiresAt);
                  const Icon = status.icon;
                  return (
                    <div key={cert.name} className="flex items-center justify-between text-xs p-2 rounded-lg bg-muted/50">
                      <span className="font-medium">{cert.name}</span>
                      <Badge variant="outline" className={cn("text-[10px] gap-1", status.color)}>
                        <Icon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default DriverCertifications;
