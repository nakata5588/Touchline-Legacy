import type { Club, Player, Position } from '../core/types.ts';
import { createRandom } from '../core/random.ts';

const names = ['Vale Meridian', 'Northbank Rovers', 'Cedar Quay Athletic', 'Ridgehaven Union', 'Marshlight City', 'Westmere Albion'];
const given = ['Aren','Nilo','Miro','Lio','Talen','Soren','Elian','Rian','Vero','Neven','Ciro','Dario','Oren','Arvo','Luan','Ivo'];
const family = ['Varen','Mestrelo','Corven','Brenna','Alvest','Montel','Nerith','Serrin','Ruvin','Delmar','Orlan','Norven','Tavrel','Isaro','Maren','Rovik'];
const positions: Position[] = ['GK','GK','DEF','DEF','DEF','DEF','DEF','MID','MID','MID','MID','MID','FWD','FWD','FWD','FWD'];

export function syntheticClubs(): Club[] {
  return names.map((name,index) => {
    const id = `club-${index + 1}`;
    const random = createRandom(601 + index * 97);
    const rating = (bonus = 0) => Math.max(20, Math.min(95, Math.round(44 + index * 3 + random() * 22 + bonus)));
    const players: Player[] = positions.map((position,p) => ({
      id: `${id}-p${p + 1}`,
      name: `${given[(p + index * 3) % given.length]} ${family[(p * 5 + index) % family.length]}`,
      position,
      attack: rating(position === 'FWD' ? 12 : position === 'GK' ? -22 : 0),
      defence: rating(position === 'GK' || position === 'DEF' ? 12 : 0),
      technique: rating(position === 'MID' ? 10 : 0),
      stamina: rating(4),
    }));
    return { id,name,players };
  });
}
