import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import DTVisualizer from './DTVisualizer';

function App() {
  const [boards, setBoards] = useState<string[]>([]);
  const [selectedBoard, setSelectedBoard] = useState<string>('');
  const [dtContent, setDtContent] = useState<string>('');
  const [newBoardName, setNewBoardName] = useState<string>('');
  const [newArch, setNewArch] = useState<string>('');
  const [baseBoard, setBaseBoard] = useState<string>('');

  useEffect(() => {
    fetch('http://localhost:3001/api/boards')
      .then(res => res.json())
      .then(data => setBoards(data.boards))
      .catch(err => console.error('Failed to fetch boards:', err));
  }, []);

  const loadDT = (board: string) => {
    const [arch, boardName] = board.split('/');
    fetch(`http://localhost:3001/api/dt/${arch}/${boardName}`)
      .then(res => res.json())
      .then(data => setDtContent(data.dt || ''))
      .catch(err => console.error('Failed to load DT:', err));
  };

  const compileDT = () => {
    fetch('http://localhost:3001/api/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dtContent, arch: selectedBoard.split('/')[0], board: selectedBoard.split('/')[1] })
    })
      .then(res => res.json())
      .then(data => alert(data.success ? 'Compiled successfully' : 'Compilation failed'));
  };

  const createProject = () => {
    fetch('http://localhost:3001/api/create-project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ boardName: newBoardName, arch: newArch, baseBoard })
    })
      .then(res => res.json())
      .then(data => alert(data.success ? 'Project created' : 'Failed'));
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-blue-600">Zephyr DTS Studio</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Board</label>
              <select 
                onChange={(e) => { setSelectedBoard(e.target.value); loadDT(e.target.value); }}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select a board</option>
                {boards.map(board => <option key={board} value={board}>{board}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Create New Project</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Board Name</label>
              <input 
                placeholder="Board Name" 
                value={newBoardName} 
                onChange={(e) => setNewBoardName(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Architecture</label>
              <input 
                placeholder="Arch" 
                value={newArch} 
                onChange={(e) => setNewArch(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Base Board</label>
              <select 
                value={baseBoard} 
                onChange={(e) => setBaseBoard(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select Base Board</option>
                {boards.map(board => <option key={board} value={board.split('/')[1]}>{board}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <button 
                onClick={createProject}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
              >
                Create
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Device Tree Editor</h2>
            <Editor
              height="500px"
              language="dts"
              value={dtContent}
              onChange={(value) => setDtContent(value || '')}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                roundedSelection: false,
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
            <div className="mt-4">
              <button 
                onClick={compileDT}
                className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Validate DT Syntax
              </button>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <DTVisualizer dtContent={dtContent} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;