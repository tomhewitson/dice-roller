/**
 * Dice Roller API
 *
 * A serverless function for rolling dice with support for advantage/disadvantage mechanics.
 * Supports standard dice notation (e.g., 2d6, 3d20) and D&D-style advantage/disadvantage (1d20a, 1d20d).
 */

// Constants
const MAX_DICE = 100;
const MAX_SIDES = 1000;
const ROLL_REGEX = /^(\d+)d(\d+)([ad]?)$/;

/**
 * @typedef {Object} RollResponse
 * @property {string} roll - The original roll string (e.g., "2d6", "1d20a")
 * @property {number[]} results - Array of individual die roll results
 * @property {number} total - Sum of all dice results (or chosen result for advantage/disadvantage)
 * @property {string} [type] - Type of roll: "standard", "advantage", or "disadvantage"
 */

/**
 * Logs a message with timestamp and context
 * @param {string} level - Log level (INFO, WARN, ERROR)
 * @param {string} message - Log message
 * @param {Object} [context] - Additional context
 */
function log(level, message, context = {}) {
  const timestamp = new Date().toISOString();
  console.log(JSON.stringify({ timestamp, level, message, ...context }));
}

/**
 * Rolls a single die with the specified number of sides
 * @param {number} sides - Number of sides on the die
 * @returns {number} Random number between 1 and sides (inclusive)
 */
function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

/**
 * Main handler for the dice roll API endpoint
 *
 * @param {Object} req - Request object
 * @param {Object} req.query - Query parameters
 * @param {string} req.query.roll - Dice roll notation (e.g., "2d6", "1d20a", "1d20d")
 * @param {Object} res - Response object
 * @returns {RollResponse} Roll results
 *
 * @example
 * // Standard roll: GET /api/roll?roll=2d6
 * // Returns: { roll: "2d6", results: [4, 3], total: 7, type: "standard" }
 *
 * @example
 * // Advantage: GET /api/roll?roll=1d20a
 * // Returns: { roll: "1d20a", results: [15, 8], total: 15, type: "advantage" }
 *
 * @example
 * // Disadvantage: GET /api/roll?roll=1d20d
 * // Returns: { roll: "1d20d", results: [15, 8], total: 8, type: "disadvantage" }
 */
module.exports = (req, res) => {
  const { roll } = req.query;

  // Validate that roll parameter is provided
  if (!roll) {
    log('WARN', 'Missing roll parameter', { query: req.query });
    return res.status(400).send({
      error: 'Please specify the type of die to roll. For example, "1d20" for a standard 20-sided die roll.'
    });
  }

  // Parse the roll parameter using regex
  const match = roll.match(ROLL_REGEX);
  if (!match) {
    log('WARN', 'Invalid roll format', { roll });
    return res.status(400).send({
      error: 'Invalid roll format. Use [number of dice]d[number of sides][a|d] (e.g., 2d6, 1d20a, 1d20d).'
    });
  }

  // Extract and parse components
  const [_, numDiceStr, sidesStr, modifier] = match;
  const numberOfDice = parseInt(numDiceStr, 10);
  const sides = parseInt(sidesStr, 10);

  // Validate parsed numbers
  if (isNaN(numberOfDice) || isNaN(sides) || numberOfDice < 1 || sides < 1) {
    log('WARN', 'Invalid number values', { numberOfDice, sides, roll });
    return res.status(400).send({
      error: 'Invalid number of dice or sides. Both must be positive numbers.'
    });
  }

  // Validate upper limits to prevent DoS attacks
  if (numberOfDice > MAX_DICE) {
    log('WARN', 'Too many dice requested', { numberOfDice, roll });
    return res.status(400).send({
      error: `Number of dice cannot exceed ${MAX_DICE}. Requested: ${numberOfDice}.`
    });
  }

  if (sides > MAX_SIDES) {
    log('WARN', 'Too many sides requested', { sides, roll });
    return res.status(400).send({
      error: `Number of sides cannot exceed ${MAX_SIDES}. Requested: ${sides}.`
    });
  }

  try {
    let results = [];
    let total = 0;
    let type = 'standard';

    // Handle advantage/disadvantage rolls
    if (modifier === 'a' || modifier === 'd') {
      type = modifier === 'a' ? 'advantage' : 'disadvantage';

      // For advantage/disadvantage, roll the specified number of dice twice
      // and take the better/worse set
      const firstSet = [];
      const secondSet = [];

      for (let i = 0; i < numberOfDice; i++) {
        firstSet.push(rollDie(sides));
        secondSet.push(rollDie(sides));
      }

      const firstTotal = firstSet.reduce((sum, val) => sum + val, 0);
      const secondTotal = secondSet.reduce((sum, val) => sum + val, 0);

      // Choose the better or worse set based on advantage/disadvantage
      if (modifier === 'a') {
        // Advantage: choose the set with higher total
        if (firstTotal >= secondTotal) {
          results = firstSet;
          total = firstTotal;
        } else {
          results = secondSet;
          total = secondTotal;
        }
      } else {
        // Disadvantage: choose the set with lower total
        if (firstTotal <= secondTotal) {
          results = firstSet;
          total = firstTotal;
        } else {
          results = secondSet;
          total = secondTotal;
        }
      }
    } else {
      // Standard roll: roll the specified number of dice
      for (let i = 0; i < numberOfDice; i++) {
        results.push(rollDie(sides));
      }
      total = results.reduce((sum, val) => sum + val, 0);
    }

    // Construct response with consistent structure
    const response = {
      roll,
      results,
      total,
      type
    };

    log('INFO', 'Roll successful', { roll, numberOfDice, sides, modifier, total });
    return res.status(200).send(response);

  } catch (error) {
    log('ERROR', 'Unexpected error during roll', { roll, error: error.message, stack: error.stack });
    return res.status(500).send({
      error: 'An unexpected error occurred while processing your roll. Please try again.'
    });
  }
};
