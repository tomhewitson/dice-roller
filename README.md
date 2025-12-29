# Dice Roller API

A serverless API for rolling dice with support for standard dice notation and D&D-style advantage/disadvantage mechanics.

## Features

- Standard dice rolls (e.g., `1d20`, `2d6`, `3d8`)
- Multiple dice rolls with automatic totaling
- Advantage/disadvantage mechanics (D&D 5e style)
- Input validation and DoS protection
- Comprehensive error handling
- Structured JSON logging
- Full test coverage

## API Reference

### Endpoint

```
GET /api/roll?roll={dice_notation}
```

### Dice Notation Format

```
[number_of_dice]d[number_of_sides][modifier]
```

- `number_of_dice`: Number of dice to roll (1-100)
- `number_of_sides`: Number of sides on each die (1-1000)
- `modifier`: Optional modifier
  - `a` for advantage (roll twice, take higher total)
  - `d` for disadvantage (roll twice, take lower total)

### Examples

#### Standard Rolls

```bash
# Roll a single 20-sided die
GET /api/roll?roll=1d20

Response:
{
  "roll": "1d20",
  "results": [15],
  "total": 15,
  "type": "standard"
}
```

```bash
# Roll two 6-sided dice
GET /api/roll?roll=2d6

Response:
{
  "roll": "2d6",
  "results": [4, 3],
  "total": 7,
  "type": "standard"
}
```

```bash
# Roll three 8-sided dice
GET /api/roll?roll=3d8

Response:
{
  "roll": "3d8",
  "results": [5, 2, 7],
  "total": 14,
  "type": "standard"
}
```

#### Advantage Rolls

With advantage, the API rolls the specified number of dice twice and returns the set with the higher total.

```bash
# Roll 1d20 with advantage
GET /api/roll?roll=1d20a

Response:
{
  "roll": "1d20a",
  "results": [15],
  "total": 15,
  "type": "advantage"
}
```

```bash
# Roll 3d6 with advantage
GET /api/roll?roll=3d6a

Response:
{
  "roll": "3d6a",
  "results": [5, 6, 4],
  "total": 15,
  "type": "advantage"
}
```

#### Disadvantage Rolls

With disadvantage, the API rolls the specified number of dice twice and returns the set with the lower total.

```bash
# Roll 1d20 with disadvantage
GET /api/roll?roll=1d20d

Response:
{
  "roll": "1d20d",
  "results": [8],
  "total": 8,
  "type": "disadvantage"
}
```

```bash
# Roll 2d8 with disadvantage
GET /api/roll?roll=2d8d

Response:
{
  "roll": "2d8d",
  "results": [3, 2],
  "total": 5,
  "type": "disadvantage"
}
```

## Response Format

All successful responses return a JSON object with the following structure:

```typescript
{
  "roll": string,      // The original roll string (e.g., "2d6", "1d20a")
  "results": number[], // Array of individual die roll results
  "total": number,     // Sum of all dice results (or chosen result for advantage/disadvantage)
  "type": string       // Type of roll: "standard", "advantage", or "disadvantage"
}
```

## Error Responses

The API returns appropriate HTTP status codes and error messages:

### 400 Bad Request

Missing roll parameter:
```json
{
  "error": "Please specify the type of die to roll. For example, \"1d20\" for a standard 20-sided die roll."
}
```

Invalid format:
```json
{
  "error": "Invalid roll format. Use [number of dice]d[number of sides][a|d] (e.g., 2d6, 1d20a, 1d20d)."
}
```

Invalid numbers:
```json
{
  "error": "Invalid number of dice or sides. Both must be positive numbers."
}
```

Too many dice:
```json
{
  "error": "Number of dice cannot exceed 100. Requested: 150."
}
```

Too many sides:
```json
{
  "error": "Number of sides cannot exceed 1000. Requested: 2000."
}
```

### 500 Internal Server Error

Unexpected error:
```json
{
  "error": "An unexpected error occurred while processing your roll. Please try again."
}
```

## Validation Rules

- **Number of dice**: Must be between 1 and 100
- **Number of sides**: Must be between 1 and 1000
- **Format**: Must match the pattern `[number]d[number][a|d]?`

These limits prevent denial-of-service attacks while supporting all common use cases.

## Development

### Installation

```bash
npm install
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

### Project Structure

```
dice-roller/
├── api/
│   ├── roll.js       # Main API handler
│   └── roll.test.js  # Test suite
├── package.json      # Project configuration
└── README.md         # This file
```

## Implementation Details

### Advantage/Disadvantage Logic

When rolling with advantage or disadvantage:
1. The API rolls the specified number of dice twice, creating two sets
2. It calculates the total for each set
3. For advantage, it returns the set with the higher total
4. For disadvantage, it returns the set with the lower total

This differs from the standard D&D 5e advantage mechanic (which only applies to single d20 rolls) but provides a more general implementation that works with any number of dice.

### Logging

The API includes structured JSON logging for monitoring and debugging:

- **INFO**: Successful roll operations
- **WARN**: Invalid inputs or suspicious requests
- **ERROR**: Unexpected errors with stack traces

All logs include timestamps and relevant context data.

### Security

- Input validation prevents code injection
- Upper limits on dice and sides prevent DoS attacks
- Comprehensive error handling prevents information leakage
- All user inputs are sanitized and validated

## Common Dice

Here are some common dice rolls used in tabletop gaming:

| Die | Notation | Common Use |
|-----|----------|------------|
| d4 | `1d4` | Small weapon damage |
| d6 | `1d6` | Standard weapon damage, attributes |
| d8 | `1d8` | Medium weapon damage |
| d10 | `1d10` | Heavy weapon damage |
| d12 | `1d12` | Two-handed weapon damage |
| d20 | `1d20` | Skill checks, attack rolls, saving throws |
| d100 | `1d100` | Percentile rolls |

## License

ISC

## Contributing

Contributions are welcome! Please ensure all tests pass before submitting a pull request.

```bash
npm test
```
