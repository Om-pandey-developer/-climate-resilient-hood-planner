// client/src/pages/DashboardPage.js

import React from 'react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import MapComponent from '../components/MapComponent'; // Import the map

const DashboardPage = () => {
    const navigate = useNavigate();
    const user = auth.currentUser;

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error('Error signing out: ', error);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Dashboard</h2>
                {user && (
                    <div>
                        <span>Welcome, {user.email}</span>
                        <button onClick={handleLogout} style={{ marginLeft: '15px' }}>Logout</button>
                    </div>
                )}
            </div>
            <p>It's currently {new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })} here in Lucknow. Stay aware of the weather!</p>
            <hr />
            <h3>Community Vulnerability Map</h3>
            <p>Click on the map to add a new vulnerability point.</p>
            <MapComponent />
        </div>
    );
};

export default DashboardPage;