import express from 'express';
import cors from 'cors';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { readDb, writeDb } from './db';
import { RegistrationStatus, VehicleRecord } from '../types';

// FIX: Polyfill __dirname for ES Modules
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' })); // For base64 images

// API routes
app.post('/api/vehicles', async (req, res) => {
    try {
        const { ownerName, ownerPhone, vehicleType, plateNumber, vehiclePhotoUrl, driverPhotoUrl } = req.body;

        if (!ownerName || !plateNumber || !vehiclePhotoUrl || !driverPhotoUrl) {
            return res.status(400).json({ message: 'Missing required fields.' });
        }
        
        const db = await readDb();

        const issueDate = new Date();
        const expiryDate = new Date();
        expiryDate.setFullYear(issueDate.getFullYear() + 1);

        const newRecord: VehicleRecord = {
            tokenId: uuidv4(),
            ownerName,
            ownerPhone,
            vehicleType,
            plateNumber,
            issueDate: issueDate.toISOString(),
            expiryDate: expiryDate.toISOString(),
            vehiclePhotoUrl,
            driverPhotoUrl,
            signature: `signed_${uuidv4()}`, // Mock signature
            status: RegistrationStatus.VALID,
        };

        db.vehicles.push(newRecord);
        await writeDb(db);

        // Respond with data needed for QR code
        res.status(201).json({ 
            tokenId: newRecord.tokenId,
            expiryDate: newRecord.expiryDate,
        });

    } catch (error) {
        console.error('Error enrolling vehicle:', error);
        res.status(500).json({ message: 'Failed to enroll vehicle.' });
    }
});

app.get('/api/vehicles', async (req, res) => {
    try {
        const db = await readDb();
        // Sort by issue date, newest first
        const sortedVehicles = [...db.vehicles].sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
        res.json(sortedVehicles);
    } catch (error) {
        console.error('Error fetching vehicles:', error);
        res.status(500).json({ message: 'Failed to fetch vehicles.' });
    }
});

app.get('/api/vehicles/:tokenId', async (req, res) => {
    try {
        const db = await readDb();
        const vehicle = db.vehicles.find(v => v.tokenId === req.params.tokenId);
        if (vehicle) {
            res.json(vehicle);
        } else {
            res.status(404).json({ message: 'Vehicle not found.' });
        }
    } catch (error) {
        console.error('Error fetching vehicle:', error);
        res.status(500).json({ message: 'Failed to fetch vehicle.' });
    }
});

app.patch('/api/vehicles/:tokenId', async (req, res) => {
    try {
        const { status } = req.body;
        if (!status || !Object.values(RegistrationStatus).includes(status)) {
            return res.status(400).json({ message: 'Invalid status provided.' });
        }

        const db = await readDb();
        const vehicleIndex = db.vehicles.findIndex(v => v.tokenId === req.params.tokenId);
        
        if (vehicleIndex === -1) {
            return res.status(404).json({ message: 'Vehicle not found.' });
        }

        db.vehicles[vehicleIndex].status = status;
        await writeDb(db);
        res.json(db.vehicles[vehicleIndex]);

    } catch (error) {
        console.error('Error updating vehicle status:', error);
        res.status(500).json({ message: 'Failed to update vehicle status.' });
    }
});

// Serve frontend files
// The path needs to be relative to the final JS file location in `dist`
const frontendPath = path.join(__dirname, '..', '..');
app.use(express.static(frontendPath));

// Catch-all to serve index.html for any other request
app.get('*', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});