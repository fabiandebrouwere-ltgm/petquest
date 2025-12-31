package storage

import (
	"errors"
	"sync"

	"github.com/username/petquest/internal/pet"
)

// PetStore interface defines how we interact with pet storage
type PetStore interface {
	Get(id string) (*pet.Pet, error)
	Save(p *pet.Pet) error
}

// MemoryStore implements PetStore using an in-memory map
type MemoryStore struct {
	mu   sync.RWMutex
	pets map[string]*pet.Pet
}

// NewMemoryStore creates a new in-memory store
func NewMemoryStore() *MemoryStore {
	return &MemoryStore{
		pets: make(map[string]*pet.Pet),
	}
}

// Get retrieves a pet by ID
func (s *MemoryStore) Get(id string) (*pet.Pet, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	p, ok := s.pets[id]
	if !ok {
		return nil, errors.New("pet not found")
	}
	return p, nil
}

// Save stores or updates a pet
func (s *MemoryStore) Save(p *pet.Pet) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	s.pets[p.ID] = p
	return nil
}
