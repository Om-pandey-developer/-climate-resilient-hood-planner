// client/src/components/ProtectedRoute.js

import React from 'react';
import { Navigate } from 'react-router-dom';
import { auth } from '../firebase'; // Import auth from your firebase.js

const ProtectedRoute = ({ children }) => {
    const user = auth.currentUser;

    // A simple check: if there's no user, redirect to the login page
    if (!user) {
        return <Navigate to="/login" />;
    }

    // If there is a user, show the page they were trying to access
    return children;
};

export default ProtectedRoute;