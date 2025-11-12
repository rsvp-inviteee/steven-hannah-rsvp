import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface GuestbookMessage {
  id: number;
  name: string;
  relationship: string;
  message: string;
  submittedAt: string;
}

export default function DigitalGuestbook() {
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery<GuestbookMessage[]>({
    queryKey: ["/api/guestbook"],
  });

  const submitMessageMutation = useMutation({
    mutationFn: async (messageData: { name: string; relationship: string; message: string }) => {
      const response = await apiRequest("POST", "/api/guestbook", messageData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your message has been submitted for review!",
      });
      setName("");
      setRelationship("");
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/guestbook"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !relationship || !message.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    submitMessageMutation.mutate({
      name: name.trim(),
      relationship,
      message: message.trim(),
    });
  };

  return (
    <section className="min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <motion.h2
          className="font-playfair text-4xl md:text-5xl font-bold text-center mb-16 text-[#333333]"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          Digital Guestbook
        </motion.h2>

        {/* Add Message Form */}
        <motion.div
          className="modern-card p-8 rounded-lg mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
        >
          <h3 className="font-playfair text-2xl font-bold mb-6 text-[#333333]">Leave a Message</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="guestName" className="text-black">Your Name</Label>
                <Input
                  id="guestName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="bg-white text-black border-gray-300 focus:border-black"
                  required
                />
              </div>
              <div>
                <Label htmlFor="relationship" className="text-black">Relationship to Couple</Label>
                <Select value={relationship} onValueChange={setRelationship} required>
                  <SelectTrigger className="bg-white text-black border-gray-300 focus:border-black">
                    <SelectValue placeholder="Select relationship" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="family">Family</SelectItem>
                    <SelectItem value="friend">Friend</SelectItem>
                    <SelectItem value="colleague">Colleague</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="guestMessage" className="text-black">Your Message</Label>
              <Textarea
                id="guestMessage"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your thoughts, memories, or wishes..."
                className="bg-white text-black border-gray-300 focus:border-black"
                rows={4}
                required
              />
            </div>
            
            <Button
              type="submit"
              disabled={submitMessageMutation.isPending}
              className="modern-btn bg-[#333333] text-white hover:bg-gray-800"
            >
              {submitMessageMutation.isPending ? "Submitting..." : "Submit Message"}
            </Button>
          </form>
          
          <p className="text-sm mt-2 text-[#333333]">
            Messages will be reviewed before appearing publicly.
          </p>
        </motion.div>

        {/* Messages Display */}
        <div className="space-y-6">
          <h3 className="font-playfair text-2xl font-bold text-center text-[#333333]">
            Messages from Loved Ones
          </h3>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto"></div>
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-8 text-[#333333]">
              No messages yet. Be the first to leave a message!
            </div>
          ) : (
            messages.map((msg, index) => (
              <motion.div
                key={msg.id}
                className="bg-white p-6 rounded-lg shadow border-l-4 border-black"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-montserrat font-semibold">{msg.name}</h4>
                    <p className="text-sm text-gray-600 capitalize">{msg.relationship}</p>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(msg.submittedAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="font-montserrat text-gray-700">{msg.message}</p>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
