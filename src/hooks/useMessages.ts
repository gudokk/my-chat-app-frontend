import { useState, useEffect } from 'react';

// Define the structure of a User object
interface User {
  id: number;
  username: string;
}

// Define the structure of a Message object
interface Message {
  id: number;
  username: string;
  text: string;
}

// Custom hook to fetch and manage messages for a specific channel
export const useMessages = (channelId: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [channelName, setChannelName] = useState<string>('');
  const [creator, setCreator] = useState<string>('');

  // useEffect hook to fetch data when the component mounts or the channelId changes
  useEffect(() => {
    // Asynchronous function to fetch the channel data from the server
    const fetchChannelData = async () => {
      try {
        // Sending a GET request to the backend to fetch channel details
        const response = await fetch(`http://localhost:3000/channel/${channelId}`);  // Full path with dynamic channelId

        // Check if the response is successful (status code 200-299)
        if (response.ok) {
          // Parse the JSON response and update the state
          const data = await response.json();
          setMessages(data.messages); 
          setUsers(data.users); 
          setChannelName(data.name); 
          setCreator(data.creator);
        } else {
          // Log an error if the response is not successful
          console.error(`Failed to fetch channel data: ${response.status} ${response.statusText}`);
        }
      } catch (error) {
        // Log any errors that occur during the fetch
        console.error('Error fetching channel data:', error);
      }
    };

    // Call the fetchChannelData function to fetch the data
    fetchChannelData();
  }, [channelId]); // The effect depends on the channelId, so it will re-run if the channelId changes

  // Return the channel data (messages, users, channelName, creator) to be used in components
  return { messages, users, channelName, creator };
};
