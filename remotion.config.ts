import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(100); // con menos, los bordes de Clawd y del texto se ensucian
Config.setOverwriteOutput(true);
Config.setColorSpace('bt709');
Config.setEntryPoint('src/index.ts');
