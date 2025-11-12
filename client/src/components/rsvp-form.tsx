import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Guest {
  id: number;
  firstName: string;
  lastName: string;
  role: string;
  allowedPlusGuests: number;
}

export default function RSVPForm() {
  const [searchAttempts, setSearchAttempts] = useState(0);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [guest, setGuest] = useState<Guest | null>(null);
  const [attendance, setAttendance] = useState("");
  const [personalMessage, setPersonalMessage] = useState("");
  const [plusGuests, setPlusGuests] = useState<Array<{ name: string; relation: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");
  const [showNoPlusGuestDialog, setShowNoPlusGuestDialog] = useState(false);

  const { toast } = useToast();

  const handleGuestSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!firstName.trim() || !lastName.trim()) {
      toast({
        title: "Error",
        description: "Please enter both first and last name",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);
    setSearchAttempts(prev => prev + 1);

    try {
      const response = await apiRequest(
        "GET",
        `/api/guests/search?firstName=${encodeURIComponent(firstName.trim())}&lastName=${encodeURIComponent(lastName.trim())}`
      );

      const data = await response.json();
      setGuest(data);
      setPlusGuests(new Array(data.allowedPlusGuests).fill({ firstName: "", lastName: "" }));
      setSearchMessage("");
    } catch (error: any) {
      if (error.message.includes("404")) {
        if (searchAttempts >= 2) {
          setSearchMessage("Our guest list is limited to close loved ones. Thank you for your understanding.");
        } else {
          setSearchMessage("Double-check your name for accuracy. If you can't find it, you may not be on the guest list");
        }
      } else {
        toast({
          title: "Error",
          description: "Failed to search for guest. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleRSVPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!guest || !attendance) {
      toast({
        title: "Error",
        description: "Please select your attendance status",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const filteredPlusGuests = plusGuests.filter(pg => pg.name.trim() && pg.relation.trim());

      await apiRequest("POST", "/api/rsvp", {
        guestId: guest.id,
        attendance,
        personalMessage: personalMessage.trim() || null,
        plusGuests: attendance === "attending" ? filteredPlusGuests : [],
      });

      toast({
        title: "Success!",
        description: "Your RSVP has been submitted successfully!",
      });

      // Reset form
      setGuest(null);
      setAttendance("");
      setPersonalMessage("");
      setPlusGuests([]);
      setFirstName("");
      setLastName("");
      setSearchAttempts(0);
      setSearchMessage("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit RSVP. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updatePlusGuest = (index: number, field: "name" | "relation", value: string) => {
    const updated = [...plusGuests];
    updated[index] = { ...updated[index], [field]: value };
    setPlusGuests(updated);
  };

  // Handle attendance change with plus guest dialog
  const handleAttendanceChange = (value: string) => {
    if (value === "attending" && guest && guest.allowedPlusGuests === 0) {
      setShowNoPlusGuestDialog(true);
    }
    setAttendance(value);
  };

  // Initialize plus guests when attendance changes to attending
  useEffect(() => {
    if (attendance === "attending" && guest && guest.allowedPlusGuests > 0) {
      const newPlusGuests = Array(guest.allowedPlusGuests).fill(null).map(() => ({
        name: "",
        relation: ""
      }));
      setPlusGuests(newPlusGuests);
    } else {
      setPlusGuests([]);
    }
  }, [attendance, guest]);

  return (
    <section id="rsvp" className="py-16">
      <div className="max-w-2xl mx-auto px-4">
        <motion.h2
          className="font-playfair text-4xl md:text-5xl font-bold text-center ml-[0px] mr-[0px] mt-[23px] mb-[23px] text-[#333333]"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          RSVP
        </motion.h2>

        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
        >
          <div className="modern-card inline-block px-6 py-4 rounded-lg">
            <p className="text-black font-montserrat text-lg font-medium mb-2">📅 RSVP Deadline: december 9, 2025</p>
          </div>
        </motion.div>

        {!guest ? (
          <motion.div
            className="modern-card p-8 rounded-lg bg-[#ffffff] text-[#5c4523]"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <h3 className="font-montserrat text-xl font-semibold mb-6 text-center text-[#333333]">
              Find Your Invitation
            </h3>

            <form onSubmit={handleGuestSearch} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName" className="text-[#333333]">First Name</Label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="bg-white text-black border-gray-300 focus:border-black"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName" className="text-[#333333]">Last Name</Label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="bg-white text-black border-gray-300 focus:border-black"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSearching || searchAttempts >= 3}
                className="modern-btn w-full hover:bg-gray-800 text-[#FFFFFF] bg-[#333333]"
              >
                {isSearching ? "Searching..." : "Find My Invitation"}
              </Button>

              <div className="text-center text-sm text-gray-400">
                Attempts: {searchAttempts}/3
              </div>

              {searchMessage && (
                <div className="text-center text-yellow-400 text-sm mt-4">
                  {searchMessage}
                </div>
              )}
            </form>
          </motion.div>
        ) : (
          <motion.div
            className="modern-card p-8 rounded-lg"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="text-center mb-8">
              <h3 className="font-playfair text-2xl font-bold mb-2 text-black">
                Hi {guest.firstName}, welcome! I hope you can come.
              </h3>
            </div>

            <form onSubmit={handleRSVPSubmit} className="space-y-6">
              <div>
                <Label className="text-[#333333] font-montserrat font-medium">
                  Will you be attending?
                </Label>
                <RadioGroup
                  value={attendance}
                  onValueChange={handleAttendanceChange}
                  className="mt-3"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="attending" id="attending" />
                    <Label htmlFor="attending" className="text-[#333333]">
                      Yes, I'll be there!
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="not-attending" id="not-attending" />
                    <Label htmlFor="not-attending" className="text-[#333333]">
                      Sorry, I can't make it
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {attendance === "attending" && guest.allowedPlusGuests > 0 && (
                <div className="space-y-4">
                  <Label className="text-[#333333] font-montserrat font-medium">
                    Plus Guest Information ({guest.allowedPlusGuests} allowed)
                  </Label>
                  {plusGuests.map((pg, index) => (
                    <div key={index} className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-[#333333] text-sm">
                          Plus Guest {index + 1} Name
                        </Label>
                        <Input
                          value={pg.name}
                          onChange={(e) => updatePlusGuest(index, "name", e.target.value)}
                          className="bg-white text-black border-gray-300 focus:border-black"
                          placeholder="Full Name"
                        />
                      </div>
                      <div>
                        <Label className="text-[#333333] text-sm">
                          Relation
                        </Label>
                        <Input
                          value={pg.relation}
                          onChange={(e) => updatePlusGuest(index, "relation", e.target.value)}
                          className="bg-white text-black border-gray-300 focus:border-black"
                          placeholder="e.g., spouse, friend"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}



              <Button
                type="submit"
                disabled={isSubmitting}
                className="modern-btn w-full bg-black text-white hover:bg-gray-800"
              >
                {isSubmitting ? "Submitting..." : "Submit RSVP"}
              </Button>
            </form>
          </motion.div>
        )}

        {/* No Plus Guest Dialog */}
        <AlertDialog open={showNoPlusGuestDialog} onOpenChange={setShowNoPlusGuestDialog}>
          <AlertDialogContent className="max-w-md mx-auto">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-black font-playfair text-xl">
                Invitation Details
              </AlertDialogTitle>
              <AlertDialogDescription className="text-gray-700 leading-relaxed">
                Thank you for accepting our invitation! We're thrilled you'll be joining us on our special day.
                <br /><br />
                Please note that this invitation is strictly limited to yourself only. We have carefully planned our guest list to include our closest loved ones, and we kindly ask for your understanding and respect regarding this arrangement.
                <br /><br />
                We can't wait to celebrate with you!
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction 
                onClick={() => setShowNoPlusGuestDialog(false)}
                className="bg-black text-white hover:bg-gray-800"
              >
                I Understand
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </section>
  );
}