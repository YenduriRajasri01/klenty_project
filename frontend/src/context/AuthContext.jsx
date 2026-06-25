import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user_session');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email, password) => {
    // 600ms mock delay to simulate server communication and animate loading state
    await new Promise(resolve => setTimeout(resolve, 600));

    const emailClean = email.toLowerCase().trim();
    if (emailClean === 'admin@cs.edu' && password === 'admin123') {
      const userData = { email: 'admin@cs.edu', role: 'Admin' };
      setUser(userData);
      localStorage.setItem('user_session', JSON.stringify(userData));
      return userData;
    } else if (emailClean === 'student@cs.edu' && password === 'student123') {
      const userData = { email: 'student@cs.edu', role: 'Student' };
      setUser(userData);
      localStorage.setItem('user_session', JSON.stringify(userData));
      return userData;
    } else {
      throw new Error('Invalid credentials. Check the demo boxes below for guidance.');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user_session');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
