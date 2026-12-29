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
