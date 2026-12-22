// Drawn doorstep pictures for the dev gallery and tests, stamped "Placeholder pictures" on screen.
// They come from the S8x-04 design kit and stand in for photographs until staged photos exist.
import thumb2401 from './placeholder-pictures/thumb-2401.svg?url';
import thumb2396 from './placeholder-pictures/thumb-2396.svg?url';
import thumb2389 from './placeholder-pictures/thumb-2389.svg?url';
import fine1 from './placeholder-pictures/fine-1.svg?url';
import fine2 from './placeholder-pictures/fine-2.svg?url';
import fine3 from './placeholder-pictures/fine-3.svg?url';
import fine4 from './placeholder-pictures/fine-4.svg?url';
import fine5 from './placeholder-pictures/fine-5.svg?url';
import fine6 from './placeholder-pictures/fine-6.svg?url';
import mainA from './placeholder-pictures/main-a.svg?url';
import mainB from './placeholder-pictures/main-b.svg?url';

export const PICTURES = {
  review: [thumb2401, thumb2396, thumb2389],
  fine: [fine1, fine2, fine3, fine4, fine5, fine6],
  earlier: mainA,
  today: mainB,
} as const;
