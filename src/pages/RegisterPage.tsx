import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/Max_logo_2025.png';  // Logo

// RegisterPage component for user registration
export const RegisterPage = () => {
  // State variables to store form input values
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatar, setAvatar] = useState('');  // Optionally, default avatar
  const [errorMessage, setErrorMessage] = useState('');  // State to hold error message
  const navigate = useNavigate();  // Hook to navigate after successful registration

  // Handles the form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');  // Clear any previous error before submitting

    // Check if password and confirm password match
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match!");  // Set error if passwords don't match
      return;
    }

    // Send registration data to the server
    try {
      const response = await fetch('back/register', {  // Ensure the URL is correct
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,  // Send the username
          email,
          password,
          avatar: avatar || 'https://example.com/default-avatar.jpg', // Default avatar if not provided
        }),
      });

      // Check if the response is not ok (e.g., user already exists)
      if (!response.ok) {
        const errorText = await response.text(); // Read error message from response
        throw new Error(errorText || 'User already exists or some other error');
      }

      // Navigate to the home page after successful registration
      navigate('/');  // Redirect to the home page
    } catch (error: unknown) {  // Handle unknown error types
      console.error('Error:', error);
      if (error instanceof Error) {  // Check if the error is an instance of the Error class
        setErrorMessage(error.message);  // Set the error message
      } else {
        setErrorMessage('An unexpected error occurred.');  // General error message
      }
    }
  };

  return (
    <div className="h-screen w-full bg-gradient-to-r from-blue-500 to-indigo-600 p-8 flex flex-col">
      {/* Header Section with logo and app name */}
      <div className="bg-white p-4 flex rounded-lg justify-between items-center shadow-md mb-8">
        <div className="flex items-center">
          <img src={logo} alt="App logo" className="w-8 h-8 mr-2" />
          <span className="text-lg font-semibold">MIN app</span>
        </div>
      </div>

      <div className="flex-1 w-full">
        {/* Registration Form */}
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-md mx-auto mb-12">
          <h2 className="text-xl font-medium mb-4">Create Account</h2>
          <form onSubmit={handleSubmit}>
            {/* Username input field */}
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="w-full p-3 border border-gray-300 rounded-md mb-4"
              required
            />
            {/* Email input field */}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full p-3 border border-gray-300 rounded-md mb-4"
              required
            />
            {/* Password input field */}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full p-3 border border-gray-300 rounded-md mb-4"
              required
            />
            {/* Confirm password input field */}
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="w-full p-3 border border-gray-300 rounded-md mb-4"
              required
            />
            {/* Avatar URL input field (optional) */}
            <input
              type="url"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="Avatar URL (optional)"
              className="w-full p-3 border border-gray-300 rounded-md mb-4"
            />
            {/* Submit button */}
            <button
              type="submit"
              className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition duration-300"
            >
              Register
            </button>
          </form>

          {/* Error message (if any) */}
          {errorMessage && (
            <div className="mt-4 p-2 bg-red-200 text-red-800 border border-red-400 rounded-md">
              {errorMessage}
            </div>
          )}

          {/* Link to login page if the user already has an account */}
          <div className="text-center mt-4">
            <p className="text-sm">
              Already have an account? <Link to="/login" className="text-blue-500">Login here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
