import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/Max_logo_2025.png';  // Logo for the app

export const LoginPage = () => {
  const [username, setUsername] = useState('');  // State to store the username input
  const [password, setPassword] = useState('');  // State to store the password input
  const [errorMessage, setErrorMessage] = useState('');  // State to store error messages
  const navigate = useNavigate();  // Hook to navigate after successful login

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');  // Clear any previous error message before submitting the form

    // Send login request to the server
    try {
      const response = await fetch('http://localhost:3000/login', {  // Ensure the URL is correct
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,  // Send the entered username
          password,  // Send the entered password
        }),
      });

      // Check if the response is not ok (e.g., invalid credentials)
      if (!response.ok) {
        const errorText = await response.text(); // Read the error text from the response
        throw new Error(errorText || 'Invalid credentials'); // Set the error message if login fails
      }

      // Store the username in localStorage upon successful login
      localStorage.setItem('user', username);

      // Redirect to the home page after successful login
      navigate('/');  // Navigate to the home page
    } catch (error: unknown) {  // Catch any unknown errors
      console.error('Error:', error);
      if (error instanceof Error) {  // Check if the error is an instance of Error
        setErrorMessage(error.message);  // Set the error message if login fails
      } else {
        setErrorMessage('An unexpected error occurred.');  // General error message for unexpected errors
      }
    }
  };

  return (
    <div className="h-screen w-full bg-gradient-to-r from-blue-500 to-indigo-600 p-8 flex flex-col">
      {/* Header Section */}
      <div className="bg-white p-4 flex rounded-lg justify-between items-center shadow-md mb-8">
        <div className="flex items-center">
          <img src={logo} alt="App logo" className="w-8 h-8 mr-2" />
          <span className="text-lg font-semibold">MIN app</span>
        </div>
      </div>

      <div className="flex-1 w-full">
        {/* Login Form Section */}
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto mb-12">
          <h2 className="text-xl font-medium mb-4">Login</h2>
          <form onSubmit={handleSubmit}>
            {/* Username Input */}
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}  // Update username state on change
              placeholder="Username"
              className="w-full p-3 border border-gray-300 rounded-md mb-4"
              required
            />
            {/* Password Input */}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}  // Update password state on change
              placeholder="Password"
              className="w-full p-3 border border-gray-300 rounded-md mb-4"
              required
            />
            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition duration-300"
            >
              Login
            </button>
          </form>

          {/* Display error message if exists */}
          {errorMessage && (
            <div className="mt-4 p-2 bg-red-200 text-red-800 border border-red-400 rounded-md">
              {errorMessage}  {/* Show error message */}
            </div>
          )}

          {/* Link to Registration Page if the user doesn't have an account */}
          <div className="text-center mt-4">
            <p className="text-sm">
              Don't have an account? <Link to="/register" className="text-blue-500">Register here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
