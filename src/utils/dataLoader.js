import { normalizeTopic } from './debateData';
const topicFiles = import.meta.glob('../data/topics/*.json', { eager: true });
const images = new Set(Object.keys(import.meta.glob('/public/images/*.webp')).map(path => path.replace('/public', '')));
export const getAllTopics = () => Object.values(topicFiles).map(file => normalizeTopic(file.default || file, images));
