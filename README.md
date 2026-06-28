# AI Based Car Racing Prototype

A simple web prototype for an AI car racing project.

## Features

- Dropdown button with multiple algorithm options:
  - BFS Search
  - DFS Search
  - A* Search
  - Genetic Path
- Button to add obstacles / crossing gates to the track
- Four racing cars running on a path
- Multiple track layouts: concentric lanes, figure-eight, and winding circuit
- Unique starting and finish points for each car on four separate circuits
- Racing-style background music loop with on/off toggle
- Track reset functionality

## Usage

1. Open `index.html` in a browser.
2. Select an algorithm from the dropdown.
3. Click `Add Obstacle / Crossing Gate` and then click on the track to place obstacles.
4. Click `Reset Track` to clear obstacles and restart the race.

## Files

- `index.html` - main UI and canvas layout
- `styles.css` - styling for buttons, panels, and the track
- `script.js` - track generation, car movement, obstacle placement, and algorithm simulation
