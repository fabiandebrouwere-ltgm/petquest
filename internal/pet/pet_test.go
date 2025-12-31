package pet

import (
	"testing"
)

func TestPetFeed(t *testing.T) {
	p := New("1", "Rex", "🐶")
	initialHunger := p.Hunger
	p.Feed()

	if p.Hunger >= initialHunger {
		t.Errorf("Expected hunger to decrease, got %d (was %d)", p.Hunger, initialHunger)
	}
	if p.Hunger < 0 {
		t.Errorf("Hunger should not be negative, got %d", p.Hunger)
	}
}

func TestPetPlay(t *testing.T) {
	p := New("1", "Rex", "🐶")
	initialHappiness := p.Happiness
	initialEnergy := p.Energy
	p.Play()

	if p.Happiness <= initialHappiness {
		t.Errorf("Expected happiness to increase, got %d (was %d)", p.Happiness, initialHappiness)
	}
	if p.Energy >= initialEnergy {
		t.Errorf("Expected energy to decrease, got %d (was %d)", p.Energy, initialEnergy)
	}
}

func TestPetSleep(t *testing.T) {
	p := New("1", "Rex", "🐶")
	// Lower energy first to ensure it can increase
	p.Energy = 50
	initialEnergy := p.Energy
	p.Sleep()

	if p.Energy <= initialEnergy {
		t.Errorf("Expected energy to increase, got %d (was %d)", p.Energy, initialEnergy)
	}
	if p.Energy > 100 {
		t.Errorf("Energy should not exceed 100, got %d", p.Energy)
	}
}

func TestPetCriticalMessage(t *testing.T) {
	p := New("1", "Rex", "🐶")
	p.Hunger = 85
	p.Feed() // Should reduce hunger to 65, removing critical state logic if purely based on current state

	// Wait, the requirement says "Si Hunger > 80 : Message automatique".
	// Feed reduces by 20. 85 - 20 = 65. So message should be "Miam/etc" not "J'ai faim".

	p.Hunger = 95
	p.updateMessage("Test")
	if p.Message != "J'ai faim..." {
		t.Errorf("Expected critical hunger message, got %s", p.Message)
	}

	p.Energy = 10
	p.Hunger = 50 // Reset hunger to ensure energy message takes precedence
	p.updateMessage("Test")
	if p.Message != "Je suis fatigué..." {
		t.Errorf("Expected critical energy message, got %s", p.Message)
	}
}
