import express, { Request, Response } from 'express';
import cors from 'cors';
       
interface Vehicle {
  id: number;
  brand: string;
  model: string;
  year: number;
  available: boolean;
}

const app = express();
app.use(cors());
app.use(express.json());

let vehicles: Vehicle[] = [
  { id: 1, brand: 'Toyota', model: 'Hilux', year: 2020, available: true },
  { id: 2, brand: 'Chevrolet', model: 'Spark', year: 2018, available: false },
];

function generateId(): number {
  if (vehicles.length === 0) return 1;
  return Math.max(...vehicles.map(v => v.id)) + 1;
}

app.get('/vehicles', (req: Request, res: Response) => {
  return res.json(vehicles);
});

app.get('/available-vehicles', (req: Request, res: Response) => {
  const available = vehicles.filter(v => v.available === true);
  return res.json(available);
});

app.post('/vehicles', (req: Request, res: Response) => {
  const { brand, model, year } = req.body;

  if (!brand || !model || typeof year !== 'number') {
    return res.status(400).json({ message: 'Invalid request body. Required: brand (string), model (string), year (number).' });
  }

  const newVehicle: Vehicle = {
    id: generateId(),
    brand: String(brand),
    model: String(model),
    year: Number(year),
    available: true,
  };

  vehicles.push(newVehicle);

  return res.status(201).json({ message: 'Vehicle added successfully', vehicle: newVehicle });
});

app.put('/vehicles', (req: Request, res: Response) => {
  const { id, brand, model, year, available } = req.body;

  if (typeof id !== 'number' || !brand || !model || typeof year !== 'number' || typeof available !== 'boolean') {
    return res.status(400).json({ message: 'Invalid request body. Required: id (number), brand (string), model (string), year (number), available (boolean).' });
  }

  const index = vehicles.findIndex(v => v.id === id);
  const vehicle: Vehicle = { id, brand: String(brand), model: String(model), year: Number(year), available: Boolean(available) };

  if (index === -1) {
    vehicles.push(vehicle);
    return res.status(201).json({ message: 'Vehicle added successfully' });
  } else {
    vehicles[index] = vehicle;
    return res.json({ message: 'Vehicle updated successfully' });
  }
});

app.patch('/vehicles', (req: Request, res: Response) => {
  const { id } = req.body;
  if (typeof id !== 'number') {
    return res.status(400).json({ message: 'Invalid request body. Required: id (number) and at least one field to update.' });
  }

  const index = vehicles.findIndex(v => v.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  const current = vehicles[index];
  const updated: Vehicle = {
    id: current.id,
    brand: req.body.brand !== undefined ? String(req.body.brand) : current.brand,
    model: req.body.model !== undefined ? String(req.body.model) : current.model,
    year: req.body.year !== undefined ? Number(req.body.year) : current.year,
    available: req.body.available !== undefined ? Boolean(req.body.available) : current.available,
  };

  vehicles[index] = updated;

  return res.json({ message: 'Vehicle partially updated', vehicle: updated });
});

app.delete('/vehicles', (req: Request, res: Response) => {
  const { id } = req.body;
  if (typeof id !== 'number') {
    return res.status(400).json({ message: 'Invalid request body. Required: id (number).' });
  }

  const index = vehicles.findIndex(v => v.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Vehicle not found' });
  }

  vehicles.splice(index, 1);
  return res.json({ message: 'Vehicle deleted successfully' });
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(PORT, () => {
  console.log(`Vehicle Management API running on port ${PORT}`);
});
