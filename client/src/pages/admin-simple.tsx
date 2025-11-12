import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Download, Trash2, Check, X, LogOut, Plus, Home, Users, MessageSquare, Code, Copy } from "lucide-react";
import { insertGuestSchema } from "@shared/schema";
import { Link } from "wouter";

interface Guest {
  id: number;
  firstName: string;
  lastName: string;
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

const guestFormSchema = insertGuestSchema;

export default function AdminSimple() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Guest form
  const guestForm = useForm<z.infer<typeof guestFormSchema>>({
    resolver: zodResolver(guestFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      allowedPlusGuests: 0,
    },
  });

  // Queries
  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: isLoggedIn,
  });

  const { data: guests } = useQuery({
    queryKey: ["/api/admin/guests"],
    enabled: isLoggedIn,
  });

  const { data: guestbookMessages } = useQuery({
    queryKey: ["/api/admin/guestbook"],
    enabled: isLoggedIn,
  });

  const { data: guestbookStats } = useQuery({
    queryKey: ["/api/admin/guestbook/stats"],
    enabled: isLoggedIn,
  });

  // Mutations
  const loginMutation = useMutation({
    mutationFn: async (data: { username: string; password: string }) => {
      const response = await apiRequest("POST", "/api/admin/login", data);
      return response.json();
    },
    onSuccess: () => {
      setIsLoggedIn(true);
      toast({
        title: "Success!",
        description: "Logged in successfully",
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

  const createGuestMutation = useMutation({
    mutationFn: async (data: z.infer<typeof guestFormSchema>) => {
      const response = await apiRequest("POST", "/api/admin/guests", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      guestForm.reset();
      toast({
        title: "Success!",
        description: "Guest added successfully",
      });
    },
  });

  const updateGuestMutation = useMutation({
    mutationFn: async ({ id, ...guestData }: { id: number } & z.infer<typeof guestFormSchema>) => {
      const response = await apiRequest("PUT", `/api/admin/guests/${id}`, guestData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setEditingGuest(null);
      guestForm.reset();
      toast({
        title: "Success!",
        description: "Guest updated successfully",
      });
    },
  });

  const deleteGuestMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/admin/guests/${id}`);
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

  const deleteAllGuestsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/admin/guests");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success!",
        description: "All guests deleted successfully",
      });
    },
  });

  const approveMessageMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("PUT", `/api/admin/guestbook/${id}/approve`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guestbook"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guestbook/stats"] });
      toast({
        title: "Success!",
        description: "Message approved",
      });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/admin/guestbook/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guestbook"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/guestbook/stats"] });
      toast({
        title: "Success!",
        description: "Message deleted",
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/admin/export");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'wedding-rsvp-export.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginData);
  };

  const handleEditGuest = (guest: Guest) => {
    setEditingGuest(guest);
    guestForm.reset({
      firstName: guest.firstName,
      lastName: guest.lastName,
      allowedPlusGuests: guest.allowedPlusGuests,
    });
  };

  const onSubmitGuest = (data: z.infer<typeof guestFormSchema>) => {
    if (editingGuest) {
      updateGuestMutation.mutate({ id: editingGuest.id, ...data });
    } else {
      createGuestMutation.mutate(data);
    }
  };

  // Filter guests based on search term
  const filteredGuests = guests?.filter(guest => {
    const fullName = `${guest.firstName} ${guest.lastName}`.toLowerCase();
    return fullName.includes(searchTerm.toLowerCase());
  }) || [];

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#ffffff]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="rounded-lg border text-card-foreground border-border shadow-lg bg-[#ffffff]">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-foreground">Admin Login</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    value={loginData.username}
                    onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                  {loginMutation.isPending ? "Logging in..." : "Login"}
                </Button>
              </form>
              <div className="mt-4 text-center">
                <Link href="/">
                  <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                    <Home className="w-4 h-4" />
                    Back to Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <div className="bg-card border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-foreground">Wedding Admin</h1>
            <Link href="/">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                View Site
              </Button>
            </Link>
            <Link href="/#rsvp">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                RSVP Section
              </Button>
            </Link>
          </div>
          <Button
            onClick={() => setIsLoggedIn(false)}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-foreground">{stats?.totalGuests || 0}</div>
              <p className="text-xs text-muted-foreground">Total Guests</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-amber-600">{stats?.pendingRSVPs || 0}</div>
              <p className="text-xs text-muted-foreground">Pending RSVPs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">{stats?.confirmed || 0}</div>
              <p className="text-xs text-muted-foreground">Confirmed</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-red-600">{stats?.declined || 0}</div>
              <p className="text-xs text-muted-foreground">Declined</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">{stats?.totalPlusGuests || 0}</div>
              <p className="text-xs text-muted-foreground">Plus Guests</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-purple-600">{guestbookStats?.pendingApproval || 0}</div>
              <p className="text-xs text-muted-foreground">Pending Messages</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="guests" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="guests" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Guest Management
            </TabsTrigger>
            <TabsTrigger value="guestbook" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Guestbook
            </TabsTrigger>
            <TabsTrigger value="embed-codes" className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              Embed Codes
            </TabsTrigger>
          </TabsList>

          {/* Guest Management */}
          <TabsContent value="guests">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Add/Edit Guest Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    {editingGuest ? "Edit Guest" : "Add New Guest"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...guestForm}>
                    <form onSubmit={guestForm.handleSubmit(onSubmitGuest)} className="space-y-4">
                      <FormField
                        control={guestForm.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={guestForm.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={guestForm.control}
                        name="allowedPlusGuests"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Allowed Plus Guests</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                {...field} 
                                value={field.value || 0}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex gap-2">
                        <Button type="submit" disabled={createGuestMutation.isPending || updateGuestMutation.isPending}>
                          {editingGuest ? "Update" : "Add"} Guest
                        </Button>
                        {editingGuest && (
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => {
                              setEditingGuest(null);
                              guestForm.reset();
                            }}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              {/* Guest List */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>Guest List ({filteredGuests.length} of {guests?.length || 0})</CardTitle>
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => deleteAllGuestsMutation.mutate()} 
                          size="sm" 
                          variant="destructive"
                          disabled={deleteAllGuestsMutation.isPending || !guests?.length}
                          className="flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete All
                        </Button>
                        <Button onClick={() => exportMutation.mutate()} size="sm" className="flex items-center gap-2">
                          <Download className="w-4 h-4" />
                          Export CSV
                        </Button>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Input
                        placeholder="Search guests by name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="max-w-sm"
                        data-testid="input-search-guests"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Plus Guests</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredGuests.map((guest: Guest) => (
                            <TableRow key={guest.id}>
                              <TableCell className="font-medium">
                                {guest.firstName} {guest.lastName}
                              </TableCell>
                              <TableCell>
                                {guest.allowedPlusGuests} allowed
                                {guest.plusGuests?.length > 0 && (
                                  <div className="text-sm text-muted-foreground">
                                    Attending: {guest.plusGuests.map(pg => `${pg.name} (${pg.relation})`).join(", ")}
                                  </div>
                                )}
                              </TableCell>
                              <TableCell>
                                <Badge className={
                                  guest.attendance === "attending" ? "bg-green-500 text-white hover:bg-green-600" :
                                  guest.attendance === "not-attending" ? "bg-red-500 text-white hover:bg-red-600" :
                                  "bg-yellow-500 text-white hover:bg-yellow-600"
                                }>
                                  {guest.attendance === "attending" ? "Attending" :
                                   guest.attendance === "not-attending" ? "Not Attending" :
                                   "Pending"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEditGuest(guest)}
                                  >
                                    Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => deleteGuestMutation.mutate(guest.id)}
                                    disabled={deleteGuestMutation.isPending}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Guestbook Management */}
          <TabsContent value="guestbook">
            <Card>
              <CardHeader>
                <CardTitle>Guestbook Messages</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {guestbookMessages?.map((message: GuestbookMessage) => (
                    <div key={message.id} className="border border-border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-foreground">{message.name}</h4>
                          <p className="text-sm text-muted-foreground">{message.relationship}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={message.isApproved ? "default" : "secondary"}>
                            {message.isApproved ? "Approved" : "Pending"}
                          </Badge>
                          {!message.isApproved && (
                            <Button
                              size="sm"
                              onClick={() => approveMessageMutation.mutate(message.id)}
                              disabled={approveMessageMutation.isPending}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => deleteMessageMutation.mutate(message.id)}
                            disabled={deleteMessageMutation.isPending}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-foreground">{message.message}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(message.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Embed Codes */}
          <TabsContent value="embed-codes">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Embed Codes for Your Website</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Copy and paste these iframe codes into your website to embed the forms and messages.
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* RSVP Form Embed */}
                  <div className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground">RSVP Form (Find Your Invitation)</h4>
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            const baseUrl = window.location.origin;
                            const iframeCode = `<iframe src="${baseUrl}/embed/rsvp" width="100%" height="600" frameborder="0" style="border: none; border-radius: 8px;"></iframe>`;
                            await navigator.clipboard.writeText(iframeCode);
                            toast({
                              title: "Copied!",
                              description: "RSVP form iframe code copied to clipboard",
                            });
                          } catch (error) {
                            toast({
                              title: "Error",
                              description: "Failed to copy code. Please copy manually.",
                              variant: "destructive",
                            });
                          }
                        }}
                        className="flex items-center gap-2"
                        data-testid="button-copy-rsvp-iframe"
                      >
                        <Copy className="w-4 h-4" />
                        Copy Code
                      </Button>
                    </div>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
                      <code>{`<iframe src="${window.location.origin}/embed/rsvp" width="100%" height="600" frameborder="0" style="border: none; border-radius: 8px;"></iframe>`}</code>
                    </pre>
                  </div>

                  {/* Guestbook Form Embed */}
                  <div className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground">Guestbook Form (Leave a Message)</h4>
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            const baseUrl = window.location.origin;
                            const iframeCode = `<iframe src="${baseUrl}/embed/guestbook-form" width="100%" height="500" frameborder="0" style="border: none; border-radius: 8px;"></iframe>`;
                            await navigator.clipboard.writeText(iframeCode);
                            toast({
                              title: "Copied!",
                              description: "Guestbook form iframe code copied to clipboard",
                            });
                          } catch (error) {
                            toast({
                              title: "Error",
                              description: "Failed to copy code. Please copy manually.",
                              variant: "destructive",
                            });
                          }
                        }}
                        className="flex items-center gap-2"
                        data-testid="button-copy-guestbook-form-iframe"
                      >
                        <Copy className="w-4 h-4" />
                        Copy Code
                      </Button>
                    </div>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
                      <code>{`<iframe src="${window.location.origin}/embed/guestbook-form" width="100%" height="500" frameborder="0" style="border: none; border-radius: 8px;"></iframe>`}</code>
                    </pre>
                  </div>

                  {/* Guestbook Messages Embed */}
                  <div className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground">Guestbook Messages (Messages from Loved Ones)</h4>
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            const baseUrl = window.location.origin;
                            const iframeCode = `<iframe src="${baseUrl}/embed/guestbook-messages" width="100%" height="600" frameborder="0" style="border: none; border-radius: 8px;"></iframe>`;
                            await navigator.clipboard.writeText(iframeCode);
                            toast({
                              title: "Copied!",
                              description: "Guestbook messages iframe code copied to clipboard",
                            });
                          } catch (error) {
                            toast({
                              title: "Error",
                              description: "Failed to copy code. Please copy manually.",
                              variant: "destructive",
                            });
                          }
                        }}
                        className="flex items-center gap-2"
                        data-testid="button-copy-guestbook-messages-iframe"
                      >
                        <Copy className="w-4 h-4" />
                        Copy Code
                      </Button>
                    </div>
                    <pre className="bg-muted p-3 rounded text-sm overflow-x-auto">
                      <code>{`<iframe src="${window.location.origin}/embed/guestbook-messages" width="100%" height="600" frameborder="0" style="border: none; border-radius: 8px;"></iframe>`}</code>
                    </pre>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
                    <h5 className="font-semibold text-blue-900 mb-2">How to Use:</h5>
                    <ol className="list-decimal list-inside space-y-1 text-blue-800">
                      <li>Click the "Copy Code" button for the section you want to embed</li>
                      <li>Paste the iframe code into your website's HTML where you want it to appear</li>
                      <li>Adjust the width and height values as needed to fit your design</li>
                      <li>The forms will work seamlessly within your website</li>
                    </ol>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}