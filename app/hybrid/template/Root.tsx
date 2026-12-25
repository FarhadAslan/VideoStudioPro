import React from 'react';
import {Composition} from 'remotion';
import {Short} from './Short';
import {FPS,FRAMES,WIDTH,HEIGHT} from './layout';
const common={component:Short,durationInFrames:FRAMES,fps:FPS,width:WIDTH,height:HEIGHT};
export const Root=()=> <>
<Composition id="Short" {...common} defaultProps={{captions:true}} />
<Composition id="ShortNoCaptions" {...common} defaultProps={{captions:false}} />
<Composition id="HybridSet" {...common} defaultProps={{captions:false,bare:true}} /></>;

