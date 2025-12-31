package handlers

import (
	"html/template"
	"log"
	"net/http"

	"github.com/username/petquest/internal/pet"
	"github.com/username/petquest/internal/storage"
)

type PetHandler struct {
	Store storage.PetStore
	Tmpl  *template.Template
}

func NewPetHandler(store storage.PetStore) *PetHandler {
	// Parse all templates
	tmpl, err := template.ParseGlob("web/templates/**/*.html")
	if err != nil {
		// Try parsing from root if running from cmd/server
		tmpl, err = template.ParseGlob("../../web/templates/**/*.html")
		if err != nil {
			log.Fatal("Error parsing templates:", err)
		}
	}

	// Also parse index.html separately or include it in glob?
	// The glob **/*.html might not catch root index.html if it's in web/templates/index.html
	// and glob is web/templates/*/*.html vs web/templates/*.html
	// Let's be more specific.

	// Better approach for robust template parsing:

	// Adjust paths if necessary (e.g. testing) - for now assume running from root
	// Ideally we would pass the template engine or path config.
	// Let's stick to parsing glob for simplicity but ensuring we catch them.

	tmpl = template.Must(template.ParseGlob("web/templates/*.html"))
	template.Must(tmpl.ParseGlob("web/templates/partials/*.html"))

	return &PetHandler{
		Store: store,
		Tmpl:  tmpl,
	}
}

// Home renders the main page
func (h *PetHandler) Home(w http.ResponseWriter, r *http.Request) {
	// For MVP, we use a fixed pet ID "1"
	p, err := h.Store.Get("1")
	if err != nil {
		// Create default pet if not exists
		p = pet.New("1", "Rex", "🐶")
		h.Store.Save(p)
	}

	if err := h.Tmpl.ExecuteTemplate(w, "index.html", p); err != nil {
		log.Printf("Error rendering home: %v", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
	}
}

// Feed handles feeding the pet
func (h *PetHandler) Feed(w http.ResponseWriter, r *http.Request) {
	h.handleAction(w, r, func(p *pet.Pet) {
		p.Feed()
	})
}

// Play handles playing with the pet
func (h *PetHandler) Play(w http.ResponseWriter, r *http.Request) {
	h.handleAction(w, r, func(p *pet.Pet) {
		p.Play()
	})
}

// Sleep handles putting the pet to sleep
func (h *PetHandler) Sleep(w http.ResponseWriter, r *http.Request) {
	h.handleAction(w, r, func(p *pet.Pet) {
		p.Sleep()
	})
}

// handleAction is a helper to process pet actions and render updates
func (h *PetHandler) handleAction(w http.ResponseWriter, r *http.Request, action func(*pet.Pet)) {
	p, err := h.Store.Get("1")
	if err != nil {
		http.Error(w, "Pet not found", http.StatusNotFound)
		return
	}

	action(p)
	h.Store.Save(p)

	// Render stats partial
	if err := h.Tmpl.ExecuteTemplate(w, "pet_stats", p); err != nil {
		log.Printf("Error rendering stats: %v", err)
	}

	// Render message partial (OOB - Out Of Band swap)
	if err := h.Tmpl.ExecuteTemplate(w, "pet_message", p); err != nil {
		log.Printf("Error rendering message: %v", err)
	}
}
