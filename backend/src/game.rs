use crate::{Attack, Board, Ship, ShipType};

pub const BOARD_SIZE: u8 = 10;
pub const REQUIRED_SHIPS: [ShipType; 5] = [
    ShipType::Carrier,
    ShipType::Battleship,
    ShipType::Cruiser,
    ShipType::Submarine,
    ShipType::Destroyer,
];

/// Validates ship placement on the board
pub fn validate_ship_placement(ships: &[Ship]) -> Result<(), &'static str> {
    // Check we have exactly the required ships
    if ships.len() != REQUIRED_SHIPS.len() {
        return Err("Invalid number of ships");
    }

    let mut ship_types: Vec<ShipType> = ships.iter().map(|s| s.ship_type).collect();
    ship_types.sort_by_key(|s| s.length());
    let mut required = REQUIRED_SHIPS.to_vec();
    required.sort_by_key(|s| s.length());

    for (placed, required) in ship_types.iter().zip(required.iter()) {
        if placed != required {
            return Err("Missing required ship type");
        }
    }

    // Check all ships are within bounds and don't overlap
    let mut occupied: Vec<(u8, u8)> = Vec::new();

    for ship in ships {
        let positions = get_ship_positions(ship);

        // Check bounds
        for (x, y) in &positions {
            if *x >= BOARD_SIZE || *y >= BOARD_SIZE {
                return Err("Ship out of bounds");
            }
        }

        // Check overlap
        for pos in &positions {
            if occupied.contains(pos) {
                return Err("Ships overlap");
            }
            occupied.push(*pos);
        }
    }

    Ok(())
}

/// Get all positions occupied by a ship
pub fn get_ship_positions(ship: &Ship) -> Vec<(u8, u8)> {
    let mut positions = Vec::new();
    let length = ship.ship_type.length();

    for i in 0..length {
        let (x, y) = if ship.is_horizontal {
            (ship.start_x + i, ship.start_y)
        } else {
            (ship.start_x, ship.start_y + i)
        };
        positions.push((x, y));
    }

    positions
}

/// Process an attack on the board
pub fn process_attack(board: &mut Board, x: u8, y: u8) -> Result<Attack, &'static str> {
    // Check bounds
    if x >= BOARD_SIZE || y >= BOARD_SIZE {
        return Err("Attack out of bounds");
    }

    // Check if already attacked this position
    if board.attacks.iter().any(|a| a.x == x && a.y == y) {
        return Err("Position already attacked");
    }

    // Check if it's a hit
    let mut is_hit = false;
    for ship in &mut board.ships {
        let positions = get_ship_positions(ship);
        for (i, (sx, sy)) in positions.iter().enumerate() {
            if *sx == x && *sy == y {
                is_hit = true;
                ship.hits[i] = true;
                break;
            }
        }
        if is_hit {
            break;
        }
    }

    let attack = Attack { x, y, is_hit };
    board.attacks.push(attack.clone());

    Ok(attack)
}

/// Check if all ships on a board are sunk
pub fn all_ships_sunk(board: &Board) -> bool {
    board.ships.iter().all(|ship| ship.hits.iter().all(|&hit| hit))
}

/// Check if a specific ship is sunk
pub fn is_ship_sunk(ship: &Ship) -> bool {
    ship.hits.iter().all(|&hit| hit)
}

/// Create a new ship with initialized hits array
pub fn create_ship(ship_type: ShipType, start_x: u8, start_y: u8, is_horizontal: bool) -> Ship {
    let length = ship_type.length() as usize;
    Ship {
        ship_type,
        start_x,
        start_y,
        is_horizontal,
        hits: vec![false; length],
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ship_positions() {
        let ship = create_ship(ShipType::Destroyer, 0, 0, true);
        let positions = get_ship_positions(&ship);
        assert_eq!(positions, vec![(0, 0), (1, 0)]);

        let ship = create_ship(ShipType::Destroyer, 0, 0, false);
        let positions = get_ship_positions(&ship);
        assert_eq!(positions, vec![(0, 0), (0, 1)]);
    }

    #[test]
    fn test_valid_placement() {
        let ships = vec![
            create_ship(ShipType::Carrier, 0, 0, true),
            create_ship(ShipType::Battleship, 0, 1, true),
            create_ship(ShipType::Cruiser, 0, 2, true),
            create_ship(ShipType::Submarine, 0, 3, true),
            create_ship(ShipType::Destroyer, 0, 4, true),
        ];
        assert!(validate_ship_placement(&ships).is_ok());
    }

    #[test]
    fn test_overlap_detection() {
        let ships = vec![
            create_ship(ShipType::Carrier, 0, 0, true),
            create_ship(ShipType::Battleship, 2, 0, true), // Overlaps with carrier
            create_ship(ShipType::Cruiser, 0, 2, true),
            create_ship(ShipType::Submarine, 0, 3, true),
            create_ship(ShipType::Destroyer, 0, 4, true),
        ];
        assert!(validate_ship_placement(&ships).is_err());
    }
}
