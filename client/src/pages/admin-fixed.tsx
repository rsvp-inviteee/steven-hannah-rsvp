import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Download, Trash2, Check, X, LogOut, Plus, Home, Users, UserPlus, Calendar, MapPin, Edit3, GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import { insertGuestSchema } from "@shared/schema";
import { Link } from "wouter";

interface Guest {
  id: number;
  firstName: string;
  lastName: string;
  entourageRoleId: number | null;
  allowedPlusGuests: number;
  attendance: string | null;
  personalMessage: string | null;
  submittedAt: string | null;
  plusGuests: Array<{ name: string; relation: string }>;
}

interface GuestbookMessage {
  id: number;
  name: string;
  relationship: string;
  message: string;
  isApproved: boolean;
  submittedAt: string;
}

interface Stats {
  totalGuests: number;
  pendingRSVPs: number;
  confirmed: number;
  declined: number;
  totalPlusGuests: number;
  totalRSVPs: number;
}

interface GuestbookStats {
  totalMessages: number;
  pendingApproval: number;
  approved: number;
}

interface EntourageRole {
  id: number;
  name: string;
  displayOrder: number;
  createdAt: string;
}

interface EntourageWithMembers extends EntourageRole {
  members: Guest[];
}

interface Table {
  id: number;
  name: string;
  capacity: number;
  isVip: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SeatingArrangement {
  id: number;
  guestId: number;
  tableId: number;
  seatPosition: string | null;
  createdAt: string;
  updatedAt: string;
  guest: Guest;
  table: Table;
}

export default function AdminFixed() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleOrder, setNewRoleOrder] = useState(0);
  const [editingRole, setEditingRole] = useState<{id: number, name: string, displayOrder: number} | null>(null);

  // Table management state
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [isTableDialogOpen, setIsTableDialogOpen] = useState(false);
  const [selectedGuestId, setSelectedGuestId] = useState<string>("");
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [selectedSeat, setSelectedSeat] = useState<string>("");

  // Table form
  const tableForm = useForm<z.infer<typeof insertTableSchema>>({
    resolver: zodResolver(insertTableSchema),
    defaultValues: {
      name: "",
      capacity: 8,
      isVip: false,
    },
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      const response = await apiRequest("POST", "/api/admin/login", credentials);
      return response.json();
    },
    onSuccess: () => {
      setIsLoggedIn(true);
      toast({
        title: "Success!",
        description: "Login successful!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Invalid credentials",
        variant: "destructive",
      });
    },
  });

  // Queries
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
    enabled: isLoggedIn,
  });

  const { data: guests = [], isLoading: guestsLoading } = useQuery<Guest[]>({
    queryKey: ["/api/admin/guests"],
    enabled: isLoggedIn,
  });

  const { data: guestbookMessages = [], isLoading: messagesLoading } = useQuery<GuestbookMessage[]>({
    queryKey: ["/api/admin/guestbook"],
    enabled: isLoggedIn,
  });

  const { data: guestbookStats, isLoading: guestbookStatsLoading } = useQuery<GuestbookStats>({
    queryKey: ["/api/admin/guestbook/stats"],
    enabled: isLoggedIn,
  });

  const { data: entourageRoles = [], isLoading: entourageRolesLoading } = useQuery<EntourageRole[]>({
    queryKey: ["/api/admin/entourage/roles"],
    enabled: isLoggedIn,
  });

  const { data: entourage = [], isLoading: entourageLoading } = useQuery<EntourageWithMembers[]>({
    queryKey: ["/api/admin/entourage"],
    enabled: isLoggedIn,
  });

  const { data: seatingArrangements = [], isLoading: seatingLoading } = useQuery<SeatingArrangement[]>({
    queryKey: ["/api/admin/seating"],
    enabled: isLoggedIn,
  });

  const { data: tables = [], isLoading: tablesLoading } = useQuery<Table[]>({
    queryKey: ["/api/admin/tables"],
    enabled: isLoggedIn,
  });

  // Mutations
  const deleteGuestMutation = useMutation({
    mutationFn: async (guestId: number) => {
      const response = await apiRequest("DELETE", `/api/admin/guests/${guestId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success!",
        description: "Guest deleted successfully",
      });
    },
  });

  const approveMessageMutation = useMutation({
    mutationFn: async (messageId: number) => {
      const response = await apiRequest("PUT", `/api/admin/guestbook/${messageId}/approve`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guestbook"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guestbook/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/guestbook"] });
      toast({
        title: "Success!",
        description: "Message approved successfully",
      });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (messageId: number) => {
      const response = await apiRequest("DELETE", `/api/admin/guestbook/${messageId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guestbook"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guestbook/stats"] });
      toast({
        title: "Success!",
        description: "Message deleted successfully",
        variant: "default",
      });
    },
  });

  // Add Guest Form Setup
  const addGuestForm = useForm<z.infer<typeof insertGuestSchema>>({
    resolver: zodResolver(insertGuestSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      entourageRoleId: null,
      allowedPlusGuests: 0,
    },
  });

  // Table management mutations
  const createTableMutation = useMutation({
    mutationFn: async (table: z.infer<typeof insertTableSchema>) => {
      const response = await apiRequest("POST", "/api/admin/tables", table);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tables"] });
      tableForm.reset();
      toast({
        title: "Success!",
        description: "Table created successfully",
      });
    },
  });

  const updateTableMutation = useMutation({
    mutationFn: async ({ id, ...tableData }: { id: number } & z.infer<typeof insertTableSchema>) => {
      const response = await apiRequest("PUT", `/api/admin/tables/${id}`, tableData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tables"] });
      setEditingTable(null);
      tableForm.reset();
      toast({
        title: "Success!",
        description: "Table updated successfully",
      });
    },
  });

  const deleteTableMutation = useMutation({
    mutationFn: async (tableId: number) => {
      const response = await apiRequest("DELETE", `/api/admin/tables/${tableId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/tables"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seating"] });
      toast({
        title: "Success!",
        description: "Table deleted successfully",
      });
    },
  });

  const addGuestMutation = useMutation({
    mutationFn: async (guest: z.infer<typeof insertGuestSchema>) => {
      const response = await apiRequest("POST", "/api/admin/guests", guest);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/entourage"] });
      addGuestForm.reset();
      toast({
        title: "Success!",
        description: "Guest added successfully",
      });
    },
  });

  const updateGuestMutation = useMutation({
    mutationFn: async ({ id, guest }: { id: number; guest: Partial<z.infer<typeof insertGuestSchema>> }) => {
      const response = await apiRequest("PUT", `/api/admin/guests/${id}`, guest);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/entourage"] });
      toast({
        title: "Success!",
        description: "Guest updated successfully",
      });
    },
  });

  // Entourage mutations
  const createRoleMutation = useMutation({
    mutationFn: async (role: z.infer<typeof insertEntourageRoleSchema>) => {
      const response = await apiRequest("POST", "/api/admin/entourage/roles", role);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/entourage/roles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/entourage"] });
      setNewRoleName("");
      setNewRoleOrder(0);
      toast({
        title: "Success!",
        description: "Role created successfully",
      });
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: async (roleId: number) => {
      const response = await apiRequest("DELETE", `/api/admin/entourage/roles/${roleId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/entourage/roles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/entourage"] });
      toast({
        title: "Success!",
        description: "Role deleted successfully",
      });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, ...roleData }: { id: number } & z.infer<typeof insertEntourageRoleSchema>) => {
      const response = await apiRequest("PUT", `/api/admin/entourage/roles/${id}`, roleData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/entourage/roles"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/entourage"] });
      setEditingRole(null);
      toast({
        title: "Success!",
        description: "Role updated successfully",
      });
    },
  });

  const createSeatingMutation = useMutation({
    mutationFn: async (data: { guestId: number, tableId: number, seatPosition?: string }) => {
      const arrangementData = insertSeatingArrangementSchema.parse(data);
      const response = await apiRequest("POST", "/api/admin/seating", arrangementData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seating"] });
      toast({
        title: "Success!",
        description: "Seating arrangement created!",
      });
    },
  });

  const deleteSeatingMutation = useMutation({
    mutationFn: async (arrangementId: number) => {
      const response = await apiRequest("DELETE", `/api/admin/seating/${arrangementId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/seating"] });
      toast({
        title: "Success!",
        description: "Seating arrangement deleted!",
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ username, password });
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
  };

  // Helper functions for table management
  const getTableCapacity = (tableId: number) => {
    const arrangements = seatingArrangements.filter((arr: any) => arr.tableId === tableId);
    let currentGuests = 0;

    arrangements.forEach((arr: any) => {
      currentGuests += 1; // Main guest
      if (arr.guest?.plusGuests) {
        currentGuests += arr.guest.plusGuests.length; // Plus guests
      }
    });

    const table = tables.find((t: any) => t.id === tableId);
    const capacity = table?.capacity || 0;

    return { currentGuests, capacity };
  };

  const handleEditTable = (table: Table) => {
    setEditingTable(table);
    tableForm.reset({
      name: table.name,
      capacity: table.capacity,
      isVip: table.isVip,
    });
  };

  const onSubmitTable = (data: z.infer<typeof insertTableSchema>) => {
    if (editingTable) {
      updateTableMutation.mutate({ id: editingTable.id, ...data });
    } else {
      createTableMutation.mutate(data);
    }
  };

  const handleExportCSV = async () => {
    try {
      const response = await fetch("/api/admin/export", {
        credentials: "include",
      });

      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = "wedding-rsvp-export.csv";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);

      toast({
        title: "Success!",
        description: "CSV export downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export CSV",
        variant: "destructive",
      });
    }
  };

  const filteredGuests = guests.filter(guest => {
    const matchesSearch = `${guest.firstName} ${guest.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === "all") return matchesSearch;
    if (statusFilter === "pending") return matchesSearch && !guest.attendance;
    if (statusFilter === "confirmed") return matchesSearch && guest.attendance === "attending";
    if (statusFilter === "declined") return matchesSearch && guest.attendance === "not_attending";

    return matchesSearch;
  });

  const getAttendanceStatus = (attendance: string | null) => {
    if (!attendance) return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">Pending</Badge>;
    if (attendance === "attending") return <Badge className="bg-green-500 text-white hover:bg-green-600">Attending</Badge>;
    return <Badge className="bg-red-500 text-white hover:bg-red-600">Declined</Badge>;
  };



  if (!isLoggedIn) {
    return (
      <div className="modern-grid-bg flex items-center justify-center">
        <motion.div
          className="modern-card p-8 rounded-xl max-w-md w-full mx-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-playfair text-3xl font-bold text-center mb-8 text-black">Admin Dashboard</h2>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <Label htmlFor="username" className="text-black font-medium">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder=""
                className="mt-2 bg-white border-2 border-black focus:border-gray-600 focus:ring-0 focus:outline-none shadow-lg shadow-gray-300/50 focus:shadow-xl focus:shadow-gray-400/60 transition-all duration-200"
                required
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-black font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=""
                className="mt-2 bg-white border-2 border-black focus:border-gray-600 focus:ring-0 focus:outline-none shadow-lg shadow-gray-300/50 focus:shadow-xl focus:shadow-gray-400/60 transition-all duration-200"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full bg-black text-white hover:bg-gray-800 shadow-lg transition-all duration-200 hover:shadow-xl"
            >
              {loginMutation.isPending ? "Logging in..." : "Login"}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <Link href="/">
              <Button
                variant="ghost"
                className="text-black hover:bg-gray-100"
              >
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="modern-grid-bg">
      {/* Header */}
      <header className="modern-card mx-4 mt-4 p-4 border-b border-gray-200">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="font-playfair text-2xl font-bold text-black">Wedding Admin Dashboard</h1>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button
                variant="ghost"
                className="text-black hover:bg-gray-100"
              >
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <Link href="/#rsvp">
              <Button
                variant="ghost"
                className="text-black hover:bg-gray-100"
              >
                <Users className="w-4 h-4 mr-2" />
                RSVP Section
              </Button>
            </Link>
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="text-black hover:bg-gray-100"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>
      <div className="container mx-auto p-6 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {statsLoading ? (
            <div className="col-span-full text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
            </div>
          ) : (
            <>
              <Card className="modern-card">
                <CardContent className="p-4">
                  <h3 className="text-sm font-medium text-gray-600">Total Guests</h3>
                  <p className="text-2xl font-bold text-black">{stats?.totalGuests || 0}</p>
                </CardContent>
              </Card>
              <Card className="modern-card">
                <CardContent className="p-4">
                  <h3 className="text-sm font-medium text-gray-600">Pending RSVPs</h3>
                  <p className="text-2xl font-bold text-yellow-600">{stats?.pendingRSVPs || 0}</p>
                </CardContent>
              </Card>
              <Card className="modern-card">
                <CardContent className="p-4">
                  <h3 className="text-sm font-medium text-gray-600">Confirmed</h3>
                  <p className="text-2xl font-bold text-green-600">{stats?.confirmed || 0}</p>
                </CardContent>
              </Card>
              <Card className="modern-card">
                <CardContent className="p-4">
                  <h3 className="text-sm font-medium text-gray-600">Declined</h3>
                  <p className="text-2xl font-bold text-red-600">{stats?.declined || 0}</p>
                </CardContent>
              </Card>
              <Card className="modern-card">
                <CardContent className="p-4">
                  <h3 className="text-sm font-medium text-gray-600">Plus Guests</h3>
                  <p className="text-2xl font-bold text-black">{stats?.totalPlusGuests || 0}</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Tabs */}
        <Card className="modern-card">
          <Tabs defaultValue="guests" className="w-full">
            <TabsList className="h-10 items-center justify-center rounded-md p-1 grid w-full grid-cols-5 bg-black border border-black text-white">
              <TabsTrigger value="guests" className="flex items-center gap-1 sm:gap-2">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Guest Management</span>
                <span className="sm:hidden">Guests</span>
              </TabsTrigger>
              <TabsTrigger value="entourage" className="flex items-center gap-1 sm:gap-2">
                <UserPlus className="w-4 h-4" />
                <span className="hidden sm:inline">Role Management</span>
                <span className="sm:hidden">Role</span>
              </TabsTrigger>
              <TabsTrigger value="tables" className="flex items-center gap-1 sm:gap-2">
                <MapPin className="w-4 h-4" />
                <span className="hidden sm:inline">Table & Seating Management</span>
                <span className="sm:hidden">Tables</span>
              </TabsTrigger>
              <TabsTrigger value="guestbook" className="flex items-center gap-1 sm:gap-2">
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">Guestbook Moderation</span>
                <span className="sm:hidden">Book</span>
              </TabsTrigger>
              <TabsTrigger value="export" className="flex items-center gap-1 sm:gap-2">
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export Data</span>
                <span className="sm:hidden">Export</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="guests">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Guest Management</CardTitle>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40 bg-white border-2 border-black">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Guests</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="declined">Declined</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Search guests..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64 bg-white border-2 border-black"
                  />
                </div>
              </CardHeader>

              {/* Add Guest Form */}
              <CardContent className="border-b mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <Plus className="w-5 h-5" />
                  <h3 className="text-lg font-semibold">Add New Guest</h3>
                </div>
                <Form {...addGuestForm}>
                  <form onSubmit={addGuestForm.handleSubmit((data) => addGuestMutation.mutate(data))}>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
                      <FormField
                        control={addGuestForm.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John" {...field} className="bg-white border-2 border-black" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={addGuestForm.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Smith" {...field} className="bg-white border-2 border-black" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={addGuestForm.control}
                        name="entourageRoleId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Entourage Role</FormLabel>
                            <FormControl>
                              <Select value={field.value?.toString() || "null"} onValueChange={(value) => field.onChange(value === "null" ? null : parseInt(value))}>
                                <SelectTrigger className="bg-white border-2 border-black">
                                  <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="null">No Role</SelectItem>
                                  {entourageRoles.map((role) => (
                                    <SelectItem key={role.id} value={role.id.toString()}>
                                      {role.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={addGuestForm.control}
                        name="allowedPlusGuests"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Plus Guests</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min="0" 
                                max="5" 
                                placeholder="0" 
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                className="bg-white border-2 border-black"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex items-end">
                        <Button
                          type="submit"
                          disabled={addGuestMutation.isPending}
                          className="w-full bg-black text-white hover:bg-gray-800"
                        >
                          {addGuestMutation.isPending ? "Adding..." : "Add Guest"}
                        </Button>
                      </div>
                    </div>
                  </form>
                </Form>
              </CardContent>
              <CardContent>
                {guestsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Plus Guests Details</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredGuests.map((guest) => (
                        <TableRow key={guest.id}>
                          <TableCell>{guest.firstName} {guest.lastName}</TableCell>
                          <TableCell>
                            <Select
                              value={guest.entourageRoleId?.toString() || "none"}
                              onValueChange={(value) => {
                                const roleId = value === "none" ? null : parseInt(value);
                                updateGuestMutation.mutate({
                                  id: guest.id,
                                  guest: { entourageRoleId: roleId }
                                });
                              }}
                            >
                              <SelectTrigger className="w-full bg-white border-2 border-black">
                                <SelectValue placeholder="Select role" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">No role</SelectItem>
                                {entourageRoles.map((role) => (
                                  <SelectItem key={role.id} value={role.id.toString()}>
                                    {role.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>{getAttendanceStatus(guest.attendance)}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="text-sm font-medium">
                                {guest.plusGuests.length}/{guest.allowedPlusGuests} guests
                              </div>
                              {guest.plusGuests.length > 0 && (
                                <div className="text-xs text-gray-600">
                                  {guest.plusGuests.map((plusGuest, index) => (
                                    <div key={index}>
                                      {plusGuest.name} ({plusGuest.relation})
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteGuestMutation.mutate(guest.id)}
                              disabled={deleteGuestMutation.isPending}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </TabsContent>

            <TabsContent value="entourage">
              <CardHeader>
                <CardTitle>Role Management</CardTitle>
                <p className="text-sm text-gray-600">
                  Roles are automatically assigned to guests when they're created. Manage entourage roles here.
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Create Role Section */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Create New Role</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label htmlFor="roleName">Role Name</Label>
                          <Input
                            id="roleName"
                            value={newRoleName}
                            onChange={(e) => setNewRoleName(e.target.value)}
                            placeholder="e.g., Best Man, Maid of Honor"
                            className="bg-white border-2 border-black"
                          />
                        </div>
                        <div>
                          <Label htmlFor="roleOrder">Display Order</Label>
                          <Input
                            id="roleOrder"
                            type="number"
                            value={newRoleOrder}
                            onChange={(e) => setNewRoleOrder(parseInt(e.target.value) || 0)}
                            placeholder="1, 2, 3..."
                            className="bg-white border-2 border-black"
                          />
                        </div>
                        <div className="flex items-end">
                          <Button
                            onClick={() => {
                              if (newRoleName.trim()) {
                                createRoleMutation.mutate({
                                  name: newRoleName.trim(),
                                  displayOrder: newRoleOrder
                                });
                                                            }
                            }}
                            disabled={!newRoleName.trim() || createRoleMutation.isPending}
                            className="w-full bg-black text-white hover:bg-gray-800"
                          >
                            {createRoleMutation.isPending ? "Creating..." : "Create Role"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Existing Roles */}
                  {entourageLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {entourage
                        .sort((a, b) => a.displayOrder - b.displayOrder)
                        .map((role) => (
                        <Card key={role.id}>
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                {editingRole?.id === role.id ? (
                                  <div className="space-y-2">
                                    <Input
                                      value={editingRole.name}
                                      onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                                      className="text-lg font-semibold bg-white border-2 border-black"
                                    />
                                    <div className="flex items-center gap-2">
                                      <Label className="text-sm">Display Order:</Label>
                                      <Input
                                        type="number"
                                        value={editingRole.displayOrder}
                                        onChange={(e) => setEditingRole({ ...editingRole, displayOrder: parseInt(e.target.value) || 0 })}
                                        className="w-20 bg-white border-2 border-black"
                                        min="0"
                                      />
                                    </div>
                                    <div className="flex gap-2">
                                      <Button
                                        size="sm"
                                        onClick={() => {
                                          updateRoleMutation.mutate({
                                            id: editingRole.id,
                                            name: editingRole.name,
                                            displayOrder: editingRole.displayOrder
                                          });
                                        }}
                                        disabled={updateRoleMutation.isPending}
                                      >
                                        <Check className="w-4 h-4" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setEditingRole(null)}
                                      >
                                        <X className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <div>
                                    <CardTitle className="text-lg">{role.name}</CardTitle>
                                    <p className="text-sm text-gray-600">Display Order: {role.displayOrder}</p>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                {!editingRole && (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => setEditingRole({ id: role.id, name: role.name, displayOrder: role.displayOrder })}
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </Button>
                                    <div className="flex flex-col gap-1">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                          updateRoleMutation.mutate({
                                            id: role.id,
                                            name: role.name,
                                            displayOrder: Math.max(0, role.displayOrder - 1)
                                          });
                                        }}
                                        disabled={updateRoleMutation.isPending}
                                        className="h-6 px-2"
                                      >
                                        <ArrowUp className="w-3 h-3" />
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                          updateRoleMutation.mutate({
                                            id: role.id,
                                            name: role.name,
                                            displayOrder: role.displayOrder + 1
                                          });
                                        }}
                                        disabled={updateRoleMutation.isPending}
                                        className="h-6 px-2"
                                      >
                                        <ArrowDown className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  </>
                                )}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => deleteRoleMutation.mutate(role.id)}
                                  disabled={deleteRoleMutation.isPending || editingRole?.id === role.id}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            {role.members.length > 0 ? (
                              <div className="space-y-2">
                                <p className="text-sm font-medium text-gray-700 mb-3">
                                  Members automatically assigned to {role.name}:
                                </p>
                                {role.members.map((member) => (
                                  <div
                                    key={member.id}
                                    className="flex items-center justify-between p-3 bg-white border rounded-lg"
                                  >
                                    <div>
                                      <p className="font-medium">
                                        {member.firstName} {member.lastName}
                                      </p>
                                      <p className="text-sm text-gray-600">
                                        {member.attendance === 'attending' ? 'Confirmed' : member.attendance === 'not_attending' ? 'Declined' : 'Pending RSVP'}
                                      </p>
                                    </div>
                                    <div className="text-sm text-gray-500">
                                      Auto-assigned
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-6 text-gray-500">
                                <p className="text-sm">No guests assigned to this role yet.</p>
                                <p className="text-xs mt-1">Roles are assigned automatically when creating guests.</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}

                      {entourage.length === 0 && (
                        <Card>
                          <CardContent className="p-8 text-center">
                            <p className="text-gray-500 mb-4">No entourage roles created yet</p>
                            <p className="text-sm text-gray-400">
                              Create roles like "Groomsmen", "Bridesmaids", "Best Man", etc.
                            </p>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </TabsContent>

            <TabsContent value="tables">
              <CardHeader>
                <CardTitle>Table & Seating Management</CardTitle>
                <p className="text-sm text-gray-600">
                  Create tables and assign guests to them. Each table shows current/max capacity including plus guests.
                </p>
              </CardHeader>
              <CardContent>
                {tablesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Create Table Form */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {editingTable ? "Edit Table" : "Create New Table"}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Form {...tableForm}>
                          <form onSubmit={tableForm.handleSubmit(onSubmitTable)} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <FormField
                                control={tableForm.control}
                                name="name"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Table Name</FormLabel>
                                    <FormControl>
                                      <Input placeholder="Head Table, Table 1, VIP Table..." {...field} className="bg-white border-2 border-black" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={tableForm.control}
                                name="capacity"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Capacity</FormLabel>
                                    <FormControl>
                                      <Input 
                                        type="number" 
                                        min="1" 
                                        placeholder="8"
                                        {...field} 
                                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                                        className="bg-white border-2 border-black"
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            <FormField
                              control={tableForm.control}
                              name="isVip"
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                  <div className="space-y-0.5">
                                    <FormLabel className="text-base">VIP Table</FormLabel>
                                    <FormDescription>
                                      VIP tables will appear first in the seating arrangement with special highlighting
                                    </FormDescription>
                                  </div>
                                  <FormControl>
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <div className="flex justify-end space-x-2">
                              {editingTable && (
                                <Button 
                                  type="button" 
                                  variant="outline" 
                                  onClick={() => {
                                    setEditingTable(null);
                                    tableForm.reset();
                                  }}
                                >
                                  Cancel
                                </Button>
                              )}
                              <Button 
                                type="submit" 
                                disabled={createTableMutation.isPending || updateTableMutation.isPending}
                                className="bg-black text-white hover:bg-gray-800"
                              >
                                {editingTable ? "Update Table" : "Create Table"}
                              </Button>
                            </div>
                          </form>
                        </Form>
                      </CardContent>
                    </Card>

                    {/* Tables with Guest Assignment */}
                    <div className="space-y-6">
                      {tables.map((table: Table) => {
                        const { currentGuests, capacity } = getTableCapacity(table.id);
                        const tableArrangements = seatingArrangements.filter((arr: SeatingArrangement) => arr.tableId === table.id);

                        return (
                          <Card key={table.id} className="border-2">
                            <CardHeader className="pb-4">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <CardTitle className="text-xl">{table.name}</CardTitle>
                                    {table.isVip && (
                                      <Badge className="bg-amber-100 text-amber-800 border-amber-300">
                                        ⭐ VIP
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-4 mt-2">
                                    <span className="text-sm font-medium">
                                      Capacity: {currentGuests}/{capacity}
                                    </span>
                                    <Badge variant={currentGuests >= capacity ? "destructive" : "secondary"}>
                                      {currentGuests >= capacity ? "Full" : "Available"}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex space-x-1">
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    onClick={() => handleEditTable(table)}
                                  >
                                    Edit
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    onClick={() => deleteTableMutation.mutate(table.id)}
                                    disabled={tableArrangements.length > 0}
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              {/* Guest Assignment Form */}
                              <div className="bg-gray-50 p-4 rounded-lg">
                                <h4 className="font-medium mb-3">Assign Guest to {table.name}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                  <div>
                                    <Label className="text-sm">Select Guest</Label>
                                    <select 
                                      className="w-full p-2 border-2 border-black rounded-md text-sm bg-white"
                                      value={selectedGuestId}
                                      onChange={(e) => setSelectedGuestId(e.target.value)}
                                    >
                                      <option value="">Choose a guest...</option>
                                      {guests
                                        .filter(guest => 
                                          guest.attendance === 'attending' && 
                                          !seatingArrangements.find(s => s.guestId === guest.id)
                                        )
                                        .map(guest => {
                                          const guestCount = 1 + (guest.plusGuests?.length || 0);
                                          const wouldExceed = currentGuests + guestCount > capacity;
                                          return (
                                            <option 
                                              key={guest.id} 
                                              value={guest.id.toString()}
                                              disabled={wouldExceed}
                                            >
                                              {guest.firstName} {guest.lastName}
                                              {guest.plusGuests && guest.plusGuests.length > 0 && ` (+${guest.plusGuests.length})`}
                                              {wouldExceed && " - Would exceed capacity"}
                                            </option>
                                          );
                                        })}
                                    </select>
                                  </div>
                                  <div>
                                    <Label className="text-sm">Seat Position (Optional)</Label>
                                    <Input
                                      placeholder="Seat 1, Left side..."
                                      value={selectedSeat}
                                      onChange={(e) => setSelectedSeat(e.target.value)}
                                      className="text-sm bg-white border-2 border-black"
                                    />
                                  </div>
                                  <div className="flex items-end">
                                    <Button
                                      onClick={() => {
                                        if (selectedGuestId) {
                                          createSeatingMutation.mutate({
                                            guestId: parseInt(selectedGuestId),
                                            tableId: table.id,
                                            seatPosition: selectedSeat || undefined
                                          });
                                          setSelectedGuestId("");
                                          setSelectedSeat("");
                                        }
                                      }}
                                      disabled={!selectedGuestId || createSeatingMutation.isPending}
                                      className="w-full bg-black text-white hover:bg-gray-800 text-sm"
                                    >
                                      {createSeatingMutation.isPending ? "Assigning..." : "Assign Seat"}
                                    </Button>
                                  </div>
                                </div>
                              </div>

                              {/* Assigned Guests List */}
                              {tableArrangements.length > 0 && (
                                <div className="space-y-2">
                                  <h4 className="text-sm font-medium">Assigned Guests ({tableArrangements.length}):</h4>
                                  <div className="space-y-3">
                                    {tableArrangements.map((arrangement: SeatingArrangement) => (
                                      <div key={arrangement.id} className="space-y-2">
                                        {/* Main Guest */}
                                        <div className="flex items-center justify-between p-3 bg-white border rounded">
                                          <div>
                                            <span className="font-medium">
                                              {arrangement.guest.firstName} {arrangement.guest.lastName}
                                            </span>
                                            {arrangement.seatPosition && (
                                              <span className="text-sm text-blue-600 ml-2">
                                                • {arrangement.seatPosition}
                                              </span>
                                            )}
                                          </div>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => deleteSeatingMutation.mutate(arrangement.id)}
                                            disabled={deleteSeatingMutation.isPending}
                                            className="text-red-600 hover:text-red-800"
                                          >
                                            <Trash2 className="h-3 w-3" />
                                          </Button>
                                        </div>

                                        {/* Plus Guests */}
                                        {arrangement.guest.plusGuests && arrangement.guest.plusGuests.length > 0 && (
                                          <div className="ml-6 space-y-1">
                                            {arrangement.guest.plusGuests.map((plusGuest: any, index: number) => (
                                              <div key={index} className="flex items-center p-2 bg-blue-50 border border-blue-200 rounded text-sm">
                                                <div>
                                                  <span className="font-medium text-blue-900">
                                                    {plusGuest.firstName} {plusGuest.lastName}
                                                  </span>
                                                  <span className="text-blue-600 ml-2">
                                                    ({plusGuest.relation} of {arrangement.guest.firstName})
                                                  </span>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>

                    {tables.length === 0 && (
                      <Card>
                        <CardContent className="p-8 text-center">
                          <p className="text-gray-500 mb-4">No tables created yet</p>
                          <p className="text-sm text-gray-400">
                            Create your first table to start assigning guests for the reception dinner.
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
              </CardContent>
            </TabsContent>

            <TabsContent value="seating">
              <CardHeader>
                <CardTitle>Seating Management</CardTitle>
                <p className="text-sm text-gray-600">
                  Assign guests to tables for the reception dinner. Guests must be attending to be seated.
                </p>
              </CardHeader>
              <CardContent>
                {seatingLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Add Seating Form */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Assign Guest to Table</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-2">Guest</label>
                            <select 
                              className="w-full p-2 border-2 border-black rounded-md bg-white"
                              value={selectedGuestId}
                              onChange={(e) => setSelectedGuestId(e.target.value)}
                            >
                              <option value="">Select a guest...</option>
                              {guests
                                .filter(guest => 
                                  guest.attendance === 'attending' && 
                                  !seatingArrangements.find(s => s.guestId === guest.id)
                                )
                                .map(guest => (
                                  <option key={guest.id} value={guest.id.toString()}>
                                    {guest.firstName} {guest.lastName}
                                  </option>
                                ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Table</label>
                            <select 
                              className="w-full p-2 border-2 border-black rounded-md bg-white"
                              value={selectedTable}
                              onChange={(e) => setSelectedTable(e.target.value)}
                            >
                              <option value="">Select a table...</option>
                              {tables.map((table: Table) => {
                                const { currentGuests, capacity } = getTableCapacity(table.id);
                                const selectedGuest = guests.find(g => g.id === parseInt(selectedGuestId));
                                const guestCount = selectedGuest ? 1 + (selectedGuest.plusGuests?.length || 0) : 0;
                                const wouldExceed = currentGuests + guestCount > capacity;

                                return (
                                  <option 
                                    key={table.id} 
                                    value={table.id.toString()}
                                    disabled={wouldExceed}
                                  >
                                    {table.name} ({currentGuests}/{capacity})
                                    {wouldExceed ? " - Would exceed capacity" : ""}
                                  </option>
                                );
                              })}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2">Seat Position (Optional)</label>
                            <input 
                              type="text" 
                              placeholder="1, 2, 3..."
                              className="w-full p-2 border-2 border-black rounded-md bg-white"
                              value={selectedSeat}
                              onChange={(e) => setSelectedSeat(e.target.value)}
                            />
                          </div>
                          <div className="flex items-end">
                            <button 
                              className="w-full bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800"
                              onClick={() => {
                                if (selectedGuestId && selectedTable) {
                                  createSeatingMutation.mutate({
                                    guestId: parseInt(selectedGuestId),
                                    tableId: parseInt(selectedTable),
                                    seatPosition: selectedSeat || undefined
                                  });
                                  setSelectedGuestId("");
                                  setSelectedTable("");
                                  setSelectedSeat("");
                                }
                              }}
                              disabled={!selectedGuestId || !selectedTable || createSeatingMutation.isPending}
                            >
                              {createSeatingMutation.isPending ? "Assigning..." : "Assign Seat"}
                            </button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Current Seating Arrangements */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Current Seating Arrangements</h3>
                      {seatingArrangements.length === 0 ? (
                        <Card>
                          <CardContent className="p-8 text-center">
                            <p className="text-gray-500">No seating arrangements created yet</p>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="space-y-4">
                          {Object.entries(
                            seatingArrangements.reduce((acc, arrangement) => {
                              const tableName = arrangement.table?.name || 'Unknown Table';
                              if (!acc[tableName]) acc[tableName] = [];
                              acc[tableName].push(arrangement);
                              return acc;
                            }, {} as Record<string, typeof seatingArrangements>)
                          ).map(([tableName, arrangements]) => (
                            <Card key={tableName}>
                              <CardHeader>
                                <CardTitle className="text-lg">{tableName}</CardTitle>
                                <p className="text-sm text-gray-600">
                                  {arrangements.length} guest{arrangements.length !== 1 ? 's' : ''}
                                </p>
                              </CardHeader>
                              <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                  {arrangements
                                    .sort((a, b) => {
                                      if (a.seatPosition && b.seatPosition) {
                                        return a.seatPosition.localeCompare(b.seatPosition);
                                      }
                                      return `${a.guest.firstName} ${a.guest.lastName}`.localeCompare(
                                        `${b.guest.firstName} ${b.guest.lastName}`
                                      );
                                    })
                                    .map((arrangement) => (
                                      <div key={arrangement.id} className="space-y-2">
                                        {/* Main Guest */}
                                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                          <div>
                                            <p className="font-medium">
                                              {arrangement.guest.firstName} {arrangement.guest.lastName}
                                            </p>
                                            {arrangement.seatPosition && (
                                              <p className="text-sm text-gray-600">
                                                Seat {arrangement.seatPosition}
                                              </p>
                                            )}
                                          </div>
                                          <button
                                            onClick={() => deleteSeatingMutation.mutate(arrangement.id)}
                                            disabled={deleteSeatingMutation.isPending}
                                            className="text-red-600 hover:text-red-800 p-1"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        </div>

                                        {/* Plus Guests */}
                                        {arrangement.guest.plusGuests && arrangement.guest.plusGuests.length > 0 && (
                                          <div className="ml-4 space-y-1">
                                            {arrangement.guest.plusGuests.map((plusGuest: any, index: number) => (
                                              <div key={index} className="p-2 bg-blue-50 border border-blue-200 rounded text-sm">
                                                <p className="font-medium text-blue-900">
                                                  {plusGuest.firstName} {plusGuest.lastName}
                                                </p>
                                                <p className="text-blue-600 text-xs">
                                                  {plusGuest.relation} of {arrangement.guest.firstName}
                                                </p>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </TabsContent>

            <TabsContent value="guestbook">
              <CardHeader>
                <CardTitle>Guestbook Moderation</CardTitle>
                {!guestbookStatsLoading && guestbookStats && (
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <Card>
                      <CardContent className="p-4">
                        <h4 className="text-sm font-medium">Total Messages</h4>
                        <p className="text-2xl font-bold">{guestbookStats.totalMessages}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <h4 className="text-sm font-medium">Pending Approval</h4>
                        <p className="text-2xl font-bold text-yellow-600">{guestbookStats.pendingApproval}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <h4 className="text-sm font-medium">Approved</h4>
                        <p className="text-2xl font-bold text-green-600">{guestbookStats.approved}</p>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                {messagesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {guestbookMessages.map((message) => (
                      <Card key={message.id} className="border">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h4 className="font-semibold">{message.name}</h4>
                              <p className="text-sm text-gray-600 capitalize">{message.relationship}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={message.isApproved ? "default" : "secondary"}>
                                {message.isApproved ? "Approved" : "Pending"}
                              </Badge>
                              <span className="text-sm text-gray-500">
                                {new Date(message.submittedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <p className="text-gray-700 mb-4">{message.message}</p>
                          <div className="flex gap-2">
                            {!message.isApproved && (
                              <Button
                                size="sm"
                                onClick={() => approveMessageMutation.mutate(message.id)}
                                disabled={approveMessageMutation.isPending}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => deleteMessageMutation.mutate(message.id)}
                              disabled={deleteMessageMutation.isPending}
                              className="text-red-600 hover:text-red-800"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </TabsContent>

            <TabsContent value="export">
              <CardHeader>
                <CardTitle>Export Data</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Export all guest data including RSVPs, plus guests, and guestbook messages to CSV format.
                  </p>
                  <Button
                    onClick={handleExportCSV}
                    className="bg-black text-white hover:bg-gray-800"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download CSV Export
                  </Button>
                </div>
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}