const createApp = require('./framework');
const fs = require('fs').promises;
const path = require('path');

const app = createApp();

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.pathname}`);
  next();
});

app.use((req, res, next) => {
  if (req.headers['content-type'] !== 'application/json' && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
    res.status(400).json({ error: 'Content-Type must be application/json' });
    return;
  }
  next();
});

const DATA_PATH = path.join(__dirname, 'data');

const readJSON = async (filename) => {
  try {
    const data = await fs.readFile(path.join(DATA_PATH, filename), 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const writeJSON = async (filename, data) => {
  await fs.writeFile(path.join(DATA_PATH, filename), JSON.stringify(data, null, 2));
};

app.get('/components', async (req, res) => {
  const components = await readJSON('components.json');
  res.json(components);
});

app.get('/components/:id', async (req, res) => {
  const components = await readJSON('components.json');
  const component = components.find(c => c.id == req.params.id);
  
  if (!component) {
    res.status(404).json({ error: 'Component not found' });
    return;
  }
  
  res.json(component);
});

app.post('/components', async (req, res) => {
  const components = await readJSON('components.json');
  const newComponent = {
    id: components.length > 0 ? Math.max(...components.map(c => c.id)) + 1 : 1,
    name: req.body.name || `Component ${Date.now()}`,
    type: req.body.type || 'пассивный',
    specifications: req.body.specifications || ['стандарт'],
    voltage: req.body.voltage || 12,
    isAnalog: req.body.isAnalog || true,
    manufactureDate: req.body.manufactureDate || new Date().toISOString().split('T')[0],
    price: req.body.price || 5.0
  };
  
  components.push(newComponent);
  await writeJSON('components.json', components);
  res.status(201).json(newComponent);
});

app.put('/components/:id', async (req, res) => {
  let components = await readJSON('components.json');
  const index = components.findIndex(c => c.id == req.params.id);
  
  if (index === -1) {
    res.status(404).json({ error: 'Component not found' });
    return;
  }
  
  components[index] = { ...components[index], ...req.body, id: parseInt(req.params.id) };
  await writeJSON('components.json', components);
  res.json(components[index]);
});

app.patch('/components/:id', async (req, res) => {
  let components = await readJSON('components.json');
  const index = components.findIndex(c => c.id == req.params.id);
  
  if (index === -1) {
    res.status(404).json({ error: 'Component not found' });
    return;
  }
  
  const randomValue = Math.random().toString(36).substring(7);
  const patchData = { ...req.body, calibrationCode: randomValue };
  
  components[index] = { ...components[index], ...patchData };
  await writeJSON('components.json', components);
  res.json(components[index]);
});

app.delete('/components/:id', async (req, res) => {
  let components = await readJSON('components.json');
  const initialLength = components.length;
  components = components.filter(c => c.id != req.params.id);
  
  if (components.length === initialLength) {
    res.status(404).json({ error: 'Component not found' });
    return;
  }
  
  await writeJSON('components.json', components);
  res.status(204).end();
});

app.get('/circuits', async (req, res) => {
  const circuits = await readJSON('circuits.json');
  res.json(circuits);
});

app.get('/circuits/:id', async (req, res) => {
  const circuits = await readJSON('circuits.json');
  const circuit = circuits.find(c => c.id == req.params.id);
  
  if (!circuit) {
    res.status(404).json({ error: 'Circuit not found' });
    return;
  }
  
  res.json(circuit);
});

app.post('/circuits', async (req, res) => {
  const circuits = await readJSON('circuits.json');
  const newCircuit = {
    id: circuits.length > 0 ? Math.max(...circuits.map(c => c.id)) + 1 : 1,
    componentId: req.body.componentId || 1,
    projectId: req.body.projectId || `PROJ${Date.now().toString().slice(-4)}`,
    connectionDate: req.body.connectionDate || new Date().toISOString(),
    current: req.body.current || 0.01,
    isActive: req.body.isActive || false,
    power: req.body.power || 0.1,
    connectedPins: req.body.connectedPins || []
  };
  
  circuits.push(newCircuit);
  await writeJSON('circuits.json', circuits);
  res.status(201).json(newCircuit);
});

app.put('/circuits/:id', async (req, res) => {
  let circuits = await readJSON('circuits.json');
  const index = circuits.findIndex(c => c.id == req.params.id);
  
  if (index === -1) {
    res.status(404).json({ error: 'Circuit not found' });
    return;
  }
  
  circuits[index] = { ...circuits[index], ...req.body, id: parseInt(req.params.id) };
  await writeJSON('circuits.json', circuits);
  res.json(circuits[index]);
});

app.patch('/circuits/:id', async (req, res) => {
  let circuits = await readJSON('circuits.json');
  const index = circuits.findIndex(c => c.id == req.params.id);
  
  if (index === -1) {
    res.status(404).json({ error: 'Circuit not found' });
    return;
  }
  
  const patchData = { ...req.body, lastTested: new Date().toISOString() };
  circuits[index] = { ...circuits[index], ...patchData };
  await writeJSON('circuits.json', circuits);
  res.json(circuits[index]);
});

app.delete('/circuits/:id', async (req, res) => {
  let circuits = await readJSON('circuits.json');
  const initialLength = circuits.length;
  circuits = circuits.filter(c => c.id != req.params.id);
  
  if (circuits.length === initialLength) {
    res.status(404).json({ error: 'Circuit not found' });
    return;
  }
  
  await writeJSON('circuits.json', circuits);
  res.status(204).end();
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Electrotechnics Server running on http://localhost:${PORT}`);
  console.log('\nAvailable routes:');
  console.log('  Components:');
  console.log(`    GET    http://localhost:${PORT}/components`);
  console.log(`    GET    http://localhost:${PORT}/components/1`);
  console.log(`    POST   http://localhost:${PORT}/components`);
  console.log(`    PUT    http://localhost:${PORT}/components/1`);
  console.log(`    PATCH  http://localhost:${PORT}/components/1`);
  console.log(`    DELETE http://localhost:${PORT}/components/1`);
  console.log('  Circuits:');
  console.log(`    GET    http://localhost:${PORT}/circuits`);
  console.log(`    GET    http://localhost:${PORT}/circuits/1`);
  console.log(`    POST   http://localhost:${PORT}/circuits`);
  console.log(`    PUT    http://localhost:${PORT}/circuits/1`);
  console.log(`    PATCH  http://localhost:${PORT}/circuits/1`);
  console.log(`    DELETE http://localhost:${PORT}/circuits/1`);
});