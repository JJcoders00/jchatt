const fs = require('fs');
const content = fs.readFileSync('C:/Users/jomet/.gemini/antigravity/brain/13e0be15-0669-4013-a057-991a68222973/.user_uploaded/media_1794107493576_0e020706.html', 'utf8');

console.log('--- SEARCHING FOR SKELETON ---');
let pos = 0;
while ((pos = content.indexOf('skeleton', pos)) !== -1) {
  console.log('Skeleton snippet at', pos, ':');
  console.log(content.substring(Math.max(0, pos - 80), Math.min(content.length, pos + 300)));
  console.log('-------------------------');
  pos += 8;
}

console.log('--- SEARCHING FOR SPLASH ---');
pos = 0;
while ((pos = content.indexOf('splash', pos)) !== -1) {
  console.log('Splash snippet at', pos, ':');
  console.log(content.substring(Math.max(0, pos - 80), Math.min(content.length, pos + 300)));
  console.log('-------------------------');
  pos += 6;
}
