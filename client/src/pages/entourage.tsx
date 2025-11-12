import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import { Link } from "wouter";
import Footer from "@/components/footer";

interface EntourageRole {
  id: number;
  name: string;
  displayOrder: number;
  members: Array<{
    id: number;
    firstName: string;
    lastName: string;
    entourageRoleId: number;
    allowedPlusGuests: number;
    attendance: string | null;
    personalMessage: string | null;
    submittedAt: string | null;
  }>;
}

interface PlusGuest {
  id: number;
  name: string;
  relation: string;
  mainGuestName: string;
}

interface EntourageResponse {
  entourage: EntourageRole[];
  plusGuests: PlusGuest[];
}

export default function Entourage() {
  const { data: entourageData, isLoading } = useQuery<EntourageResponse>({
    queryKey: ["/api/entourage"],
  });

  const entourage = entourageData?.entourage || [];
  const plusGuests = entourageData?.plusGuests || [];

  if (isLoading) {
    return (
      <div className="modern-grid-bg py-16 px-4 pt-32">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <Skeleton className="h-12 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          <div className="space-y-16">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="text-center space-y-4">
                <Skeleton className="h-8 w-48 mx-auto" />
                <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modern-grid-bg">
      {/* Navigation Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white bg-opacity-95 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <Link href="/">
            <Button variant="ghost" className="text-black hover:bg-gray-100">
              <Home className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
      <div className="py-16 px-4 pt-32">
        <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="font-playfair text-5xl md:text-6xl font-bold text-black mb-4">Confirmed Guests</h1>
          <p className="font-open-sans text-lg text-black max-w-2xl mx-auto">
            Meet the special people who will stand with us on our big day
          </p>
        </motion.div>

        {/* Entourage Text Layout */}
        {entourage && entourage.length > 0 ? (
          <div className="max-w-4xl mx-auto space-y-16">
            {entourage.map((role, roleIndex) => (
              <motion.div
                key={role.id}
                className="text-center"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: roleIndex * 0.1 }}
              >
                <h2 className="font-playfair text-2xl md:text-3xl font-bold text-black mb-6 italic">
                  {role.name.toUpperCase()}
                </h2>
                
                {role.members.length > 0 ? (
                  <div className={`${role.members.length >= 4 ? 'grid md:grid-cols-2 gap-x-16 gap-y-4 max-w-3xl' : 'flex flex-col items-center gap-y-4 max-w-xl'} mx-auto`}>
                    {role.members.map((member, memberIndex) => (
                      <motion.div
                        key={member.id}
                        className="text-center"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: roleIndex * 0.1 + memberIndex * 0.05 }}
                      >
                        <p className="font-open-sans text-black text-lg font-medium tracking-wide">
                          {member.firstName.toUpperCase()} {member.lastName.toUpperCase()}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="font-open-sans text-black italic text-lg">
                      To be announced
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <p className="font-montserrat text-xl text-black mb-4">
                Our wedding party details will be shared soon!
              </p>
              <p className="font-montserrat text-black">
                Check back later for updates
              </p>
            </motion.div>
          </div>
        )}

        {/* Plus Guests Section */}
        {plusGuests.length > 0 && (
          <motion.div
            className="text-center mt-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <h2 className="font-playfair text-2xl md:text-3xl font-bold text-black mb-8 italic">
              PLUS GUESTS
            </h2>
            
            <div className={`${plusGuests.length >= 4 ? 'grid md:grid-cols-2 gap-x-16 gap-y-4 max-w-3xl' : 'flex flex-col items-center gap-y-4 max-w-xl'} mx-auto`}>
              {plusGuests.map((plusGuest, index) => (
                <motion.div
                  key={plusGuest.id}
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.6 + index * 0.05 }}
                >
                  <p className="font-open-sans text-black text-lg font-medium tracking-wide">
                    {plusGuest.name.toUpperCase()}
                  </p>
                  <p className="font-open-sans text-black text-sm italic mt-1">
                    ({plusGuest.relation} of {plusGuest.mainGuestName})
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Decorative Element */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <div className="text-4xl mb-4">💕</div>
          <p className="font-playfair text-lg italic text-[#1d1d1d]">
            Together we celebrate love
          </p>
        </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
}