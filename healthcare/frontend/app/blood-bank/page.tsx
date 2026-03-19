'use client';

import { useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Droplet, 
  Users, 
  Calendar, 
  Package, 
  FileText, 
  Activity,
  AlertCircle,
  TrendingUp
} from 'lucide-react';

export default function BloodBankPage() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Droplet className="h-8 w-8 text-red-600" />
            Blood Bank Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage donors, donations, inventory, and blood requests
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="donors" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Donors</span>
            </TabsTrigger>
            <TabsTrigger value="donations" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Donations</span>
            </TabsTrigger>
            <TabsTrigger value="inventory" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Inventory</span>
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Requests</span>
            </TabsTrigger>
            <TabsTrigger value="transfusions" className="flex items-center gap-2">
              <Droplet className="h-4 w-4" />
              <span className="hidden sm:inline">Transfusions</span>
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-4">
            <DashboardTab />
          </TabsContent>

          {/* Donors Tab */}
          <TabsContent value="donors" className="space-y-4">
            <DonorsTab />
          </TabsContent>

          {/* Donations Tab */}
          <TabsContent value="donations" className="space-y-4">
            <DonationsTab />
          </TabsContent>

          {/* Inventory Tab */}
          <TabsContent value="inventory" className="space-y-4">
            <InventoryTab />
          </TabsContent>

          {/* Requests Tab */}
          <TabsContent value="requests" className="space-y-4">
            <RequestsTab />
          </TabsContent>

          {/* Transfusions Tab */}
          <TabsContent value="transfusions" className="space-y-4">
            <TransfusionsTab />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

// Dashboard Tab Component
function DashboardTab() {
  const bloodTypes = [
    { type: 'O-', count: 12, color: 'bg-red-600', label: 'Universal Donor' },
    { type: 'O+', count: 25, color: 'bg-orange-600', label: 'Common' },
    { type: 'A-', count: 8, color: 'bg-blue-600', label: 'Rare' },
    { type: 'A+', count: 30, color: 'bg-blue-500', label: 'Common' },
    { type: 'B-', count: 5, color: 'bg-green-600', label: 'Rare' },
    { type: 'B+', count: 18, color: 'bg-green-500', label: 'Common' },
    { type: 'AB-', count: 3, color: 'bg-purple-600', label: 'Very Rare' },
    { type: 'AB+', count: 15, color: 'bg-pink-600', label: 'Universal Recipient' },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Units</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">116</div>
            <p className="text-xs text-muted-foreground">Available in inventory</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Donations</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Scheduled for today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Donors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">234</div>
            <p className="text-xs text-muted-foreground">Eligible donors</p>
          </CardContent>
        </Card>
      </div>

      {/* Blood Type Inventory */}
      <Card>
        <CardHeader>
          <CardTitle>Blood Inventory by Type</CardTitle>
          <CardDescription>Current stock levels for each blood type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            {bloodTypes.map((blood) => (
              <div
                key={blood.type}
                className="flex flex-col items-center justify-center p-4 border rounded-lg hover:shadow-md transition-shadow"
              >
                <div className={`w-16 h-16 rounded-full ${blood.color} flex items-center justify-center text-white text-xl font-bold mb-2`}>
                  {blood.type}
                </div>
                <div className="text-2xl font-bold">{blood.count} units</div>
                <div className="text-xs text-muted-foreground">{blood.label}</div>
                {blood.count < 10 && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-amber-600">
                    <AlertCircle className="h-3 w-3" />
                    Low Stock
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="text-amber-900 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• AB- : Only 3 units remaining</li>
              <li>• B- : Only 5 units remaining</li>
              <li>• A- : Only 8 units remaining</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-900 flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Expiring Soon
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>• 2 units of O+ expiring in 3 days</li>
              <li>• 1 unit of A+ expiring in 5 days</li>
              <li>• 3 units of B+ expiring in 7 days</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Donors Tab Component
function DonorsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Blood Donors Management</CardTitle>
        <CardDescription>Register and manage blood donors</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Donor Management</p>
          <p className="text-sm mt-2">Register donors, track eligibility, and manage donor records</p>
          <p className="text-xs mt-4 text-amber-600">Coming soon - Full donor management system</p>
        </div>
      </CardContent>
    </Card>
  );
}

// Donations Tab Component
function DonationsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Blood Donations</CardTitle>
        <CardDescription>Schedule and record blood donations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Donation Management</p>
          <p className="text-sm mt-2">Schedule donations, record collections, and track donation history</p>
          <p className="text-xs mt-4 text-amber-600">Coming soon - Donation scheduling and tracking</p>
        </div>
      </CardContent>
    </Card>
  );
}

// Inventory Tab Component
function InventoryTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Blood Inventory</CardTitle>
        <CardDescription>Manage blood units and track expiry</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Inventory Management</p>
          <p className="text-sm mt-2">Track blood units, monitor expiry dates, and manage stock levels</p>
          <p className="text-xs mt-4 text-amber-600">Coming soon - Complete inventory system</p>
        </div>
      </CardContent>
    </Card>
  );
}

// Requests Tab Component
function RequestsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Blood Requests</CardTitle>
        <CardDescription>Manage blood requests from doctors</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Request Management</p>
          <p className="text-sm mt-2">Process blood requests, approve allocations, and track fulfillment</p>
          <p className="text-xs mt-4 text-amber-600">Coming soon - Request processing system</p>
        </div>
      </CardContent>
    </Card>
  );
}

// Transfusions Tab Component
function TransfusionsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Blood Transfusions</CardTitle>
        <CardDescription>Record and track blood transfusions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground">
          <Droplet className="h-16 w-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">Transfusion Records</p>
          <p className="text-sm mt-2">Record transfusions, monitor reactions, and maintain patient history</p>
          <p className="text-xs mt-4 text-amber-600">Coming soon - Transfusion tracking system</p>
        </div>
      </CardContent>
    </Card>
  );
}
