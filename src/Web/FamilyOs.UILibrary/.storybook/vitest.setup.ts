import { beforeAll } from 'vitest';
import { setProjectAnnotations } from '@storybook/react-vite';
import * as projectAnnotations from './preview';

// Wire every story's `parameters`, `decorators`, and `argTypes` from
// `.storybook/preview.ts` into the Vitest browser-mode runner so play
// functions run with the same global setup as the Storybook UI.
const project = setProjectAnnotations([projectAnnotations]);

beforeAll(project.beforeAll);
