# Pathfinding Maze Game

A maze game where you navigate through increasingly complex levels while racing against the clock.

## How to Play

1. **Start the Game**
   - Enter your name in the input field
   - Click "Start Game" to begin

2. **Navigate the Maze**
   - Use arrow keys move your character (S)
   - Find the path from the starting position (top-left) to the goal (F in bottom-right)
   - Avoid walls (black obstacles) - you can only move through empty spaces

3. **Complete Levels**
   - Beat all 10 progressively harder levels
   - Each level increases in size and complexity
   - Your time is tracked across all levels

## Controls

- **Arrow Keys** - Move your character
- **Reset Button** - Restart the current level
- **Quit Button** - Exit to main menu (progress is saved)

## Features

- **10 Challenging Levels** - Grid sizes from 10x10 to 20x20
- **Leaderboard System** - Top 10 scores saved locally
- **Smart Pathfinding** - Game validates solvable paths
- **Time Tracking** - Compete for the fastest completion time
- **Progress Saving** - Quit mid-game and still get on the leaderboard

## Scoring

- **Primary:** Number of levels completed
- **Tiebreaker:** Total time taken (lower is better)

## Technical Details

- Pure HTML/CSS/JavaScript - no dependencies required
- Runs entirely in the browser
- Uses localStorage for leaderboard persistence
- BFS algorithm validates maze solvability
## How to Run

Simply open `index.html` in any modern web browser. No installation required.
