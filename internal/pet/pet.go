package pet

import (
	"math/rand"
	"time"
)

// Pet structure representing our Tamagotchi
type Pet struct {
	ID        string
	Name      string
	Emoji     string
	Hunger    int // 0-100 (100 = starving)
	Happiness int // 0-100 (100 = very happy)
	Energy    int // 0-100 (100 = full energy)
	Message   string
	CreatedAt time.Time
}

// New creates a new Pet with default values
func New(id, name, emoji string) *Pet {
	return &Pet{
		ID:        id,
		Name:      name,
		Emoji:     emoji,
		Hunger:    50,
		Happiness: 50,
		Energy:    50,
		Message:   "Hello! I'm your new pet!",
		CreatedAt: time.Now(),
	}
}

// clamp ensures a value stays within 0-100 range
func clamp(val int) int {
	if val < 0 {
		return 0
	}
	if val > 100 {
		return 100
	}
	return val
}

// updateMessage checks vital signs and updates the message if critical
func (p *Pet) updateMessage(actionMsg string) {
	p.Message = actionMsg

	// Critical status overrides action message
	if p.Hunger > 80 {
		p.Message = "J'ai faim..."
	} else if p.Energy < 20 {
		p.Message = "Je suis fatigué..."
	}
}

// Feed decreases Hunger and updates Message
func (p *Pet) Feed() {
	p.Hunger = clamp(p.Hunger - 20)

	messages := []string{"Miam! 🍖", "Délicieux!", "Merci!"}
	msg := messages[rand.Intn(len(messages))]

	p.updateMessage(msg)
}

// Play increases Happiness, decreases Energy, and updates Message
func (p *Pet) Play() {
	p.Happiness = clamp(p.Happiness + 15)
	p.Energy = clamp(p.Energy - 10)

	messages := []string{"Trop fun! 🎾", "Encore!", "Youpi!"}
	msg := messages[rand.Intn(len(messages))]

	p.updateMessage(msg)
}

// Sleep increases Energy and updates Message
func (p *Pet) Sleep() {
	p.Energy = clamp(p.Energy + 30)

	messages := []string{"Zzz... 😴", "Bonne sieste!", "Repos bien mérité"}
	msg := messages[rand.Intn(len(messages))]

	p.updateMessage(msg)
}
