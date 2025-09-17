// client/src/pages/MapPage.js
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import axios from 'axios';
import { db } from '../firebase'; // Firestore instance
import { collection, addDoc, query, onSnapshot } from "firebase/firestore";

// Component to handle adding markers on click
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


const MapPage = () => {
    // Lucknow, India coordinates
    const initialPosition = [26.8467, 80.9462];
    const [weather, setWeather] = useState(null);
    const [vulnerabilities, setVulnerabilities] = useState([]);

    // Fetch weather data for the initial position
    useEffect(() => {
        const fetchWeather = async () => {
            try {
                // Make sure your backend server is running on localhost:5001
                const response = await axios.get(`http://localhost:5001/api/weather?lat=${initialPosition[0]}&lon=${initialPosition[1]}`);
                setWeather(response.data);
            } catch (error) {
                console.error("Error fetching weather data:", error);
            }
        };
        fetchWeather();
    }, []); // Empty dependency array means this runs once on mount

    // Listen for real-time updates from Firestore
    useEffect(() => {
        const q = query(collection(db, "vulnerabilities"));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const markers = [];
            querySnapshot.forEach((doc) => {
                markers.push({ id: doc.id, ...doc.data() });
            });
            setVulnerabilities(markers);
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);

    // Function to add a new vulnerability to Firestore
    const handleAddMarker = async (marker) => {
        try {
            const docRef = await addDoc(collection(db, "vulnerabilities"), {
                lat: marker.lat,
                lng: marker.lng,
                description: marker.description,
                timestamp: new Date()
            });
            console.log("Document written with ID: ", docRef.id);
        } catch (e) {
            console.error("Error adding document: ", e);
        }
    };


    return (
        <div className="page-container">
            <div className="map-container">
                <MapContainer center={initialPosition} zoom={13} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <AddMarkerOnClick onMarkerAdd={handleAddMarker} />
                    {vulnerabilities.map(vuln => (
                         <Marker key={vuln.id} position={[vuln.lat, vuln.lng]}>
                            <Popup>
                                <strong>Vulnerability:</strong><br />{vuln.description}
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
            <div className="info-panel">
                <h3>Weather in Lucknow</h3>
                {weather ? (
                    <div>
                        <p><strong>Temperature:</strong> {weather.main.temp}°C</p>
                        <p><strong>Feels Like:</strong> {weather.main.feels_like}°C</p>
                        <p><strong>Condition:</strong> {weather.weather[0].description}</p>
                        <p><strong>Humidity:</strong> {weather.main.humidity}%</p>
                        <p><strong>Wind Speed:</strong> {weather.wind.speed} m/s</p>
                    </div>
                ) : (
                    <p>Loading weather data...</p>
                )}
                <hr/>
                <h3>Instructions</h3>
                <p>Click anywhere on the map to add a new vulnerability marker. All markers are saved in real-time for everyone to see.</p>
                 <h3>Logged Vulnerabilities</h3>
                <ul>
                    {vulnerabilities.map(vuln => (
                        <li key={vuln.id}>{vuln.description}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default MapPage;