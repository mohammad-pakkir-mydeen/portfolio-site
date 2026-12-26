## ADDED Requirements

### Requirement: Themes that differ
Each theme SHALL have its own background, accent colour, heading font, corner shape and 3D light. Body text SHALL have a contrast of at least 4.5 to 1 in every theme.

#### Scenario: Switch theme
- **WHEN** the visitor picks a theme
- **THEN** the whole page changes, 3D included, and the choice is kept for the next visit

### Requirement: Theme menu behaves like a menu
The menu SHALL close on a choice, on Escape and on a click outside, and SHALL work with the keyboard.

#### Scenario: Click outside
- **WHEN** the menu is open and the visitor clicks elsewhere
- **THEN** the menu closes

### Requirement: Climates
A visitor SHALL be able to choose summer, autumn, winter, desert or ocean for the whole site from the top menu, with the mouse, by touch and with the keyboard. The choice SHALL be kept for the next visit, and text SHALL stay readable in every mix of climate and theme.

#### Scenario: Choose winter
- **WHEN** the visitor chooses winter
- **THEN** the background, the cards and the mountain change to winter, and the theme stays the same

#### Scenario: Reduced motion
- **WHEN** the visitor prefers reduced motion
- **THEN** the landscape is shown and nothing falls or blows
