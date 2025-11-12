import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Footer from "@/components/footer";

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

interface TableWithArrangements {
  table: Table;
  arrangements: SeatingArrangement[];
}

export default function Seating() {
  const { data: seatingByTable = {}, isLoading } = useQuery({
    queryKey: ["/api/seating"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/seating/stats"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-lg text-gray-600">Loading seating arrangements...</p>
        </div>
      </div>
    );
  }

  const tableEntries = Object.entries(seatingByTable as Record<string, TableWithArrangements>);
  const sortedTables = tableEntries.sort(([nameA, tableDataA], [nameB, tableDataB]) => {
    // VIP tables first, then alphabetical
    if (tableDataA.table.isVip && !tableDataB.table.isVip) return -1;
    if (!tableDataA.table.isVip && tableDataB.table.isVip) return 1;
    return nameA.localeCompare(nameB);
  });

  return (
    <div className="modern-grid-bg">
      <div className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-playfair font-bold text-black mb-4">
            Seating Arrangements
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto mb-6">
            Find your table and get ready to celebrate with us on our special day
          </p>
          
          <div className="modern-card inline-block px-6 py-4 rounded-lg mb-6">
            <div className="text-center">
              <p className="text-black font-montserrat text-lg font-medium mb-2">
                🪑 Seating Arrangements Available: February 20, 2025
              </p>
              <p className="text-gray-600 text-sm max-w-md mb-4">
                Please check back on our website after this date to view your table assignment. 
                We're finalizing arrangements based on your RSVP responses.
              </p>
              <div className="flex items-center justify-center space-x-2">
                <Users className="h-4 w-4 text-black" />
                <span className="text-sm font-medium text-black">
                  Seating Arrangements
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {sortedTables.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center py-16"
          >
            <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Seating arrangements coming soon
            </h3>
            <p className="text-gray-500">
              We're still finalizing the seating arrangements. Check back soon!
            </p>
          </motion.div>
        ) : (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <p className="text-gray-600 max-w-lg mx-auto">
                Find your table and the wonderful people you'll be dining with
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedTables.map(([tableName, tableData], tableIndex) => {
                const totalGuests = tableData.arrangements.reduce((sum: number, arr: any) => {
                  return sum + 1 + (arr.guest.plusGuests?.length || 0);
                }, 0);

                return (
                  <motion.div
                    key={tableName}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: tableIndex * 0.1 }}
                  >
                    <Card className={`modern-card h-full transition-all duration-200 hover:shadow-lg ${
                      tableData.table.isVip 
                        ? 'ring-2 ring-amber-300' 
                        : ''
                    }`}>
                      <CardHeader className="text-center pb-4">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <CardTitle className="text-xl font-bold text-black">
                            {tableName}
                          </CardTitle>
                          {tableData.table.isVip && (
                            <Badge className="bg-amber-100 text-amber-800 border-amber-300">
                              ⭐ VIP
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center justify-center space-x-2 text-sm text-black">
                          <Users className="h-4 w-4" />
                          <span>{totalGuests}/{tableData.table.capacity} guests</span>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {tableData.arrangements.length > 0 ? (
                          <div className="space-y-3">
                            {tableData.arrangements
                              .sort((a: any, b: any) => {
                                if (a.seatPosition && b.seatPosition) {
                                  return a.seatPosition.localeCompare(b.seatPosition);
                                }
                                return `${a.guest.firstName} ${a.guest.lastName}`.localeCompare(
                                  `${b.guest.firstName} ${b.guest.lastName}`
                                );
                              })
                              .map((arrangement: any) => (
                                <div key={arrangement.id} className="space-y-2">
                                  {/* Main Guest */}
                                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="font-medium text-black">
                                      {arrangement.guest.firstName} {arrangement.guest.lastName}
                                    </div>
                                    {arrangement.seatPosition && (
                                      <div className="text-sm text-blue-600 mt-1">
                                        {arrangement.seatPosition}
                                      </div>
                                    )}
                                  </div>
                                  
                                  {/* Plus Guests */}
                                  {arrangement.guest.plusGuests && arrangement.guest.plusGuests.length > 0 && (
                                    <div className="ml-4 space-y-2">
                                      {arrangement.guest.plusGuests.map((plusGuest: any, index: number) => (
                                        <div key={index} className="p-2 bg-blue-50 rounded-md border border-blue-200">
                                          <div className="font-medium text-blue-900 text-sm">
                                            {plusGuest.firstName} {plusGuest.lastName}
                                          </div>
                                          <div className="text-xs text-blue-600">
                                            {plusGuest.relation} of {arrangement.guest.firstName} {arrangement.guest.lastName}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                          </div>
                        ) : (
                          <div className="text-center py-6">
                            <p className="text-gray-500 italic">
                              No guests assigned yet
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}