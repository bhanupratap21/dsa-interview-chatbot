import MessageBubble from './MessageBubble';

export default function MessageList({
  messages,
  isLoading,
  streamingId,
  onEdit,
  onRegenerate,
}) {
  return (
    <div className="message-list">
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          isStreaming={msg.id === streamingId && isLoading}
          isLoading={isLoading}
          onEdit={onEdit}
          onRegenerate={onRegenerate}
        />
      ))}
    </div>
  );
}
