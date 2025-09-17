// client/src/components/MapComponent.js

import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { db, auth } from '../firebase'; // <--- 1. IMPORT AUTH
import { collection, addDoc, query, onSnapshot } from "firebase/firestore";

function AddMarkerOnClick({ onMarkerAdd }) {
    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;
            const description = prompt("Enter a description for this vulnerability:");
            if (description) {
                onMarkerAdd({ lat, lng, description });
            }
        },
    });
    return null;
}

const MapComponent = () => {
    const initialPosition = [26.8467, 80.9462]; // Lucknow coordinates
    const [vulnerabilities, setVulnerabilities] = useState([]);

    useEffect(() => {
        const q = query(collection(db, "vulnerabilities"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const markers = [];
            querySnapshot.forEach((doc) => {
                markers.push({ id: doc.id, ...doc.data() });
            });
            setVulnerabilities(markers);
        });
        return () => unsubscribe();
    }, []);

    // 👇 --- 2. MODIFY THIS FUNCTION --- 👇
    const handleAddMarker = async (marker) => {
        const user = auth.currentUser; // Get the currently logged-in user

        // Safety check: if no user is logged in, don't allow adding a marker
        if (!user) {
            alert("You must be logged in to add a vulnerability marker.");
            return;
        }

        try {
            // Add the new document with user information
            await addDoc(collection(db, "vulnerabilities"), {
                lat: marker.lat,
                lng: marker.lng,
                description: marker.description,
                timestamp: new Date(),
                userId: user.uid,           // Add the user's unique ID
                userEmail: user.email       // Add the user's email
            });
        } catch (e) {
            console.error("Error adding document: ", e);
        }
    };
    // --- END OF MODIFICATION ---

    return (
        <div className="map-container" style={{ height: '70vh', width: '100%' }}>
            <MapContainer center={initialPosition} zoom={13} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <AddMarkerOnClick onMarkerAdd={handleAddMarker} />
                {vulnerabilities.map(vuln => (
                    <Marker key={vuln.id} position={[vuln.lat, vuln.lng]}>
                        <Popup>
                            <strong>Vulnerability:</strong> {vuln.description}<br/>
                            <em>Added by: {vuln.userEmail}</em> {/* We can now display who added it! */}
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};

export default MapComponent;