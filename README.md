# 🐶 PetQuest

A simple, educational Tamagotchi web app built with Go, HTMX, and TailwindCSS.

## 🚀 Features

- **Virtual Pet**: Meet Rex, your new digital friend! 🐶
- **Real-time Interactions**: Feed, Play, and Sleep with immediate feedback via HTMX.
- **Dynamic Stats**: Watch Hunger, Happiness, and Energy levels change.
- **Responsive Design**: Looks great on desktop and mobile.

## 🛠 Tech Stack

- **Backend**: Go (Standard Library)
- **Frontend**: HTMX (Interactivity) + TailwindCSS (Styling)
- **Storage**: In-Memory (Thread-safe)

## 🏃‍♂️ Getting Started

### Prerequisites

- [Go 1.22+](https://go.dev/dl/)

### Running Locally

1. Clone the repository
2. Run the server:
   ```bash
   go run cmd/server/main.go
   ```
3. Open [http://localhost:8080](http://localhost:8080) in your browser.

### Testing

Run the unit tests:
```bash
go test ./...
```

## ☁️ Deployment (Fly.io)

1. Install `flyctl`
2. Initialize app (if not already):
   ```bash
   fly launch
   ```
3. Deploy:
   ```bash
   fly deploy
   ```

## 🔮 Next Steps (Sprint 2)

- Persistent storage (SQLite)
- Multiple pets
- Tamagotchi aging system

---
*Created for the "Go + HTMX" learning path.*
