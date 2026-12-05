import {loadFont as loadGalada} from '@remotion/google-fonts/Galada';
import {loadFont as loadTiro} from '@remotion/google-fonts/TiroBangla';
import {loadFont as loadHind} from '@remotion/google-fonts/HindSiliguri';
import {loadFont as loadVibes} from '@remotion/google-fonts/GreatVibes';
import {loadFont as loadCormorant} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadLobster} from '@remotion/google-fonts/Lobster';
import {loadFont as loadLocal} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Charukola: closest free match to the reel's rounded gold Bengali title lettering.
loadLocal({family: 'Charukola', url: staticFile('fonts/Charukola.ttf'), weight: '400'});
loadLocal({family: 'Charukola', url: staticFile('fonts/Charukola-Bold.ttf'), weight: '700'});
loadGalada();

export const fonts = {
  title: 'Charukola', // decorative Bengali headings (reel style)
  names: loadLobster().fontFamily, // English names, reel-style red script
  body: loadTiro().fontFamily, // Bengali letter text
  label: loadHind('normal', {weights: ['500', '600', '700']}).fontFamily,
  script: loadVibes().fontFamily, // English calligraphy
  serif: loadCormorant('normal', {weights: ['500', '600']}).fontFamily,
};

export const colors = {
  sindoor: '#b3121f',
  deepRed: '#7a0b14',
  gold: '#f2c14e',
  goldDeep: '#c8901c',
  cream: '#fbf1dc',
  paper: '#f4e6c6',
  leaf: '#3f8f3a',
  leafDark: '#24612a',
  marigold: '#f59e0b',
  marigoldDeep: '#ea580c',
  ink: '#5a1a0f',
  green: '#1f6b3a',
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
