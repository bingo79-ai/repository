import React, { useState } from "react";
import axios from "axios";
import type { User } from "../types";
import "./Auth.css";

interface Props {
  onLogin: (user: User) => void;
}

const Auth: React.FC<Props> = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);

  const handleSubmit = async () => {
    const url = isSignup
      ? "http://192.168.137.22:3000/signup"
      : "http://192.168.137.22:3000/signin";

    try {
      const res = await axios.post(url, { username, password });

      if (res.data.success) {
        const user = { id: res.data.id, username: res.data.username };
        onLogin(user);
      } else {
        alert(res.data.message);
      }
    } catch (err) {
      alert("Server error");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isSignup ? "Create Account 🚀" : "Welcome Back 👋"}</h2>

        <div className="input-group">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
          />
        </div>

        <div className="input-group">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
          />
        </div>

        <button className="primary-btn" onClick={handleSubmit}>
          {isSignup ? "Sign Up" : "Sign In"}
        </button>

        <p className="switch-text">
          {isSignup ? "Already have an account?" : "Don't have an account?"}
          <span onClick={() => setIsSignup(!isSignup)}>
            {isSignup ? " Sign In" : " Sign Up"}
          </span>
        </p>
      </div>
    </div>
  );
};

export default Auth;