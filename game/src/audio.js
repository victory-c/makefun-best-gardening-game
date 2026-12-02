// SPDX-License-Identifier: MIT
// Small original pentatonic soundscape. No audio files, network or third-party music.
export class GardenAudio{
  constructor(){this.enabled=false;this.context=null;this.timer=null;this.note=0;}
  toggle(){this.enabled=!this.enabled;if(this.enabled){try{this.context??=new (window.AudioContext||window.webkitAudioContext)();this.context.resume();this.ambient();this.timer=setInterval(()=>this.ambient(),2800);}catch{this.enabled=false;}}else{clearInterval(this.timer);}return this.enabled;}
  tone(freq,duration=.3,volume=.025,type='sine',delay=0){if(!this.enabled||!this.context)return;const ctx=this.context,o=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime+delay;o.type=type;o.frequency.value=freq;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume,now+.02);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(gain);gain.connect(ctx.destination);o.start(now);o.stop(now+duration+.05);}
  ambient(){const notes=[196,246.94,293.66,329.63,440,329.63,293.66,246.94];this.tone(notes[this.note++%notes.length],2.3,.013);this.tone(146.83,2.6,.005);}
  play(kind){if(kind==='water'){this.tone(660,.13,.025);this.tone(880,.16,.016,'sine',.06);}else if(kind==='harvest'||kind==='order'){[392,493.88,587.33].forEach((f,i)=>this.tone(f,.45,.025,'sine',i*.08));}else if(kind==='day'){[293.66,392,440,587.33].forEach((f,i)=>this.tone(f,1,.02,'sine',i*.17));}else{this.tone(kind==='plant'?330:220,.18,.02,'triangle');}}
}
