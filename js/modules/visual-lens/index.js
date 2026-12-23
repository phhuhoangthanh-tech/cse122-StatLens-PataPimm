/** Visual Lens — registry 42 bài. */
import { buildRegistry } from './core.js';
import { CH01_SPECS } from './ch01.js';
import { CH02_SPECS } from './ch02.js';
import { CH03_SPECS } from './ch03.js';
import { CH04_SPECS } from './ch04.js';
import { CH05_SPECS } from './ch05.js';
import { CH06_SPECS } from './ch06.js';
import { CH07_SPECS } from './ch07.js';
import { CH08_SPECS } from './ch08.js';

export const VISUAL_SPECS = buildRegistry(CH01_SPECS, CH02_SPECS, CH03_SPECS, CH04_SPECS, CH05_SPECS, CH06_SPECS, CH07_SPECS, CH08_SPECS);
export { createVisualWidget } from './widget.js';
