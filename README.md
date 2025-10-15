# Zephyr DTS Studio

A web-based Device Tree Visualizer and Editor for Zephyr RTOS.

## Features

- **Board Selection**: Browse and select from available Zephyr boards
- **Device Tree Editor**: Edit DTS files with Monaco Editor (VS Code editor)
- **Live Visualization**: Interactive tree visualization using D3.js
- **Online Compilation**: Compile device trees using DTC (Device Tree Compiler)
- **Project Creation**: Create new board projects based on existing templates
- **Modern UI**: Responsive design with Tailwind CSS

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Monaco Editor, D3.js
- **Backend**: Node.js, Express, CORS
- **Integration**: Direct access to Zephyr RTOS device tree files

## Getting Started

### Prerequisites

- Node.js 16+
- Zephyr RTOS repository (this project assumes it's located at `../../../zephyr` relative to the project root)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd zephyr-dts-studio
   ```

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   node server.js
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Select a Board**: Choose from the dropdown to load an existing device tree
2. **Edit**: Modify the DTS content in the Monaco editor
3. **Visualize**: See the tree structure update in real-time
4. **Compile**: Click "Compile DT" to validate the syntax
5. **Create Project**: Generate new board configurations

## API Endpoints

- `GET /api/boards` - List available boards
- `GET /api/dt/:arch/:board` - Load device tree for a board
- `POST /api/compile` - Compile device tree
- `POST /api/create-project` - Create new board project

## Development

The project uses:
- React Scripts for frontend build
- Express.js for backend API
- Tailwind CSS for styling
- D3.js for data visualization
- Monaco Editor for code editing

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the Apache License 2.0.