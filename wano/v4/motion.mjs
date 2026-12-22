import { mkdtempSync, readFileSync, writeFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

// One opaque backdrop and transparent SVG overlays. Ordered dithering keeps
// the unmoving pixels identical, so each frame only stores the changes.
export function makeGif(file, background, frames, width, height) {
  const temp=mkdtempSync(join(tmpdir(),'wano-'))
  try {
    writeFileSync(join(temp,'base.svg'),background)
    frames.forEach((layer,i)=>writeFileSync(join(temp,i+'.svg'),
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+width+'" height="'+height+'">'+layer+'</svg>'))
    const fps=frames.length+'/12'
    const inputs=['-framerate',fps,'-i','base.svg','-framerate',fps,'-i','%d.svg']
    const mix='[0:v]loop=loop=-1:size=1:start=0[bg];[bg][1:v]overlay=format=rgb:alpha=premultiplied:shortest=1'
    const run=(...args)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{cwd:temp,stdio:'inherit'})
    run(...inputs,'-filter_complex',mix+',palettegen=stats_mode=full','-frames:v','1','palette.png')
    run(...inputs,'-i','palette.png','-filter_complex',mix+'[movie];[movie][2:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0',resolve(file))
    execFileSync('ffprobe',['-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=nb_read_frames','-of','csv=p=0','-o',join(temp,'count'),resolve(file)],{stdio:'inherit'})
    const count=Number(readFileSync(join(temp,'count'),'utf8'))
    if (count!==frames.length || statSync(file).size>5_000_000) throw Error('Check GIF size or missing frames: '+file+' '+count)
    console.log(file,count,'frames',statSync(file).size,'bytes')
  } finally { rmSync(temp,{recursive:true,force:true}) }
}

// The banner only needs rebuilding when the illustration or petals change.
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const source=readFileSync(new URL('./banner.svg',import.meta.url),'utf8')
  const base=source.split('<style>')[0]+source.match(/<image [^>]+\/>/)[0]+'</svg>'
  const defs=source.match(/<defs>.*?<\/defs>/s)[0]
  const frames=Array.from({length:200},(_,frame)=>{
    let petals=''
    for(let i=0;i<34;i++){
      const a=(frame/200*(i%2?2:1)+i*.61803)%1, q=Math.PI*(4*a+2*i*.61803)
      const x=(i*277.61)%930-120+124*a+21*Math.sin(q),y=460*a-20+8*Math.cos(q)
      const avoid=(x>495&&x<749&&y<293)||(x<405&&y<148)
      const alpha=(avoid?.30:.98)*Math.min(1,(1-a)*10,a*12)
      const scale=.55+.15*(i%5), turn=80*Math.sin(q)+360*a+i*26
      const roll=.25+.75*Math.abs(Math.sin(1.5*q))
      petals+='<use xlink:href="#petal" opacity="'+alpha+'" transform="translate('+x+' '+y+') rotate('+turn+') scale('+scale+' '+scale*roll+')"/>'
    }
    return defs+'<g clip-path="url(#sky)">'+petals+'</g>'
  })
  makeGif(process.argv[2]||'banner.gif',base,frames,803,671)
}
