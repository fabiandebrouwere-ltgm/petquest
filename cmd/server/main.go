package main

import (
	"log"
	"net/http"
	"os"

	"github.com/username/petquest/internal/storage"
	"github.com/username/petquest/web/handlers"
)

func main() {
	// 1. Initialize Storage (In-Memory)
	store := storage.NewMemoryStore()

	// 2. Initialize Handlers
	petHandler := handlers.NewPetHandler(store)

	// 3. Setup Router (Standard Library)
	mux := http.NewServeMux()

	// Static Files
	fs := http.FileServer(http.Dir("static"))
	mux.Handle("GET /static/", http.StripPrefix("/static/", fs))

	// Routes
	mux.HandleFunc("GET /{$}", petHandler.Home)
	mux.HandleFunc("POST /pet/feed", petHandler.Feed)
	mux.HandleFunc("POST /pet/play", petHandler.Play)
	mux.HandleFunc("POST /pet/sleep", petHandler.Sleep)

	// 4. Server Configuration
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("🐶 PetQuest starting on port %s...", port)
	log.Printf("👉 http://localhost:%s", port)

	// 5. Start Server
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
