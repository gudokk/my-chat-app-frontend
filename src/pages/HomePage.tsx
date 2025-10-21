import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/Max_logo_2025.png";
import noChats from "../assets/IMG_6143.jpg";

export const HomePage = () => {
  const [channelName, setChannelName] = useState("");  // State to store new channel name
  const [channels, setChannels] = useState<any[]>([]);  // State to store available channels
  const [dropdownOpen, setDropdownOpen] = useState(false);  // State to control dropdown visibility
  const [user, setUser] = useState<string | null>(null);  // State to store logged-in user
  const [error, setError] = useState<string | null>(null);  // State for error messages
  const navigate = useNavigate();  // Hook for navigation

  // useEffect to check if the user is stored in localStorage and fetch channels
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(storedUser);  // If user is found, set it to state
    }

    const fetchChannels = async () => {
      try {
        const response = await fetch("back/channels");
        if (response.ok) {
          const data = await response.json();
          setChannels(data);  // Set fetched channels to state
        } else {
          console.error("Failed to fetch channels");
        }
      } catch (error) {
        console.error("Error fetching channels:", error);
      }
    };

    fetchChannels();  // Fetch channels on component mount
  }, []);

  // Function to toggle dropdown visibility
  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  // Function to handle logout
  const handleLogout = () => {
    setUser(null);  // Clear user from state
    localStorage.removeItem("user");  // Remove user from localStorage
    navigate("/login");  // Navigate to login page
  };

  // Function to create a new channel
  const createChannel = async () => {
    if (!channelName.trim()) {
      setError("Channel name is required!");  // Error if channel name is empty
      return;
    }

    setError(null);  // Reset error if channel name is provided

    try {
      const response = await fetch("http://localhost:3000/channel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: channelName,
          users: [user],  // Set the current user as the creator of the channel
          creator: user,  // Set the current user as the creator of the channel
        }),
      });

      if (response.ok) {
        const newChannel = await response.json();
        setChannelName("");  // Clear input field
        navigate(`/channel/${newChannel.id}`);  // Navigate to the new channel's page
      } else {
        console.error("Failed to create channel");
      }
    } catch (error) {
      console.error("Error creating channel:", error);
    }
  };

  // Function to handle joining a channel
  const joinChannel = async (channelId: number) => {
    if (!user) return;  // Ensure user is logged in before joining

    try {
      const response = await fetch(
        `http://localhost:3000/channel/${channelId}/join`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username: user }),  // Send username to join the channel
        }
      );

      if (response.ok) {
        const updatedChannel = await response.json();
        // Update the channels list with the updated channel data
        setChannels(
          channels.map((channel) =>
            channel.id === channelId ? updatedChannel : channel
          )
        );
      } else {
        console.error("Failed to join the channel");
      }
    } catch (error) {
      console.error("Error joining the channel:", error);
    }
  };

  return (
    <div className="h-screen w-full bg-gradient-to-r from-blue-500 to-indigo-600 p-8 flex flex-col">
      <div className="bg-white p-4 flex rounded-lg justify-between items-center shadow-md mb-8">
        <div className="flex items-center">
          <Link to="/">
            <img
              src={logo}
              alt="App logo"
              className="w-8 h-8 mr-2 cursor-pointer"
            />
          </Link>
          <span className="text-lg font-semibold">MIN app</span>
        </div>

        <div className="relative text-lg font-semibold text-gray-800">
          {user ? (
            <>
              <span>Hello, {user}</span>
              <button onClick={toggleDropdown} className="ml-2 cursor-pointer">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-gray-800"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-300 rounded-lg shadow-lg">
                  <ul className="text-sm">
                    <li
                      onClick={handleLogout}
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    >
                      Log out
                    </li>
                  </ul>
                </div>
              )}
            </>
          ) : (
            <Link to="/login" className="text-blue-500">
              Login
            </Link>
          )}
        </div>
      </div>

      <div className="flex-1 w-full">
        {user ? (
          // Only show channels and create channel section if the user is logged in
          <div>
            <div className="text-center text-white mb-8">
              <h1 className="text-3xl font-semibold">Channels</h1>
              <p className="mt-2 text-lg">
                Create new channels and explore existing ones
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto mb-12">
              <h2 className="text-xl font-medium mb-4">Create New Channel</h2>
              <input
                type="text"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="Channel name"
                className="w-full p-3 border border-gray-300 rounded-md mb-4"
              />
              {error && <p className="text-red-500 text-sm">{error}</p>} {/* Display error if any */}
              <button
                onClick={createChannel}
                className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition duration-300"
              >
                Create Channel
              </button>
            </div>

            <div className="text-white">
              <h2 className="text-xl font-medium mb-4">Available Channels</h2>
              {channels.length > 0 ? (
                <div className="space-y-4">
                  {channels.map((channel: any) => (
                    <div
                      key={channel.id}
                      className="flex items-center justify-between bg-white p-4 rounded-lg shadow-md"
                    >
                      <Link
                        to={`/channel/${channel.id}`}
                        className="text-blue-500 flex items-center space-x-4"
                      >
                        <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                          <span className="text-lg font-semibold">
                            {channel.name[0]}
                          </span>
                        </div>
                        <span className="text-lg font-semibold">
                          {channel.name}
                        </span>
                      </Link>

                      {/* Button to join the channel, if not already a member */}
                      <div className="flex items-center space-x-4 ml-auto">
                        {user &&
                          !channel.users.some((u: any) => u.username === user) &&
                          user !== channel.creator && (
                            <button
                              onClick={() => joinChannel(channel.id)}
                              className="bg-blue-500 text-white py-1 px-4 rounded-md"
                            >
                              Join
                            </button>
                          )}
                        <span className="text-gray-500">
                          {channel.users.length} users
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center">
                  <p className="text-white mb-4">No Available Channels</p>
                  <img
                    src={noChats}
                    alt="Sorry no chats"
                    className="w-80 h-80 mr-2 cursor-pointer"
                  />
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-white mb-8">
            <h1 className="text-3xl font-semibold">Sorry to create channel and view channels you need to login</h1>
          </div>
        )}
      </div>
    </div>
  );
};
