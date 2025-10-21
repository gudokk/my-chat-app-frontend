import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useMessages } from "../hooks/useMessages";
import { MessageInput } from "../components/MessageInput";
import { format } from "date-fns"; // For formatting timestamps

interface User {
  id: number;
  username: string;
}

interface Message {
  id: number;
  username: string;
  text: string;
  timestamp: string;
}

export const ChannelPage = () => {
  const { channelId } = useParams<{ channelId: string }>(); // Getting the channelId from the URL
  const [message, setMessage] = useState("");  // State to store the new message input
  const [showConfirmModal, setShowConfirmModal] = useState(false); // State to control the confirmation modal for user removal
  const [userToRemove, setUserToRemove] = useState<User | null>(null); // State to store the user selected for removal
  const [messages, setMessages] = useState<Message[]>([]); // State to store the messages of the channel
  const [searchQuery, setSearchQuery] = useState(""); // State for the user search input

  if (!channelId) {
    return <div>Channel not found</div>; // Display this if channelId is not provided
  }

  const {
    users = [],
    channelName,
    creator,
  } = useMessages(channelId); // Custom hook to get users, channel name, and creator

  // Get currentUser from localStorage to check if the user is logged in
  const currentUser = localStorage.getItem("user");

  // useEffect hook to fetch messages whenever channelId or currentUser changes
  useEffect(() => {
    const fetchMessages = async () => {
      const response = await fetch(
        `http://localhost:3000/channel/${channelId}`
      );
      const data = await response.json();

      if (currentUser) {
        // Sort messages by timestamp when fetched
        const allMessages = data.messages.sort(
          (a: Message, b: Message) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
        setMessages(allMessages); // Update messages state
      } else {
        console.error("No user logged in");
      }
    };

    fetchMessages(); // Fetch messages on component mount or when channelId changes
  }, [channelId, currentUser]);

  // Handle sending a new message
  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim()) return; // Do nothing if message is empty

    if (!currentUser) {
      alert("Please login to send a message");
      return;
    }

    const newMessage = {
      username: currentUser,
      text: messageText,
    };

    const response = await fetch(
      `http://localhost:3000/channel/${channelId}/message`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newMessage),
      }
    );

    if (response.ok) {
      try {
        const updatedData = await response.json();
        if (updatedData.messages) {
          // Update messages list with the new message
          setMessages(updatedData.messages);
        } else {
          console.error("Messages not found in response");
        }
        setMessage(""); // Clear the input field after sending
      } catch (error) {
        console.error("Error parsing response:", error);
      }
    } else {
      console.error("Error sending message:", response);
    }
  };

  // Handle removing a user from the channel (only if the current user is the creator)
  const handleRemoveUser = (user: User) => {
    if (!currentUser) return;

    // Check if the current user is the creator of the channel
    if (currentUser !== creator) {
      alert("Only the creator of the channel can remove users.");
      return;
    }

    // Prevent the creator from removing themselves
    if (currentUser === user.username) {
      alert("You cannot remove yourself.");
      return;
    }

    setUserToRemove(user); // Set the user to remove
    setShowConfirmModal(true); // Show the confirmation modal
  };

  // Confirm the removal of the user
  const confirmRemoveUser = async () => {
    if (!userToRemove) return;

    try {
      const response = await fetch(
        `http://localhost:3000/channel/${channelId}/remove-user`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username: userToRemove.username }),
        }
      );

      if (response.ok) {
        window.location.reload(); // Reload page after successful removal
      } else {
        console.error("Failed to remove user");
      }
    } catch (error) {
      console.error("Error removing user:", error);
    }
    setShowConfirmModal(false); // Close the confirmation modal
  };

  // Cancel the user removal operation
  const cancelRemoveUser = () => {
    setShowConfirmModal(false); // Close the confirmation modal
    setUserToRemove(null); // Clear the user to remove
  };

  // Format the message timestamp
  const formatTimestamp = (timestamp: string) => {
    return format(new Date(timestamp), "dd MMM yyyy, HH:mm"); // Format the timestamp to a readable format
  };

  // Filter users based on the search query
  const filteredUsers = users.filter((user) =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) // Match users based on search query
  );

  // Handle the input change for user search
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value); // Update the search query state
  };

  return (
    <div className="w-full bg-gradient-to-r overflow-hidden from-blue-500 to-indigo-600 p-8 flex flex-col h-screen">
      {/* Header */}
      <div className="flex items-center text-center text-white mb-8">
        <Link to="/" className="mr-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6 text-white cursor-pointer"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </Link>
        <h1 className="text-3xl font-semibold">Channel {channelName}</h1>
      </div>

      <div className="flex flex-1">
        {/* User List - Left Column */}
        <div className="bg-white p-4 max-h-[calc(100vh-150px)] rounded-lg shadow-lg w-1/4 overflow-y-scroll">
          <h2 className="font-medium text-lg mb-4">Users</h2>
          <div className="mb-4">
            <div className="flex items-center bg-gray-200 p-2 rounded-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6 text-gray-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10 16h4M10 12h4M10 8h4"
                />
              </svg>
              <input
                type="text"
                placeholder="Search user"
                className="ml-2 p-1 w-full border-none bg-transparent outline-none"
                value={searchQuery}
                onChange={handleSearchChange} // Update search query on input change
              />
            </div>
          </div>

          <div className="space-y-2">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user: User) => (
                <div key={user.id} className="flex items-center mb-2">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                    <span className="text-lg font-semibold">
                      {user.username ? user.username[0] : ""}
                    </span>
                  </div>
                  <span className="ml-2 text-lg font-medium">
                    {user.username}
                  </span>
                  {user.username === creator && (
                    <span className="ml-2 text-sm text-blue-500">
                      (Creator)
                    </span>
                  )}
                  {user.username !== creator && currentUser === creator && (
                    <button
                      onClick={() => handleRemoveUser(user)} // Handle user removal
                      className="ml-4 text-red-500 hover:text-red-700"
                    >
                      X
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">No users found</p>
            )}
          </div>
        </div>

        {/* Messages Area - Right Column */}
        <div className="bg-white p-4 rounded-lg shadow-lg w-3/4 max-h-[calc(100vh-150px)] ml-4 flex flex-col">
          <h2 className="font-medium text-lg mb-4">Messages</h2>
          <div className="flex-1 bg-gray-50 p-4 rounded-lg shadow-md overflow-y-auto max-h-[80%]">
            {messages && messages.length > 0 ? (
              messages.map((msg: Message) => (
                <div
                  key={`${msg.username}-${msg.id}`} // Unique key using a combination of username and message id
                  className="flex justify-start items-start mb-4"
                >
                  <div className="bg-white p-3 rounded-xl shadow-md w-full max-w-[80%] mb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm text-blue-600">
                        {msg.username}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatTimestamp(msg.timestamp)} {/* Format timestamp */}
                      </span>
                    </div>
                    <p className="text-md">{msg.text}</p> {/* Display message text */}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500">No messages yet</p> // If no messages are available
            )}
          </div>

          <div className="mt-4">
            <MessageInput
              value={message}
              onChange={setMessage}
              onSend={() => handleSendMessage(message)} // Send message on button click
            />
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg w-1/3">
            <h2 className="text-xl mb-4">
              Are you sure you want to remove {userToRemove?.username}?
            </h2>
            <div className="flex justify-between">
              <button
                onClick={confirmRemoveUser} // Confirm user removal
                className="bg-red-500 text-white py-2 px-4 rounded-md"
              >
                Yes
              </button>
              <button
                onClick={cancelRemoveUser} // Cancel user removal
                className="bg-gray-300 text-black py-2 px-4 rounded-md"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
