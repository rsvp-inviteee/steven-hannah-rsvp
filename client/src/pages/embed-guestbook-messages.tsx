import { useQuery } from "@tanstack/react-query";

interface GuestbookMessage {
  id: number;
  name: string;
  relationship: string;
  message: string;
  submittedAt: string;
}

export default function EmbedGuestbookMessages() {
  const { data: messages = [], isLoading } = useQuery<GuestbookMessage[]>({
    queryKey: ["/api/guestbook"],
  });

  return (
    <div className="p-4 bg-[#ffffff]" data-testid="embed-guestbook-messages-container">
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
          messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-white p-6 rounded-lg shadow border-l-4 border-black"
              data-testid={`message-${msg.id}`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-montserrat font-semibold" data-testid={`message-name-${msg.id}`}>{msg.name}</h4>
                  <p className="text-sm text-gray-600 capitalize" data-testid={`message-relationship-${msg.id}`}>{msg.relationship}</p>
                </div>
                <span className="text-sm text-gray-500" data-testid={`message-date-${msg.id}`}>
                  {new Date(msg.submittedAt).toLocaleDateString()}
                </span>
              </div>
              <p className="font-montserrat text-gray-700" data-testid={`message-text-${msg.id}`}>{msg.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
