// Template.js

import React from 'react';
import { Link } from 'react-router-dom';
import './Template.css'; // Import your CSS file

const Template = ({ children }) => {
  return (
    <div className="template">
      <header>
          <h1>Home</h1>
      </header>
      
      
      <main>
        {children}
      </main>
    

      <footer>
        <p>
          <Link to="/how-to-play">How to play</Link> | <Link to="/about">About</Link> |{' '}
          <Link to="/privacy">Privacy</Link> | <Link to="/contact">Contact</Link>
        </p>
        <p>Aaron McCarthy | 2024</p>
      </footer>
    </div>
  );
};

export default Template;
