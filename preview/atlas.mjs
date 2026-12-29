// Assemble photograph regions for the renderer, stripping EXIF metadata.
// Origins are in pixels from the top left, before texture upload.
import sharp from 'sharp';
import {mkdirSync} from 'node:fs';
mkdirSync('.cache/atlas',{recursive:true});
const atlas={
 cloudEast:['02',0,0,3260,2270,2048],
 cloudWest:['02',7400,0,3290,2200,2048],
 MBS:['02',3200,700,4230,2370,3072],
 MBSnight:['06',Math.round(4832*465/1280),Math.round(2652*24/703),Math.round(4832*473/1280),Math.round(2652*324/703)],
 offices:['09',0,0,5170,3451,3072],
 skyline:['32',0,0,8907,2844,4096]
};
for(const [key,[id,left,top,width,height,size]] of Object.entries(atlas)){
 const texture=sharp('.cache/materials/'+id+'.jpg').extract({left,top,width,height});
 if(size)texture.resize({width:size});
 const data=await texture.jpeg({quality:94,chromaSubsampling:'4:4:4'}).toFile('.cache/atlas/'+key+'.jpg');
 console.log(key,data.width,data.height,data.size)
}

// Native-resolution sign patches from the photographic register. Only
// the small, credited portions used by the city are in the public build.
import {signRegions,atlasSize} from './towerlogos.js';
const contents=[];
for(const {photo,extract,x:left,y:top} of Object.values(signRegions())){
 const input=await sharp('.cache/materials/'+photo+'.jpg').extract(extract).removeAlpha().png().toBuffer();
 contents.push({input,left,top})
}
const [width,height]=atlasSize;
const signs=await sharp({create:{width,height,channels:3,background:'#172335'}}).composite(contents)
 .jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile('.cache/atlas/crowns.jpg');
console.log('crowns',width,height,signs.size);
