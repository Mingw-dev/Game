'use client';

import { useState, useEffect } from 'react';

interface Cell {
  x: number;
  y: number;
  visited: boolean;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
}

interface Position {
  x: number;
  y: number;
}

export function MazeGame() {
  const MAZE_WIDTH = 15;
  const MAZE_HEIGHT = 15;
  const CELL_SIZE = 30;

  const [maze, setMaze] = useState<Cell[][]>([]);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 0, y: 0 });
  const [goalPos, setGoalPos] = useState<Position>({ x: MAZE_WIDTH - 1, y: MAZE_HEIGHT - 1 });
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [showPath, setShowPath] = useState(false);
  const [path, setPath] = useState<Position[]>([]);

  // DFS: Tạo mê cung sử dụng Depth-First Search
  const generateMazeDFS = () => {
    const newMaze: Cell[][] = Array.from({ length: MAZE_HEIGHT }, (_, y) =>
      Array.from({ length: MAZE_WIDTH }, (_, x) => ({
        x,
        y,
        visited: false,
        walls: { top: true, right: true, bottom: true, left: true },
      }))
    );

    const stack: Cell[] = [];
    const startCell = newMaze[0][0];
    startCell.visited = true;
    stack.push(startCell);

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const neighbors: Cell[] = [];

      // Kiểm tra các hàng xóm chưa được thăm
      if (current.y > 0 && !newMaze[current.y - 1][current.x].visited) {
        neighbors.push(newMaze[current.y - 1][current.x]);
      }
      if (current.x < MAZE_WIDTH - 1 && !newMaze[current.y][current.x + 1].visited) {
        neighbors.push(newMaze[current.y][current.x + 1]);
      }
      if (current.y < MAZE_HEIGHT - 1 && !newMaze[current.y + 1][current.x].visited) {
        neighbors.push(newMaze[current.y + 1][current.x]);
      }
      if (current.x > 0 && !newMaze[current.y][current.x - 1].visited) {
        neighbors.push(newMaze[current.y][current.x - 1]);
      }

      if (neighbors.length > 0) {
        // Chọn ngẫu nhiên một hàng xóm
        const next = neighbors[Math.floor(Math.random() * neighbors.length)];
        next.visited = true;

        // Xóa tường giữa current và next
        if (next.y < current.y) {
          current.walls.top = false;
          next.walls.bottom = false;
        } else if (next.x > current.x) {
          current.walls.right = false;
          next.walls.left = false;
        } else if (next.y > current.y) {
          current.walls.bottom = false;
          next.walls.top = false;
        } else if (next.x < current.x) {
          current.walls.left = false;
          next.walls.right = false;
        }

        stack.push(next);
      } else {
        stack.pop();
      }
    }

    setMaze(newMaze);
    setPlayerPos({ x: 0, y: 0 });
    setWon(false);
    setMoves(0);
    setPath([]);
    setShowPath(false);
  };

  // BFS: Tìm đường đi ngắn nhất
  const findPathBFS = () => {
    const queue: Array<{ pos: Position; path: Position[] }> = [];
    const visited = new Set<string>();
    const startKey = `${playerPos.x},${playerPos.y}`;
    const goalKey = `${goalPos.x},${goalPos.y}`;

    queue.push({ pos: playerPos, path: [playerPos] });
    visited.add(startKey);

    while (queue.length > 0) {
      const { pos, path: currentPath } = queue.shift()!;

      if (pos.x === goalPos.x && pos.y === goalPos.y) {
        setPath(currentPath);
        setShowPath(true);
        return;
      }

      const current = maze[pos.y]?.[pos.x];
      if (!current) continue;

      // Kiểm tra tất cả các hướng có thể đi
      const directions = [
        { x: pos.x, y: pos.y - 1, wall: 'top' },
        { x: pos.x + 1, y: pos.y, wall: 'right' },
        { x: pos.x, y: pos.y + 1, wall: 'bottom' },
        { x: pos.x - 1, y: pos.y, wall: 'left' },
      ];

      for (const dir of directions) {
        if (dir.x >= 0 && dir.x < MAZE_WIDTH && dir.y >= 0 && dir.y < MAZE_HEIGHT) {
          const key = `${dir.x},${dir.y}`;
          if (!visited.has(key) && !current.walls[dir.wall as keyof typeof current.walls]) {
            visited.add(key);
            queue.push({ pos: { x: dir.x, y: dir.y }, path: [...currentPath, { x: dir.x, y: dir.y }] });
          }
        }
      }
    }
  };

  useEffect(() => {
    generateMazeDFS();
  }, []);

  useEffect(() => {
    if (playerPos.x === goalPos.x && playerPos.y === goalPos.y) {
      setWon(true);
    }
  }, [playerPos]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (won) return;

    const current = maze[playerPos.y]?.[playerPos.x];
    if (!current) return;

    let newPos = playerPos;

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (!current.walls.top && playerPos.y > 0) {
          newPos = { x: playerPos.x, y: playerPos.y - 1 };
          e.preventDefault();
        }
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (!current.walls.bottom && playerPos.y < MAZE_HEIGHT - 1) {
          newPos = { x: playerPos.x, y: playerPos.y + 1 };
          e.preventDefault();
        }
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (!current.walls.left && playerPos.x > 0) {
          newPos = { x: playerPos.x - 1, y: playerPos.y };
          e.preventDefault();
        }
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (!current.walls.right && playerPos.x < MAZE_WIDTH - 1) {
          newPos = { x: playerPos.x + 1, y: playerPos.y };
          e.preventDefault();
        }
        break;
    }

    if (newPos !== playerPos) {
      setPlayerPos(newPos);
      setMoves(moves + 1);
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, maze, won]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-purple-100 p-4 font-sans">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-2xl w-full">
        <h1 className="text-4xl font-bold text-center text-blue-600 mb-2">Mê Cung Thú Vị</h1>
        <p className="text-center text-gray-600 mb-6">Sử dụng mũi tên hoặc WASD để di chuyển</p>

        {/* Thông tin trò chơi */}
        <div className="grid grid-cols-3 gap-4 mb-6 text-center">
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Bước đi</p>
            <p className="text-2xl font-bold text-blue-600">{moves}</p>
          </div>
          <div className="bg-yellow-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Vị trí</p>
            <p className="text-2xl font-bold text-yellow-600">({playerPos.x}, {playerPos.y})</p>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <p className="text-sm text-gray-600">Đích</p>
            <p className="text-2xl font-bold text-green-600">✓</p>
          </div>
        </div>

        {/* Vẽ mê cung */}
        <div className="flex justify-center mb-6 overflow-auto">
          <svg
            width={MAZE_WIDTH * CELL_SIZE}
            height={MAZE_HEIGHT * CELL_SIZE}
            className="border-4 border-gray-800 bg-white rounded-lg"
          >
            {/* Vẽ các tường */}
            {maze.map((row) =>
              row.map((cell) => (
                <g key={`${cell.x},${cell.y}`}>
                  {cell.walls.top && (
                    <line
                      x1={cell.x * CELL_SIZE}
                      y1={cell.y * CELL_SIZE}
                      x2={(cell.x + 1) * CELL_SIZE}
                      y2={cell.y * CELL_SIZE}
                      stroke="#2d2d2d"
                      strokeWidth="2"
                    />
                  )}
                  {cell.walls.right && (
                    <line
                      x1={(cell.x + 1) * CELL_SIZE}
                      y1={cell.y * CELL_SIZE}
                      x2={(cell.x + 1) * CELL_SIZE}
                      y2={(cell.y + 1) * CELL_SIZE}
                      stroke="#2d2d2d"
                      strokeWidth="2"
                    />
                  )}
                  {cell.walls.bottom && (
                    <line
                      x1={cell.x * CELL_SIZE}
                      y1={(cell.y + 1) * CELL_SIZE}
                      x2={(cell.x + 1) * CELL_SIZE}
                      y2={(cell.y + 1) * CELL_SIZE}
                      stroke="#2d2d2d"
                      strokeWidth="2"
                    />
                  )}
                  {cell.walls.left && (
                    <line
                      x1={cell.x * CELL_SIZE}
                      y1={cell.y * CELL_SIZE}
                      x2={cell.x * CELL_SIZE}
                      y2={(cell.y + 1) * CELL_SIZE}
                      stroke="#2d2d2d"
                      strokeWidth="2"
                    />
                  )}
                </g>
              ))
            )}

            {/* Vẽ đường đi gợi ý (BFS) */}
            {showPath &&
              path.map((pos, idx) => (
                idx < path.length - 1 && (
                  <circle
                    key={`path-${idx}`}
                    cx={pos.x * CELL_SIZE + CELL_SIZE / 2}
                    cy={pos.y * CELL_SIZE + CELL_SIZE / 2}
                    r="4"
                    fill="#FFD700"
                    opacity="0.6"
                  />
                )
              ))}

            {/* Vẽ điểm đích */}
            <circle
              cx={goalPos.x * CELL_SIZE + CELL_SIZE / 2}
              cy={goalPos.y * CELL_SIZE + CELL_SIZE / 2}
              r={CELL_SIZE / 3}
              fill="#FF6B6B"
            />
            <text
              x={goalPos.x * CELL_SIZE + CELL_SIZE / 2}
              y={goalPos.y * CELL_SIZE + CELL_SIZE / 2 + 5}
              textAnchor="middle"
              fontSize="16"
              fill="white"
              fontWeight="bold"
            >
              🎯
            </text>

            {/* Vẽ nhân vật */}
            <circle
              cx={playerPos.x * CELL_SIZE + CELL_SIZE / 2}
              cy={playerPos.y * CELL_SIZE + CELL_SIZE / 2}
              r={CELL_SIZE / 3}
              fill="#4A90E2"
            />
            <text
              x={playerPos.x * CELL_SIZE + CELL_SIZE / 2}
              y={playerPos.y * CELL_SIZE + CELL_SIZE / 2 + 5}
              textAnchor="middle"
              fontSize="16"
              fill="white"
              fontWeight="bold"
            >
              🐜
            </text>
          </svg>
        </div>

        {/* Nút điều khiển */}
        <div className="flex gap-3 justify-center mb-6 flex-wrap">
          <button
            onClick={generateMazeDFS}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Mê Cung Mới
          </button>
          <button
            onClick={findPathBFS}
            className="px-6 py-2 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 transition-colors disabled:opacity-50"
            disabled={!maze.length}
          >
            Gợi Ý Đường Đi
          </button>
        </div>

        {/* Trạng thái thắng */}
        {won && (
          <div className="bg-green-100 border-2 border-green-500 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-green-600 mb-2">Chiến Thắng!</p>
            <p className="text-gray-700 mb-3">Bạn đã hoàn thành mê cung với {moves} bước đi!</p>
            <button
              onClick={generateMazeDFS}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700"
            >
              Chơi Lại
            </button>
          </div>
        )}

        {/* Hướng dẫn */}
        <div className="mt-6 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
          <p className="font-semibold mb-2">Hướng dẫn chơi:</p>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>DFS (Depth-First Search):</strong> Thuật toán tạo mê cung - khám phá sâu vào các đường cùng một lúc</li>
            <li><strong>BFS (Breadth-First Search):</strong> Thuật toán tìm đường ngắn nhất - khám phá từng tầng một</li>
            <li>Di chuyển bằng phím mũi tên hoặc WASD</li>
            <li>Tìm đường từ góc trên trái đến góc dưới phải</li>
            <li>Nhấn "Gợi Ý Đường Đi" để xem đường ngắn nhất!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}