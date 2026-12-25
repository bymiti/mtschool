import { defineParams } from '@sveltejs/kit/params';
import { grade } from './grade.js';
import { strand } from './strand.js';
import { subject } from './subject.js';

export const params = defineParams({ grade, strand, subject });
