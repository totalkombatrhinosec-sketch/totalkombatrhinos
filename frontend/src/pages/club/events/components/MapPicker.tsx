import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in Leaflet + Vite/Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapPickerProps {
    position: { lat: number; lng: number } | null;
    onChange: (position: { lat: number; lng: number }) => void;
}

const LocationMarker: React.FC<{
    position: { lat: number; lng: number } | null;
    onChange: (pos: { lat: number; lng: number }) => void;
}> = ({ position, onChange }) => {
    
    useMapEvents({
        click(e) {
            onChange({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });

    return position === null ? null : (
        <Marker position={position}></Marker>
    );
};

export const MapPicker: React.FC<MapPickerProps> = ({ position, onChange }) => {
    // Default center to a general location (e.g., Ecuador if the user is from Ibarra, but can be anywhere)
    const [center] = useState<{lat: number, lng: number}>({ lat: 0.3516, lng: -78.1222 }); // Ibarra roughly

    return (
        <div className="w-full h-64 rounded-xl overflow-hidden border border-gray-200 z-0 relative">
            <MapContainer 
                center={position || center} 
                zoom={13} 
                scrollWheelZoom={true} 
                style={{ height: '100%', width: '100%', zIndex: 0 }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker position={position} onChange={onChange} />
            </MapContainer>
        </div>
    );
};
