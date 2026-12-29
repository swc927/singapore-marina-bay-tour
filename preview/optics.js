import * as T from 'three';

// Render in scene-linear radiance so the sun and small bright architectural
// lights can affect adjacent pixels before the display curve is applied.
export function lens(renderer,scene,camera){
 if(!renderer.extensions.has('EXT_color_buffer_float')||renderer.capabilities.maxSamples<2)
   return ()=>renderer.render(scene,camera);
 const size=renderer.getDrawingBufferSize(new T.Vector2());
 const target=new T.WebGLRenderTarget(size.x,size.y,{
   samples:Math.min(4,renderer.capabilities.maxSamples),
   type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,
   depthTexture:new T.DepthTexture(size.x,size.y,T.UnsignedIntType)
 });
 const view=new T.OrthographicCamera(-1,1,1,-1,0,2),screen=new T.Scene();
 const uniforms={
   radiance:{value:target.texture},depthMap:{value:target.depthTexture},
   pixel:{value:new T.Vector2()},clipRange:{value:new T.Vector2()},night:{value:0}
 };
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`
   varying vec2 st;
   uniform sampler2D radiance,depthMap;
   uniform vec2 pixel,clipRange;
   uniform float night;
   float depth(vec2 uv){
     float z=texture2D(depthMap,uv).x;
     return clipRange.x/(1.-z*(1.-clipRange.x/clipRange.y));
   }
   float joint(vec2 axis,float mid){
     float p=mid-depth(st+axis*pixel),q=mid-depth(st-axis*pixel);
     float occlusion=max(0.,p+q);
     float range=.032*mid;
     return smoothstep(.005*mid,.7*range,occlusion)*(1.-smoothstep(range,range*3.,max(abs(p),abs(q))));
   }
   vec3 halos(vec2 uv,float level){
     vec3 c=textureLod(radiance,uv,level).rgb;
     // Preserve the hue of bright lights but limit the area they can
     // bleach out when the reflected sun is smaller than one pixel.
     float peak=max(max(c.r,c.g),c.b);
     if(isnan(peak)||isinf(peak))return vec3(0.);
     return max(c-vec3(.38-.32*night),vec3(.0))/(1.+peak*(.62+.18*level));
   }
   void main(){
     vec3 c=textureLod(radiance,st,0.).rgb;
     float d=depth(st);
     if(d<110.){
       float ao=joint(vec2(2.,0.),d)+joint(vec2(0.,2.),d)+joint(vec2(3.,3.),d)+joint(vec2(-3.,3.),d);
       c*=1.-.066*ao*(1.-smoothstep(22.,110.,d));
     }
     vec3 mist=halos(st,2.)*.076+halos(st,3.6)*.087+halos(st,5.4)*.083;
     c+=mist*(.65+night*.88);
     vec2 lens=st-.5;
     c*=1.055-.42*dot(lens,lens);
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 });
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
 return night=>{
   renderer.getDrawingBufferSize(size);
   if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y);
   uniforms.pixel.value.set(1/size.x,1/size.y);
   uniforms.clipRange.value.set(camera.near,camera.far);uniforms.night.value=night;
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   renderer.setRenderTarget(null);renderer.render(screen,view);
 }
}
