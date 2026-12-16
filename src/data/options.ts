import type { Country } from '../types';

export interface Option {
  key: string;
  label: string;
  hint?: string;
}

export const COUNTRIES: { key: Country; label: string }[] = [
  { key: 'NL', label: 'Netherlands' },
  { key: 'BE', label: 'Belgium' },
  { key: 'DE', label: 'Germany' },
  { key: 'UK', label: 'United Kingdom' },
  { key: 'OTHER', label: 'Other / international' },
];

export const ACTIVITIES: Option[] = [
  { key: 'general', label: 'General building (new build & renovation)' },
  { key: 'civil', label: 'Civil engineering & infrastructure' },
  { key: 'groundworks', label: 'Groundworks, excavation & foundations' },
  { key: 'roads', label: 'Road works & paving' },
  { key: 'demolition', label: 'Demolition & dismantling' },
  { key: 'structural', label: 'Structural steel & concrete works' },
  { key: 'roofing', label: 'Roofing & facades' },
  { key: 'mep', label: 'Mechanical, electrical & plumbing (installations)' },
  { key: 'finishing', label: 'Finishing (carpentry, painting, flooring, plastering)' },
  { key: 'scaffolding', label: 'Scaffolding' },
  { key: 'industrial', label: 'Industrial maintenance & shutdowns' },
  { key: 'design', label: 'Design & build / engineering' },
];

export const HAZARDS: Option[] = [
  { key: 'height', label: 'Work at height', hint: 'Ladders, scaffolds, MEWPs, roofs, edges' },
  { key: 'excavation', label: 'Excavations & underground services', hint: 'Trenches, cable strikes' },
  { key: 'lifting', label: 'Lifting operations', hint: 'Cranes, hoists, telehandlers' },
  { key: 'hotwork', label: 'Hot work', hint: 'Welding, cutting, grinding, torch-on roofing' },
  { key: 'confined', label: 'Confined spaces', hint: 'Tanks, shafts, sewers, crawl spaces' },
  { key: 'electrical', label: 'Electrical work', hint: 'Live or near-live installations' },
  { key: 'substances', label: 'Hazardous substances', hint: 'Solvents, resins, cement, fuels' },
  { key: 'dust', label: 'Dust & silica (quartz)', hint: 'Cutting, drilling, sanding concrete/stone' },
  { key: 'asbestos', label: 'Asbestos', hint: 'Refurbishment of pre-1994 buildings' },
  { key: 'noise', label: 'Noise & vibration', hint: 'Breakers, compactors, power tools' },
  { key: 'plant', label: 'Mobile plant & traffic', hint: 'Excavators, dumpers, site traffic, public roads' },
  { key: 'manual', label: 'Manual handling & physical load', hint: 'Heavy blocks, repetitive work' },
  { key: 'demolition', label: 'Structural instability / demolition' },
  { key: 'water', label: 'Work near or over water' },
];

export const CLIENT_TYPES: Option[] = [
  { key: 'public', label: 'Public sector / government' },
  { key: 'commercial', label: 'Commercial & developers' },
  { key: 'industrial', label: 'Industrial / petrochemical' },
  { key: 'residential', label: 'Private homeowners' },
  { key: 'maincontractor', label: 'Main contractors (we subcontract to them)' },
];

export const labelOf = (list: Option[], key: string) => list.find((o) => o.key === key)?.label ?? key;
