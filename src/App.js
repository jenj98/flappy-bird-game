import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [birdY, setBirdY] = useState(250);
  const [pipes, setPipes] = useState([]);
  const [velocity, setVelocity] = useState(0);

  const GRAVITY = 0.5;
  const JUMP_FORCE = -8;
  const PIPE_WIDTH = 50;
  const PIPE_GAP = 150;
  const PIPE_SPEED = 2;

  const jump = useCallback(() => {
    if (!gameOver) {
      setVelocity(JUMP_FORCE);
    }
  }, [gameOver]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setBirdY(250);
    setVelocity(0);
    setPipes([]);
  };

  const resetGame = () => {
    setGameStarted(false);
    setGameOver(false);
    setScore(0);
    setBirdY(250);
    setVelocity(0);
    setPipes([]);
  };

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!gameStarted) {
          startGame();
        } else {
          jump();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameStarted, jump]);

  // Game loop
  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const gameLoop = setInterval(() => {
      // Update bird position
      setBirdY(prevY => {
        const newY = prevY + velocity;
        if (newY < 0 || newY > 500) {
          setGameOver(true);
          return prevY;
        }
        return newY;
      });

      // Update velocity (gravity)
      setVelocity(prevV => prevV + GRAVITY);

      // Update pipes
      setPipes(prevPipes => {
        // Move pipes left
        const movedPipes = prevPipes.map(pipe => ({
          ...pipe,
          x: pipe.x - PIPE_SPEED
        })).filter(pipe => pipe.x > -PIPE_WIDTH);

        // Add new pipe if needed
        if (movedPipes.length === 0 || movedPipes[movedPipes.length - 1].x < 300) {
          const pipeHeight = Math.random() * 200 + 100;
          movedPipes.push({
            x: 400,
            height: pipeHeight,
            passed: false
          });
        }

        // Check collision and score
        movedPipes.forEach(pipe => {
          if (!pipe.passed && pipe.x < 50) {
            pipe.passed = true;
            setScore(prev => prev + 1);
          }

          // Collision detection
          if (pipe.x < 50 + 30 && pipe.x + PIPE_WIDTH > 50) {
            if (birdY < pipe.height || birdY + 30 > pipe.height + PIPE_GAP) {
              setGameOver(true);
            }
          }
        });

        return movedPipes;
      });
    }, 16); // ~60 FPS

    return () => clearInterval(gameLoop);
  }, [gameStarted, gameOver, velocity]);

  return (
    <div className="App" onClick={jump}>
      <div className="game-container">
        <div className="header">
          <h1>Flappy Bird</h1>
          {gameStarted && <div className="score">Score: {score}</div>}
        </div>
        
        <div className="game-area">
          {!gameStarted && (
            <div className="start-screen">
              <h2>Click or Press Space to Start</h2>
              <p>Click or press spacebar to make the bird jump</p>
            </div>
          )}
          
          {gameOver && (
            <div className="game-over">
              <h2>Game Over!</h2>
              <p>Final Score: {score}</p>
              <button onClick={resetGame}>Play Again</button>
            </div>
          )}
          
          <div 
            className="bird"
            style={{ top: `${birdY}px` }}
          >
            <div className="eyebrow"></div>
            <div className="beak"></div>
          </div>
          
          {pipes.map((pipe, index) => (
            <div key={index}>
              <div 
                className="pipe top-pipe"
                style={{
                  left: `${pipe.x}px`,
                  height: `${pipe.height}px`
                }}
              />
              <div 
                className="pipe bottom-pipe"
                style={{
                  left: `${pipe.x}px`,
                  top: `${pipe.height + PIPE_GAP}px`
                }}
              />
            </div>
          ))}
        </div>
        
        {!gameStarted && !gameOver && (
          <div className="instructions">
            <p>How to play:</p>
            <ul>
              <li>Click or press SPACEBAR to make the bird jump</li>
              <li>Avoid the pipes</li>
              <li>Try to get the highest score!</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
