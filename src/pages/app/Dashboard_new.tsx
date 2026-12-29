import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { mockClaims, mockPolicies } from "@/mock/data";
import DashboardLayout from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Plus,
  ArrowRight,
} from "lucide-react";

const statusConfig = {
  processing: { color: "bg-blue-50 text-blue-700", icon: Clock, label: "Processing" },
  approved: { color: "bg-green-50 text-green-700", icon: CheckCircle2, label: "Approved" },
  denied: { color: "bg-red-50 text-red-700", icon: AlertCircle, label: "Denied" },
  submitted: { color: "bg-yellow-50 text-yellow-700", icon: FileText, label: "Submitted" },
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Get active claims
  const activeClaims = mockClaims.filter((c) => c.status !== "settled");
  const activeClaim = activeClaims[0];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome section */}
        <div className="bg-gradient-to-r from-primary to-accent rounded-2xl p-8 md:p-12 text-white">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-2">
            Welcome back, {user?.name?.split(" ")[0]}!
          </h1>
          <p className="text-white/90 mb-6">Your insurance claims simplified</p>
          <Button
            size="lg"
            className="bg-white text-primary hover:bg-white/90"
            onClick={() => navigate("/new-claim")}
          >
            <Plus className="w-5 h-5 mr-2" />
            New Claim
          </Button>
        </div>

        {/* Active claim card */}
        {activeClaim && (
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-4">Active Claim</h2>
            <Card className="border-primary/10 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{activeClaim.claimNumber}</CardTitle>
                    <CardDescription>
                      {new Date(activeClaim.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <Badge className={statusConfig[activeClaim.status]?.color}>
                    {statusConfig[activeClaim.status]?.label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Claim Amount</p>
                    <p className="text-2xl font-bold text-primary">
                      ₹{activeClaim.repairEstimate?.totalEstimate.toLocaleString() || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Progress</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-secondary rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{
                            width: `${
                              (activeClaim.timelineEvents.filter((e) => e.status === "completed").length /
                                activeClaim.timelineEvents.length) *
                              100
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium">{Math.round((activeClaim.timelineEvents.filter((e) => e.status === "completed").length / activeClaim.timelineEvents.length) * 100)}%</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Est. Settlement</p>
                    <p className="text-lg font-semibold">
                      {activeClaim.timelineEvents[activeClaim.timelineEvents.length - 1]?.timestamp || "In progress"}
                    </p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate(`/claim/${activeClaim.id}`)}
                >
                  View Details
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recent claims */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-foreground">Claim History</h2>
            <Button variant="ghost" onClick={() => navigate("/app/history")}>
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {mockClaims.slice(0, 2).map((claim) => (
              <Card
                key={claim.id}
                className="cursor-pointer border-primary/5 hover:border-primary/20 transition-colors"
                onClick={() => navigate(`/claim/${claim.id}`)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">{claim.claimNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {claim.incidentDetails.incidentType} • {new Date(claim.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-foreground">
                      ₹{(claim.decision?.approvedAmount || 0).toLocaleString()}
                    </div>
                    <Badge variant="outline" className="mt-1">
                      {claim.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { icon: FileText, title: "Download Docs", desc: "Get claim documents" },
              { icon: Clock, title: "Track Status", desc: "Real-time updates" },
              { icon: AlertCircle, title: "Contact Support", desc: "24/7 assistance" },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Card key={action.title} className="cursor-pointer hover:border-primary/30 transition-colors">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <Icon className="w-8 h-8 text-primary mb-3" />
                    <p className="font-semibold text-foreground mb-1">{action.title}</p>
                    <p className="text-sm text-muted-foreground">{action.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
