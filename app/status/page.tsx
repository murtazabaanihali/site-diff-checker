"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Database,
  Brain,
  Settings,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface StatusCheck {
  status: "healthy" | "error" | "degraded";
  message: string;
}

interface StatusResponse {
  status: "healthy" | "error" | "degraded";
  timestamp: string;
  checks: {
    database: StatusCheck;
    llm: StatusCheck;
    environment: StatusCheck;
  };
}

export default function StatusPage() {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStatus = async () => {
    try {
      const response = await fetch("/api/status");
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      console.error("Failed to fetch status:", error);
      setStatus({
        status: "error",
        timestamp: new Date().toISOString(),
        checks: {
          database: { status: "error", message: "Failed to check database" },
          llm: { status: "error", message: "Failed to check LLM" },
          environment: {
            status: "error",
            message: "Failed to check environment",
          },
        },
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchStatus();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "healthy":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "error":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "degraded":
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      healthy: "default" as const,
      error: "destructive" as const,
      degraded: "secondary" as const,
    };
    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  const getOverallStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "text-green-600";
      case "error":
        return "text-red-600";
      case "degraded":
        return "text-yellow-600";
      default:
        return "text-gray-600";
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">System Status</h1>
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="grid gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold mb-4">Unable to load status</h1>
          <Button onClick={fetchStatus}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">System Status</h1>
            <p className="text-muted-foreground">
              Monitor the health of backend services and connections
            </p>
          </div>
          <Button onClick={handleRefresh} disabled={refreshing}>
            {refreshing ? (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
        </div>

        {/* Overall Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Overall System Status</CardTitle>
              <div className="flex items-center space-x-2">
                {getStatusIcon(status.status)}
                <span
                  className={`font-semibold ${getOverallStatusColor(status.status)}`}
                >
                  {status.status.toUpperCase()}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              Last checked: {new Date(status.timestamp).toLocaleString()}
            </div>
          </CardContent>
        </Card>

        {/* Individual Service Status */}
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Database className="h-5 w-5" />
                <CardTitle>Database Connection</CardTitle>
                {getStatusBadge(status.checks.database.status)}
              </div>
              <CardDescription>
                Neon PostgreSQL database connection and query health
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                {getStatusIcon(status.checks.database.status)}
                <span className="text-sm">
                  {status.checks.database.message}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Brain className="h-5 w-5" />
                <CardTitle>LLM Service</CardTitle>
                {getStatusBadge(status.checks.llm.status)}
              </div>
              <CardDescription>
                OpenRouter AI API connection and model availability
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                {getStatusIcon(status.checks.llm.status)}
                <span className="text-sm">{status.checks.llm.message}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Settings className="h-5 w-5" />
                <CardTitle>Environment Configuration</CardTitle>
                {getStatusBadge(status.checks.environment.status)}
              </div>
              <CardDescription>
                Required environment variables and configuration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                {getStatusIcon(status.checks.environment.status)}
                <span className="text-sm">
                  {status.checks.environment.message}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Legend */}
        <Card>
          <CardHeader>
            <CardTitle>Status Legend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium">Healthy</span>
                <span className="text-xs text-muted-foreground">
                  - Service is operating normally
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <span className="text-sm font-medium">Degraded</span>
                <span className="text-xs text-muted-foreground">
                  - Service has issues but is functional
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <XCircle className="h-5 w-5 text-red-600" />
                <span className="text-sm font-medium">Error</span>
                <span className="text-xs text-muted-foreground">
                  - Service is unavailable or has critical issues
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
