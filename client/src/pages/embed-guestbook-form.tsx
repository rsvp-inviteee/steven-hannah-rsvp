import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function EmbedGuestbookForm() {
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
    <div className="p-4 bg-[#ffffff]" data-testid="embed-guestbook-form-container">
      <div className="modern-card p-8 rounded-lg">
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
                data-testid="input-name"
              />
            </div>
            <div>
              <Label htmlFor="relationship" className="text-black">Relationship to Couple</Label>
              <Select value={relationship} onValueChange={setRelationship} required>
                <SelectTrigger className="bg-white text-black border-gray-300 focus:border-black" data-testid="select-relationship">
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
              data-testid="textarea-message"
            />
          </div>
          
          <Button
            type="submit"
            disabled={submitMessageMutation.isPending}
            className="modern-btn bg-[#333333] text-white hover:bg-gray-800"
            data-testid="button-submit-message"
          >
            {submitMessageMutation.isPending ? "Submitting..." : "Submit Message"}
          </Button>
        </form>
        
        <p className="text-sm mt-2 text-[#333333]">
          Messages will be reviewed before appearing publicly.
        </p>
      </div>
    </div>
  );
}
