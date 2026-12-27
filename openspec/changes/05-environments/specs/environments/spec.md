## ADDED Requirements

### Requirement: Complete environments
A visitor SHALL be able to choose forest, farm, ocean, desert, winter or autumn on the first page and in the menu. The environment SHALL decide the land, weather, animals, colours, typeface, cards, buttons, mountain and 3D light. The choice SHALL be kept for the next visit.

#### Scenario: Choose the ocean
- **WHEN** the visitor chooses the ocean
- **THEN** the whole site becomes the ocean, and nothing of the environment before stays

### Requirement: Evening and day
Every environment SHALL have an evening and a day. Text SHALL have a contrast of at least 4.5 to 1 against its card or the sky in all of them.

#### Scenario: Switch to day
- **WHEN** the visitor chooses day
- **THEN** the same environment is shown in daylight

### Requirement: Animals can be found
Every animal SHALL live in one environment, SHALL react to a click or touch, and SHALL then appear in the field guide. What was found SHALL stay in this browser only.

#### Scenario: Click a deer
- **WHEN** the visitor clicks a deer in the forest
- **THEN** it jumps, its name is shown, and the field guide counts one more

#### Scenario: Something lies over an animal
- **WHEN** the visitor clicks a card, link or button that lies over an animal
- **THEN** only the card, link or button reacts

### Requirement: The field guide leads to the animals
While the field guide is open, the page SHALL step aside so that the land is free. Every animal SHALL be reachable there on every screen size, also with reduced motion.

#### Scenario: Pick a picture
- **WHEN** the visitor picks an animal in the field guide
- **THEN** the land moves to a place where it lives, and a ring marks it until it is touched

#### Scenario: Close the guide
- **WHEN** the visitor closes the field guide
- **THEN** the page is back at the place where it was read

### Requirement: Opening
When a visitor opens the first page, the sun SHALL rise, the land SHALL come up layer by layer and the name SHALL rise across the sky. Nothing SHALL lie over the page meanwhile, and the name SHALL be there before the code has arrived.

#### Scenario: Open the site
- **WHEN** the visitor opens the first page
- **THEN** the opening of the chosen environment plays, and buttons and arrow keys already work

#### Scenario: Slow connection
- **WHEN** the code arrives late
- **THEN** the name and title are already readable and do not move when it arrives

#### Scenario: No opening
- **WHEN** the visitor opens another page by its address, or prefers reduced motion
- **THEN** no opening plays

### Requirement: Calm for those who ask
The environment SHALL stand still when the visitor prefers reduced motion.

#### Scenario: Reduced motion
- **WHEN** the visitor prefers reduced motion
- **THEN** land and animals are shown and nothing moves, falls or blows
