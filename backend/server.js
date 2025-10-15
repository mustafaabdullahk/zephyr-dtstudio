const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;
const ZEPHYR_PATH = '..'; // Hardcoded path

app.use(cors());
app.use(express.json());

// Endpoint to list available boards
app.get('/api/boards', (req, res) => {
  try {
    console.log('Boards path:', ZEPHYR_PATH);
    const boardsPath = path.join(ZEPHYR_PATH, 'boards');
    console.log('Boards path exists:', fs.existsSync(boardsPath));
    const archs = fs.readdirSync(boardsPath).filter(dir => fs.statSync(path.join(boardsPath, dir)).isDirectory());
    console.log('Archs:', archs);
    const boards = [];
    archs.forEach(arch => {
      const archPath = path.join(boardsPath, arch);
      const boardDirs = fs.readdirSync(archPath).filter(dir => fs.statSync(path.join(archPath, dir)).isDirectory());
      boardDirs.forEach(board => boards.push(`${arch}/${board}`));
    });
    console.log('Boards:', boards);
    res.json({ boards });
  } catch (error) {
    console.error('Error in /api/boards:', error);
    res.status(500).json({ error: 'Failed to list boards' });
  }
});

// Endpoint to load device tree for a board
app.get('/api/dt/:arch/:board', (req, res) => {
  const { arch, board } = req.params;
  try {
    const dtPath = path.join(ZEPHYR_PATH, 'boards', arch, board, `${board}.dts`);
    if (fs.existsSync(dtPath)) {
      const dtContent = fs.readFileSync(dtPath, 'utf8');
      res.json({ dt: dtContent });
    } else {
      res.status(404).json({ error: 'DT file not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to load DT' });
  }
});

// Endpoint to compile DT
app.post('/api/compile', (req, res) => {
  const { dtContent, arch, board } = req.body;
  if (!dtContent || !arch || !board) {
    return res.status(400).json({ error: 'Missing dtContent, arch, or board' });
  }
  const tempDir = path.join(__dirname, 'temp');
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);
  const dtFile = path.join(tempDir, 'test.dts');
  fs.writeFileSync(dtFile, dtContent);

  // Use DTC if available, or simulate
  // exec(`dtc -I dts -O dtb ${dtFile} -o ${tempDir}/test.dtb`, (error, stdout, stderr) => {
  //   fs.unlinkSync(dtFile);
  //   if (fs.existsSync(`${tempDir}/test.dtb`)) fs.unlinkSync(`${tempDir}/test.dtb`);
  //   res.json({ success: !error, output: stdout, error: stderr });
  // });
  // Simulate success
  fs.unlinkSync(dtFile);
  res.json({ success: true, output: 'Compilation simulated successfully', error: '' });
});

// Endpoint to create new project
app.post('/api/create-project', (req, res) => {
  const { boardName, arch, baseBoard } = req.body;
  try {
    const basePath = path.join(ZEPHYR_PATH, 'boards', arch, baseBoard, `${baseBoard}.dts`);
    if (!fs.existsSync(basePath)) {
      return res.status(404).json({ error: 'Base board not found' });
    }
    const baseContent = fs.readFileSync(basePath, 'utf8');
    // Modify for new board
    const newContent = baseContent.replace(new RegExp(baseBoard, 'g'), boardName);
    const newDir = path.join(ZEPHYR_PATH, 'boards', arch, boardName);
    if (!fs.existsSync(newDir)) fs.mkdirSync(newDir, { recursive: true });
    fs.writeFileSync(path.join(newDir, `${boardName}.dts`), newContent);
    res.json({ success: true, message: 'Project created' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});