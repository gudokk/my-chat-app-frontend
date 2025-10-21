
// The MessageInput component allows the user to type and send a message
export const MessageInput = ({ value, onChange, onSend }: { value: string, onChange: any, onSend: any }) => {
  return (
    <div className="mt-4 flex">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type a message"
        className="border p-2 flex-grow rounded"
      />
      <button
        onClick={onSend}
        className="bg-blue-500 text-white p-2 ml-2 rounded"
      >
        Send
      </button>
    </div>
  );
};
