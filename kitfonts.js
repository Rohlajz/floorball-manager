// The lettering on the backs of the picture kits, matched by eye to each team's own shirts.
// The fonts are open ones (SIL Open Font License), carried in kitfontdata.js.
const KIT_FONTS={"staatliches-400": [400, 1.034, 0.438], "teko-600": [600, 1.132, 0.453], "teko-700": [700, 1.121, 0.501], "exo-900": [900, 0.984, 0.646], "barlow-900": [900, 1.029, 0.607], "inter-tight-800": [800, 0.99, 0.666], "sofia-sans-condensed-900": [900, 1.099, 0.508], "lexend-700": [700, 1.029, 0.711], "lexend-900": [900, 1.029, 0.727], "urbanist-900": [900, 1.029, 0.657], "barlow-semi-condensed-700": [700, 1.029, 0.532], "barlow-condensed-800": [800, 1.029, 0.472], "oswald-600": [600, 0.889, 0.529], "saira-condensed-700": [700, 1.047, 0.471], "graduate-400": [400, 0.96, 0.664], "bulldogs-digits-400": [400, 1.0, 0.486], "chodov-digits-400": [400, 1.0, 0.421]};
const KIT_TYPE={"ACEMA Sparta Praha": {"name": "staatliches-400", "num": "teko-600", "gnum": "staatliches-400"}, "Florbal MB": {"name": "barlow-900", "num": "inter-tight-800"}, "BA Sokoli Pardubice": {"name": "exo-900", "num": "teko-700"}, "Bulldogs Brno": {"name": "sofia-sans-condensed-900", "num": "bulldogs-digits-400"}, "FAT PIPE Florbal Chodov": {"name": "barlow-condensed-800", "num": "chodov-digits-400"}, "FBC Česká Lípa": {"name": "barlow-condensed-800", "num": "barlow-condensed-800"}, "FBC Ostrava": {"name": "oswald-600", "num": "oswald-600"}, "FBC Liberec": {"name": "barlow-semi-condensed-700", "num": "barlow-semi-condensed-700"}, "Hattrick Brno": {"name": "barlow-semi-condensed-700", "num": "barlow-semi-condensed-700"}, "Florbal Ústí": {"name": "saira-condensed-700", "num": "graduate-400"}, "Florbal Vary Bohemians": {"name": "barlow-semi-condensed-700", "num": "urbanist-900"}, "Kanonýři Kladno": {"name": "lexend-700", "num": "lexend-900"}};
// The letters themselves are in kitfontdata.js, half a megabyte that the page fetches on the side while it is already
// being drawn. The fonts are unpacked one by one when nothing else is going on, or all at once when a match needs them
let kitFontsIn;
const KIT_FONTS_READY=new Promise(done=>kitFontsIn=done);
function unpackKitFonts(now){
 const list=window.KIT_FONT_DATA;if(!list||typeof FontFace==='undefined')return;
 const one=()=>{
  const[family,weight,unicodeRange,data]=list.shift();
  const face=new FontFace('Kit '+family,Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{weight:String(weight),unicodeRange});
  document.fonts.add(face);face.load().catch(()=>{});
 };
 const go=()=>{if(list.length)one();if(list.length)setTimeout(go,40);else kitFontsIn();};
 if(now){while(list.length)one();kitFontsIn();}else setTimeout(go,400);
}
unpackKitFonts();
// the font of a name or a number on one team's shirt, or nothing for the game's own
function kitFont(team,kind){
 const family=KIT_TYPE[team]?.[kind];if(!family)return null;
 const[weight,scale,cw]=KIT_FONTS[family];
 return{family:'Kit '+family,weight,scale,cw};
}
